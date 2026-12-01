'use server';

import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { recordActivityLog } from '@/app/actions/activity-log';

export type LaporanModuleKey =
  | 'penduduk'
  | 'keluarga'
  | 'mutasi'
  | 'surat'
  | 'apbdes'
  | 'posyandu'
  | 'pkk';

export interface LaporanSheetResult {
  key: LaporanModuleKey;
  title: string;
  sheetName: string;
  columns: string[];
  rows: (string | number)[][];
  summary: { label: string; value: string }[];
}

function fmtDate(d?: Date | string | null): string {
  if (!d) return '-';
  const parsed = typeof d === 'string' ? new Date(d) : d;
  if (Number.isNaN(parsed.getTime())) return '-';
  return parsed.toISOString().split('T')[0];
}

export async function getLaporanOverview() {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');

  const [
    profil,
    penduduk,
    keluarga,
    mutasi,
    suratKeluar,
    suratMasuk,
    apbdes,
    balita,
    kegiatanPkk,
    dasawisma,
  ] = await Promise.all([
    prisma.profilDesa.findFirst({ where: { id: 1 } }),
    prisma.penduduk.count({ where: { isHidup: true } }),
    prisma.keluarga.count(),
    prisma.mutasi.count(),
    prisma.riwayatSurat.count(),
    prisma.suratMasuk.count(),
    prisma.apbdesItem.count(),
    prisma.balitaKms.count(),
    prisma.kegiatanPkk.count(),
    prisma.dasawismaKelompok.count().catch(() => 0),
  ]);

  return {
    profil: {
      namaDesa: profil?.namaDesa || 'Desa Kediren',
      kecamatan: profil?.kecamatan || 'Lembeyan',
      kabupaten: profil?.kabupaten || 'Magetan',
      provinsi: profil?.provinsi || 'Jawa Timur',
      alamat: profil?.alamat || 'Jl. Raya Desa Kediren',
      namaKepalaDesa: profil?.namaKepalaDesa || 'Kepala Desa Kediren',
      nipKepalaDesa: profil?.nipKepalaDesa || '-',
    },
    counts: {
      penduduk,
      keluarga,
      mutasi,
      surat: suratKeluar + suratMasuk,
      apbdes,
      posyandu: balita,
      pkk: kegiatanPkk + dasawisma,
    },
  };
}

