'use server';

import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { revalidatePath } from 'next/cache';

export type SheetModuleKey =
  | 'posyandu_ekms'
  | 'mutasi_lampid'
  | 'agenda_surat'
  | 'apbdes'
  | 'statistik_penduduk'
  | 'pkk';

const ALL_MODULES: SheetModuleKey[] = [
  'posyandu_ekms',
  'mutasi_lampid',
  'agenda_surat',
  'apbdes',
  'statistik_penduduk',
  'pkk',
];

function maskNik(nik?: string | null): string {
  if (!nik) return '-';
  if (nik.length < 10) return nik;
  return `${nik.slice(0, 6)}******${nik.slice(-4)}`;
}

function formatDateId(date?: Date | string | null): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return '-';
  return d.toISOString().split('T')[0];
}

export async function getSheetsConfig() {
  const session = await auth();
  if (!session?.user) {
    throw new Error('Unauthorized');
  }

  const [
    config,
    balitaCount,
    mutasiCount,
    suratMasukCount,
    riwayatSuratCount,
    apbdesCount,
    programCount,
    pendudukCount,
    kegiatanPkkCount,
  ] = await Promise.all([
    prisma.googleSheetsConfig.findUnique({ where: { id: 1 } }),
    prisma.balitaKms.count(),
    prisma.mutasi.count(),
    prisma.suratMasuk.count(),
    prisma.riwayatSurat.count(),
    prisma.apbdesItem.count(),
    prisma.programKerja.count(),
    prisma.penduduk.count({ where: { isHidup: true } }),
    prisma.kegiatanPkk.count(),
  ]);

  let enabledModules: SheetModuleKey[] = [...ALL_MODULES];
  if (config?.enabledModules) {
    try {
      const parsed = JSON.parse(config.enabledModules);
      if (Array.isArray(parsed)) {
        enabledModules = parsed.filter((m): m is SheetModuleKey =>
          ALL_MODULES.includes(m as SheetModuleKey)
        );
      }
    } catch {
      enabledModules = [...ALL_MODULES];
    }
  }

  return {
    config: {
      webAppUrl: config?.webAppUrl || '',
      secretToken: config?.secretToken || '',
      spreadsheetId: config?.spreadsheetId || '',
      spreadsheetUrl: config?.spreadsheetUrl || '',
      spreadsheetName: config?.spreadsheetName || 'SID Desa Kediren - Laporan Otomatis',
      enabledModules,
      lastSyncAt: config?.lastSyncAt ? config.lastSyncAt.toISOString() : null,
      lastSyncStatus: config?.lastSyncStatus || null,
    },
    counts: {
      posyandu_ekms: balitaCount,
      mutasi_lampid: mutasiCount,
      agenda_surat: suratMasukCount + riwayatSuratCount,
      apbdes: apbdesCount + programCount,
      statistik_penduduk: pendudukCount,
      pkk: kegiatanPkkCount,
    },
  };
}

export async function saveSheetsConfig(input: {
  webAppUrl: string;
  secretToken: string;
  spreadsheetName: string;
  spreadsheetId?: string;
  enabledModules: SheetModuleKey[];
}) {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: 'Unauthorized' };
  }

  const trimmedUrl = input.webAppUrl.trim();
  if (trimmedUrl && !trimmedUrl.startsWith('https://script.google.com/')) {
    return {
      success: false,
      error: 'URL Web App harus diawali dengan https://script.google.com/',
    };
  }

  const validModules = input.enabledModules.filter((m) => ALL_MODULES.includes(m));

  await prisma.googleSheetsConfig.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      webAppUrl: trimmedUrl || null,
      secretToken: input.secretToken.trim() || null,
      spreadsheetName: input.spreadsheetName.trim() || 'SID Desa Kediren - Laporan Otomatis',
      spreadsheetId: input.spreadsheetId?.trim() || null,
      enabledModules: JSON.stringify(validModules.length > 0 ? validModules : ALL_MODULES),
    },
    update: {
      webAppUrl: trimmedUrl || null,
      secretToken: input.secretToken.trim() || null,
      spreadsheetName: input.spreadsheetName.trim() || 'SID Desa Kediren - Laporan Otomatis',
      ...(input.spreadsheetId !== undefined
        ? { spreadsheetId: input.spreadsheetId.trim() || null }
        : {}),
      enabledModules: JSON.stringify(validModules.length > 0 ? validModules : ALL_MODULES),
    },
  });

  revalidatePath('/admin/settings/sheets');
  return { success: true };
}

interface SheetPayload {
  sheetName: string;
  headers: string[];
  rows: (string | number)[][];
}

async function buildSheetsPayload(modules: SheetModuleKey[]): Promise<SheetPayload[]> {
  const sheets: SheetPayload[] = [];

  if (modules.includes('posyandu_ekms')) {
    const balitaList = await prisma.balitaKms.findMany({
      include: {
        posyandu: true,
        pengukuran: { orderBy: { tanggalUkur: 'desc' }, take: 1 },
      },
      orderBy: [{ posyanduId: 'asc' }, { nama: 'asc' }],
    });

    sheets.push({
      sheetName: 'Posyandu_eKMS',
      headers: [
        'No',
        'Posyandu',
        'Dusun',
        'NIK (Disamarkan)',
        'Nama Balita',
        'L/P',
        'Nama Ibu',
        'Usia (Bulan)',
        'Berat Badan (kg)',
        'Tinggi Badan (cm)',
        'Status Gizi',
        'Tgl Timbang Terakhir',
      ],
      rows: balitaList.map((b, idx) => {
        const last = b.pengukuran[0];
        return [
          idx + 1,
          b.posyandu.nama,
          b.posyandu.dusun,
          maskNik(b.nik),
          b.nama,
          b.jenisKelamin,
          b.namaIbu,
          last ? last.usiaBulan : b.usiaBulan,
          last ? last.beratBadan : b.beratBadan,
          last ? last.tinggiBadan : b.tinggiBadan,
          last ? last.statusGizi : b.statusGizi,
          last ? formatDateId(last.tanggalUkur) : '-',
        ];
      }),
    });
  }

  if (modules.includes('mutasi_lampid')) {
    const mutasiList = await prisma.mutasi.findMany({
      include: { penduduk: { select: { namaLengkap: true, jenisKelamin: true } } },
      orderBy: { tanggalMutasi: 'desc' },
    });

    sheets.push({
      sheetName: 'Mutasi_LAMPID',
      headers: [
        'No',
        'Tanggal Mutasi',
        'Jenis Mutasi',
        'NIK (Disamarkan)',
        'Nama Warga',
        'L/P',
        'Keterangan',
        'Petugas',
      ],
      rows: mutasiList.map((m, idx) => [
        idx + 1,
        formatDateId(m.tanggalMutasi),
        m.jenisMutasi,
        maskNik(m.nik),
        m.penduduk?.namaLengkap || '-',
        m.penduduk?.jenisKelamin || '-',
        m.keterangan || '-',
        m.petugasInput || '-',
      ]),
    });
  }

  if (modules.includes('agenda_surat')) {
    const [suratMasuk, riwayatSurat] = await Promise.all([
      prisma.suratMasuk.findMany({ orderBy: { tanggalSurat: 'desc' } }),
      prisma.riwayatSurat.findMany({
        include: {
          penduduk: { select: { namaLengkap: true } },
          masterSurat: { select: { namaSurat: true } },
        },
        orderBy: { tanggalSurat: 'desc' },
      }),
    ]);

    const rows: (string | number)[][] = [];
    let no = 1;

    for (const sm of suratMasuk) {
      rows.push([
        no++,
        'Surat Masuk',
        formatDateId(sm.tanggalSurat),
        sm.nomorSurat,
        sm.pengirim,
        sm.perihal,
        sm.statusDisposisi,
      ]);
    }

    for (const sk of riwayatSurat) {
      rows.push([
        no++,
        'Surat Keluar',
        formatDateId(sk.tanggalSurat),
        sk.nomorSurat,
        sk.penduduk?.namaLengkap || maskNik(sk.nikPemohon),
        sk.masterSurat?.namaSurat || '-',
        sk.statusSurat,
      ]);
    }

    sheets.push({
      sheetName: 'Agenda_Surat',
      headers: ['No', 'Kategori', 'Tanggal', 'Nomor Surat', 'Pengirim / Pemohon', 'Perihal / Jenis Surat', 'Status'],
      rows,
    });
  }

  if (modules.includes('apbdes')) {
    const [apbdesItems, programs] = await Promise.all([
      prisma.apbdesItem.findMany({
        include: { kategori: true },
        orderBy: [{ tahun: 'desc' }, { kategoriId: 'asc' }],
      }),
      prisma.programKerja.findMany({ orderBy: { tahun: 'desc' } }),
    ]);

    sheets.push({
      sheetName: 'APBDes_Realisasi',
      headers: [
        'No',
        'Tahun',
        'Status',
        'Jenis',
        'Kategori',
        'Nama Item',
        'Anggaran (Rp)',
        'Realisasi (Rp)',
        'Capaian (%)',
        'Sumber Dana',
      ],
      rows: apbdesItems.map((item, idx) => {
        const anggaran = Number(item.anggaran || 0);
        const realisasi = Number(item.realisasi || 0);
        const persen = anggaran > 0 ? Number(((realisasi / anggaran) * 100).toFixed(1)) : 0;
        return [
          idx + 1,
          item.tahun,
          item.status,
          item.kategori.jenis,
          item.kategori.namaKategori,
          item.namaItem,
          anggaran,
          realisasi,
          persen,
          item.sumberDana || '-',
        ];
      }),
    });

    sheets.push({
      sheetName: 'Program_Kerja',
      headers: ['No', 'Tahun', 'Nama Program', 'Lokasi', 'Anggaran (Rp)', 'Sumber Dana', 'Status'],
      rows: programs.map((p, idx) => [
        idx + 1,
        p.tahun,
        p.namaProgram,
        p.lokasi || '-',
        Number(p.anggaran || 0),
        p.sumberDana || '-',
        p.status,
      ]),
    });
  }

  if (modules.includes('statistik_penduduk')) {
    const pendudukAktif = await prisma.penduduk.findMany({
      where: { isHidup: true },
      select: {
        noKk: true,
        jenisKelamin: true,
        tanggalLahir: true,
        keluarga: { select: { dusun: true, rt: true, rw: true } },
      },
    });

    const now = new Date();
    const bucket = new Map<
      string,
      { dusun: string; rt: string; rw: string; kkSet: Set<string>; total: number; laki: number; perempuan: number; balita: number; lansia: number }
    >();

    for (const p of pendudukAktif) {
      const dusun = p.keluarga?.dusun || 'Belum Terpetakan';
      const rt = p.keluarga?.rt || '-';
      const rw = p.keluarga?.rw || '-';
      const key = `${dusun}|${rt}|${rw}`;

      if (!bucket.has(key)) {
        bucket.set(key, {
          dusun,
          rt,
          rw,
          kkSet: new Set(),
          total: 0,
          laki: 0,
          perempuan: 0,
          balita: 0,
          lansia: 0,
        });
      }

      const entry = bucket.get(key)!;
      entry.kkSet.add(p.noKk);
      entry.total += 1;
      if (p.jenisKelamin === 'L') entry.laki += 1;
      if (p.jenisKelamin === 'P') entry.perempuan += 1;

      if (p.tanggalLahir) {
        const ageYears = (now.getTime() - new Date(p.tanggalLahir).getTime()) / (1000 * 60 * 60 * 24 * 365.25);
        if (ageYears < 5) entry.balita += 1;
        if (ageYears >= 60) entry.lansia += 1;
      }
    }

    const sorted = Array.from(bucket.values()).sort((a, b) =>
      `${a.dusun}-${a.rw}-${a.rt}`.localeCompare(`${b.dusun}-${b.rw}-${b.rt}`)
    );

    sheets.push({
      sheetName: 'Statistik_Wilayah',
      headers: ['No', 'Dusun', 'RW', 'RT', 'Jumlah KK', 'Total Penduduk', 'Laki-laki', 'Perempuan', 'Balita (<5 th)', 'Lansia (>=60 th)'],
      rows: sorted.map((s, idx) => [
        idx + 1,
        s.dusun,
        s.rw,
        s.rt,
        s.kkSet.size,
        s.total,
        s.laki,
        s.perempuan,
        s.balita,
        s.lansia,
      ]),
    });
  }

  if (modules.includes('pkk')) {
    const [kegiatan, dasawismaKelompok] = await Promise.all([
      prisma.kegiatanPkk.findMany({
        include: { kader: { select: { nama: true } } },
        orderBy: { tanggal: 'desc' },
      }),
      prisma.dasawismaKelompok.findMany({
        orderBy: [{ dusun: 'asc' }, { rw: 'asc' }, { rt: 'asc' }],
      }),
    ]);

    sheets.push({
      sheetName: 'PKK_Kegiatan',
      headers: ['No', 'Tanggal', 'Kategori / Pokja', 'Sub Kategori', 'Nama Kegiatan', 'Lokasi', 'Peserta Hadir', 'Sumber Dana', 'Penanggung Jawab'],
      rows: kegiatan.map((k, idx) => [
        idx + 1,
        formatDateId(k.tanggal),
        k.kategori,
        k.subKategori,
        k.nama,
        k.lokasi,
        k.jumlahHadir || 0,
        k.sumberDana || 'Swadaya',
        k.kader?.nama || '-',
      ]),
    });

    sheets.push({
      sheetName: 'Dasawisma_Kelompok',
      headers: ['No', 'Nama Kelompok', 'Dusun', 'RW', 'RT', 'Ketua', 'Jumlah KK', 'Air Bersih', 'Jamban Sehat', 'Pilah Sampah', 'Kebun Gizi'],
      rows: dasawismaKelompok.map((d, idx) => [
        idx + 1,
        d.nama,
        d.dusun,
        d.rw,
        d.rt,
        d.ketua,
        d.jumlahKk,
        d.airBersih,
        d.jamban ? 'Ya' : 'Tidak',
        d.sampah ? 'Ya' : 'Tidak',
        d.kebunGizi ? 'Ya' : 'Tidak',
      ]),
    });
  }

  return sheets;
}