export async function buildLaporanDataset(
  modules: LaporanModuleKey[],
  formatLabel: 'EXCEL' | 'PDF' = 'EXCEL'
): Promise<{
  profil: Awaited<ReturnType<typeof getLaporanOverview>>['profil'];
  datasets: LaporanSheetResult[];
  generatedAt: string;
}> {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');

  const { profil } = await getLaporanOverview();
  const datasets: LaporanSheetResult[] = [];

  for (const mod of modules) {
    if (mod === 'penduduk') {
      const list = await prisma.penduduk.findMany({
        where: { isHidup: true },
        include: { keluarga: true },
        orderBy: { namaLengkap: 'asc' },
      });
      const laki = list.filter((p) => p.jenisKelamin === 'L').length;
      const perempuan = list.filter((p) => p.jenisKelamin === 'P').length;
      datasets.push({
        key: 'penduduk',
        title: 'Laporan Data Penduduk Aktif',
        sheetName: 'Data_Penduduk',
        columns: ['No', 'NIK', 'No KK', 'Nama Lengkap', 'L/P', 'Tempat/Tgl Lahir', 'Hubungan', 'Pekerjaan', 'Dusun', 'RT/RW', 'Status KTP'],
        rows: list.map((p, i) => [
          i + 1,
          p.nik,
          p.noKk,
          p.namaLengkap,
          p.jenisKelamin || '-',
          `${p.tempatLahir || '-'}, ${fmtDate(p.tanggalLahir)}`,
          p.statusDalamKeluarga || '-',
          p.pekerjaan || '-',
          p.keluarga?.dusun || '-',
          `${p.keluarga?.rt || '00'}/${p.keluarga?.rw || '00'}`,
          p.statusRekam || '-',
        ]),
        summary: [
          { label: 'Total Penduduk', value: `${list.length} Jiwa` },
          { label: 'Laki-laki', value: `${laki} Jiwa` },
          { label: 'Perempuan', value: `${perempuan} Jiwa` },
        ],
      });
    }

    if (mod === 'keluarga') {
      const list = await prisma.keluarga.findMany({
        include: { penduduk: { where: { isHidup: true } } },
        orderBy: [{ dusun: 'asc' }, { rw: 'asc' }, { rt: 'asc' }],
      });
      datasets.push({
        key: 'keluarga',
        title: 'Rekapitulasi Kartu Keluarga (KK)',
        sheetName: 'Kartu_Keluarga',
        columns: ['No', 'Nomor KK', 'Kepala Keluarga', 'Alamat', 'Dusun', 'RT', 'RW', 'Jumlah Anggota'],
        rows: list.map((k, i) => {
          const kepala =
            k.penduduk.find((p) => p.nik === k.kepalaKeluargaNik)?.namaLengkap ||
            k.penduduk.find((p) => p.statusDalamKeluarga === 'KEPALA KELUARGA')?.namaLengkap ||
            '-';
          return [
            i + 1,
            k.noKk,
            kepala,
            k.alamat || '-',
            k.dusun || '-',
            k.rt || '-',
            k.rw || '-',
            k.penduduk.length,
          ];
        }),
        summary: [
          { label: 'Total Kartu Keluarga', value: `${list.length} KK` },
          { label: 'Total Jiwa Terdaftar', value: `${list.reduce((a, b) => a + b.penduduk.length, 0)} Jiwa` },
        ],
      });
    }

    if (mod === 'mutasi') {
      const list = await prisma.mutasi.findMany({
        include: { penduduk: { select: { namaLengkap: true, jenisKelamin: true } } },
        orderBy: { tanggalMutasi: 'desc' },
      });
      datasets.push({
        key: 'mutasi',
        title: 'Laporan Mutasi Warga (LAMPID)',
        sheetName: 'Mutasi_LAMPID',
        columns: ['No', 'Tanggal Mutasi', 'Jenis Mutasi', 'NIK', 'Nama Warga', 'L/P', 'Keterangan', 'Petugas'],
        rows: list.map((m, i) => [
          i + 1,
          fmtDate(m.tanggalMutasi),
          m.jenisMutasi,
          m.nik,
          m.penduduk?.namaLengkap || '-',
          m.penduduk?.jenisKelamin || '-',
          m.keterangan || '-',
          m.petugasInput || '-',
        ]),
        summary: [{ label: 'Total Peristiwa Mutasi', value: `${list.length} Catatan` }],
      });
    }

    if (mod === 'surat') {
      const [keluar, masuk] = await Promise.all([
        prisma.riwayatSurat.findMany({
          include: { penduduk: true, masterSurat: true },
          orderBy: { tanggalSurat: 'desc' },
        }),
        prisma.suratMasuk.findMany({ orderBy: { tanggalSurat: 'desc' } }),
      ]);
      const rows: (string | number)[][] = [];
      let n = 1;
      for (const s of keluar) {
        rows.push([
          n++,
          'Surat Keluar',
          fmtDate(s.tanggalSurat),
          s.nomorSurat,
          s.penduduk.namaLengkap,
          s.masterSurat.namaSurat,
          s.statusSurat,
        ]);
      }
      for (const m of masuk) {
        rows.push([
          n++,
          'Surat Masuk',
          fmtDate(m.tanggalSurat),
          m.nomorSurat,
          m.pengirim,
          m.perihal,
          m.statusDisposisi,
        ]);
      }
      datasets.push({
        key: 'surat',
        title: 'Buku Agenda Persuratan Desa',
        sheetName: 'Agenda_Surat',
        columns: ['No', 'Jenis Agenda', 'Tanggal', 'Nomor Surat', 'Pemohon / Pengirim', 'Perihal / Dokumen', 'Status'],
        rows,
        summary: [
          { label: 'Surat Keluar', value: `${keluar.length} Surat` },
          { label: 'Surat Masuk', value: `${masuk.length} Surat` },
        ],
      });
    }

    if (mod === 'apbdes') {
      const list = await prisma.apbdesItem.findMany({
        include: { kategori: true },
        orderBy: [{ tahun: 'desc' }, { kategoriId: 'asc' }],
      });
      const totalAnggaran = list.reduce((a, b) => a + Number(b.anggaran || 0), 0);
      const totalRealisasi = list.reduce((a, b) => a + Number(b.realisasi || 0), 0);
      const persen = totalAnggaran > 0 ? ((totalRealisasi / totalAnggaran) * 100).toFixed(1) : '0';
      datasets.push({
        key: 'apbdes',
        title: 'Laporan Realisasi APBDes',
        sheetName: 'Realisasi_APBDes',
        columns: ['No', 'Tahun', 'Status', 'Jenis', 'Kategori', 'Uraian Item', 'Anggaran (Rp)', 'Realisasi (Rp)', 'Capaian (%)', 'Sumber Dana'],
        rows: list.map((item, i) => {
          const ang = Number(item.anggaran || 0);
          const real = Number(item.realisasi || 0);
          return [
            i + 1,
            item.tahun,
            item.status,
            item.kategori.jenis,
            item.kategori.namaKategori,
            item.namaItem,
            ang,
            real,
            ang > 0 ? Number(((real / ang) * 100).toFixed(1)) : 0,
            item.sumberDana || '-',
          ];
        }),
        summary: [
          { label: 'Total Anggaran', value: `Rp ${totalAnggaran.toLocaleString('id-ID')}` },
          { label: 'Total Realisasi', value: `Rp ${totalRealisasi.toLocaleString('id-ID')}` },
          { label: 'Serapan', value: `${persen}%` },
        ],
      });
    }

    if (mod === 'posyandu') {
      const list = await prisma.balitaKms.findMany({
        include: {
          posyandu: true,
          pengukuran: { orderBy: { tanggalUkur: 'desc' }, take: 1 },
        },
        orderBy: [{ posyanduId: 'asc' }, { nama: 'asc' }],
      });
      datasets.push({
        key: 'posyandu',
        title: 'Laporan e-KMS & Tumbuh Kembang Balita',
        sheetName: 'Posyandu_eKMS',
        columns: ['No', 'Posyandu', 'Dusun', 'Nama Balita', 'L/P', 'Nama Ibu', 'Usia (Bln)', 'BB (kg)', 'TB (cm)', 'Status Gizi', 'Tgl Ukur'],
        rows: list.map((b, i) => {
          const last = b.pengukuran[0];
          return [
            i + 1,
            b.posyandu.nama,
            b.posyandu.dusun,
            b.nama,
            b.jenisKelamin,
            b.namaIbu,
            last ? last.usiaBulan : b.usiaBulan,
            last ? last.beratBadan : b.beratBadan,
            last ? last.tinggiBadan : b.tinggiBadan,
            last ? last.statusGizi : b.statusGizi,
            last ? fmtDate(last.tanggalUkur) : '-',
          ];
        }),
        summary: [{ label: 'Balita Terpantau', value: `${list.length} Anak` }],
      });
    }

    if (mod === 'pkk') {
      const [kegiatan, dasawisma] = await Promise.all([
        prisma.kegiatanPkk.findMany({
          include: { kader: { select: { nama: true } } },
          orderBy: { tanggal: 'desc' },
        }),
        prisma.dasawismaKelompok.findMany({
          orderBy: [{ dusun: 'asc' }, { rw: 'asc' }, { rt: 'asc' }],
        }),
      ]);
      datasets.push({
        key: 'pkk',
        title: 'Laporan TP PKK & Kelompok Dasawisma',
        sheetName: 'PKK_Dasawisma',
        columns: ['No', 'Kategori', 'Nama Kelompok / Kegiatan', 'Wilayah / Lokasi', 'Penanggung Jawab', 'Detail / Peserta'],
        rows: [
          ...dasawisma.map((d, i) => [
            i + 1,
            'Dasawisma',
            d.nama,
            `${d.dusun} RT ${d.rt}/RW ${d.rw}`,
            d.ketua,
            `${d.jumlahKk} KK · ${d.airBersih}`,
          ]),
          ...kegiatan.map((k, i) => [
            dasawisma.length + i + 1,
            k.kategori,
            k.nama,
            k.lokasi,
            k.kader?.nama || '-',
            `${fmtDate(k.tanggal)} · ${k.jumlahHadir || 0} hadir`,
          ]),
        ],
        summary: [
          { label: 'Kelompok Dasawisma', value: `${dasawisma.length} Kelompok` },
          { label: 'Log Kegiatan PKK', value: `${kegiatan.length} Kegiatan` },
        ],
      });
    }
  }

  await recordActivityLog({
    module: 'LAPORAN',
    action: `EXPORT_${formatLabel}`,
    summary: `Mengekspor laporan ${formatLabel} untuk modul: ${modules.join(', ')} (${datasets.reduce((a, b) => a + b.rows.length, 0)} baris).`,
  });

  return {
    profil,
    datasets,
    generatedAt: new Date().toISOString(),
  };
}