export async function syncToGoogleSheets(selectedModules?: SheetModuleKey[]) {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: 'Unauthorized' };
  }

  const config = await prisma.googleSheetsConfig.findUnique({ where: { id: 1 } });
  if (!config?.webAppUrl) {
    return {
      success: false,
      error: 'URL Google Apps Script Web App belum diisi. Simpan konfigurasi terlebih dahulu.',
    };
  }

  let modulesToSync: SheetModuleKey[] = selectedModules || [...ALL_MODULES];
  if (!selectedModules && config.enabledModules) {
    try {
      const parsed = JSON.parse(config.enabledModules);
      if (Array.isArray(parsed) && parsed.length > 0) {
        modulesToSync = parsed;
      }
    } catch {
      modulesToSync = [...ALL_MODULES];
    }
  }

  try {
    const sheets = await buildSheetsPayload(modulesToSync);

    const response = await fetch(config.webAppUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      redirect: 'follow',
      body: JSON.stringify({
        token: config.secretToken || '',
        spreadsheetId: config.spreadsheetId || '',
        spreadsheetName: config.spreadsheetName || 'SID Desa Kediren - Laporan Otomatis',
        syncedAt: new Date().toISOString(),
        sheets,
      }),
    });

    const rawText = await response.text();
    let result: any;
    try {
      result = JSON.parse(rawText);
    } catch {
      return {
        success: false,
        error:
          'Respon dari Google Apps Script bukan JSON valid. Pastikan Deployment Web App diset ke "Anyone" (Siapa saja) dan URL berakhiran /exec.',
      };
    }

    if (!result.success) {
      await prisma.googleSheetsConfig.update({
        where: { id: 1 },
        data: {
          lastSyncAt: new Date(),
          lastSyncStatus: `Gagal: ${result.error || 'Unknown error'}`,
        },
      });
      return { success: false, error: result.error || 'Sinkronisasi ditolak oleh Apps Script.' };
    }

    const totalRows = sheets.reduce((acc, s) => acc + s.rows.length, 0);
    await prisma.googleSheetsConfig.update({
      where: { id: 1 },
      data: {
        spreadsheetId: result.spreadsheetId || config.spreadsheetId,
        spreadsheetUrl: result.spreadsheetUrl || config.spreadsheetUrl,
        lastSyncAt: new Date(),
        lastSyncStatus: `Sukses (${sheets.length} sheet, ${totalRows} baris)`,
      },
    });

    const { recordActivityLog } = await import('@/app/actions/activity-log');
    await recordActivityLog({
      module: 'SHEETS',
      action: 'SYNC',
      summary: `Sinkronisasi Google Sheets selesai (${sheets.length} tab, ${totalRows} baris).`,
    });

    revalidatePath('/admin/settings/sheets');
    return {
      success: true,
      spreadsheetId: result.spreadsheetId as string,
      spreadsheetUrl: result.spreadsheetUrl as string,
      sheetCount: sheets.length,
      totalRows,
      summary: sheets.map((s) => ({ sheetName: s.sheetName, rowCount: s.rows.length })),
    };
  } catch (error: any) {
    console.error('Google Sheets Sync Error:', error);
    await prisma.googleSheetsConfig.update({
      where: { id: 1 },
      data: {
        lastSyncAt: new Date(),
        lastSyncStatus: `Error: ${error.message || 'Gagal menghubungi Apps Script'}`,
      },
    });
    return {
      success: false,
      error: error.message || 'Gagal terhubung ke Google Apps Script.',
    };
  }
}
