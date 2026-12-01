'use server';

import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { revalidatePath } from 'next/cache';
import { recordActivityLog } from '@/app/actions/activity-log';

const KLASIFIKASI_NASIONAL = [
  { kode: '145', nama: 'Pemerintahan Desa' },
  { kode: '300', nama: 'Keamanan & Ketertiban' },
  { kode: '400', nama: 'Kesejahteraan Rakyat & Sosial' },
  { kode: '470', nama: 'Kependudukan' },
  { kode: '474', nama: 'Catatan Sipil (Kelahiran, Kematian, Nikah)' },
  { kode: '503', nama: 'Perizinan & Usaha Masyarakat' },
];

const MASTER_SURAT_NASIONAL = [
  {
    kodeSurat: 'SK-RTRW',
    klasifikasiKode: '470',
    namaSurat: 'Surat Pengantar RT / RW',
    formatNomor: '470/[NOMOR]/DS-KDR/[TAHUN]',
    formSchema: [
      { name: 'keperluan', label: 'Keperluan Pengantar', type: 'textarea', required: true },
      { name: 'keteranganTambahan', label: 'Catatan RT / RW', type: 'text', required: false },
    ],
    templateContent:
      'Adalah benar warga Desa Kediren yang berdomisili sesuai data kependudukan di atas. Surat pengantar ini diberikan untuk keperluan administrasi sebagaimana tercantum.',
  },
  {
    kodeSurat: 'SKD',
    klasifikasiKode: '470',
    namaSurat: 'Surat Keterangan Domisili',
    formatNomor: '470/[NOMOR]/SKD/DS-KDR/[TAHUN]',
    formSchema: [
      { name: 'lamaTinggal', label: 'Lama Berdomisili', type: 'text', required: true },
      { name: 'keperluan', label: 'Keperluan Surat', type: 'textarea', required: true },
    ],
    templateContent:
      'Adalah benar warga yang saat ini bertempat tinggal dan berdomisili secara tetap di wilayah Desa Kediren, Kecamatan Lembeyan, Kabupaten Magetan.',
  },
  {
    kodeSurat: 'SKTM',
    klasifikasiKode: '400',
    namaSurat: 'Surat Keterangan Tidak Mampu (SKTM)',
    formatNomor: '400/[NOMOR]/SKTM/DS-KDR/[TAHUN]',
    formSchema: [
      { name: 'penghasilanBulanan', label: 'Perkiraan Penghasilan / Bulan', type: 'text', required: true },
      { name: 'jumlahTanggungan', label: 'Jumlah Tanggungan Keluarga', type: 'text', required: true },
      { name: 'keperluan', label: 'Keperluan (Beasiswa / KIP / Rumah Sakit / BPJS)', type: 'textarea', required: true },
    ],
    templateContent:
      'Berdasarkan data sosial kemasyarakatan Desa Kediren, yang bersangkutan tergolong keluarga kurang mampu secara ekonomi sehingga layak mendapatkan keringanan/bantuan.',
  },
  {
    kodeSurat: 'SKU',
    klasifikasiKode: '503',
    namaSurat: 'Surat Keterangan Usaha (SKU)',
    formatNomor: '503/[NOMOR]/SKU/DS-KDR/[TAHUN]',
    formSchema: [
      { name: 'namaUsaha', label: 'Nama / Jenis Usaha', type: 'text', required: true },
      { name: 'lokasiUsaha', label: 'Alamat Lokasi Usaha', type: 'text', required: true },
      { name: 'tahunBerdiri', label: 'Berdiri Sejak Tahun', type: 'text', required: true },
      { name: 'keperluan', label: 'Keperluan (KUR Bank / Izin UMKM / NIB)', type: 'textarea', required: true },
    ],
    templateContent:
      'Adalah benar warga Desa Kediren yang menjalankan kegiatan usaha secara aktif di wilayah Desa Kediren sebagaimana rincian usaha tersebut di atas.',
  },
  {
    kodeSurat: 'SKL',
    klasifikasiKode: '474',
    namaSurat: 'Surat Keterangan Kelahiran',
    formatNomor: '474.1/[NOMOR]/SKL/DS-KDR/[TAHUN]',
    formSchema: [
      { name: 'namaBayi', label: 'Nama Lengkap Bayi', type: 'text', required: true },
      { name: 'tanggalLahirBayi', label: 'Hari & Tanggal Lahir', type: 'text', required: true },
      { name: 'tempatLahirBayi', label: 'Tempat Lahir (RS / Bidan / Rumah)', type: 'text', required: true },
      { name: 'jenisKelaminBayi', label: 'Jenis Kelamin Bayi', type: 'text', required: true },
      { name: 'namaOrangTua', label: 'Nama Ayah & Ibu', type: 'text', required: true },
    ],
    templateContent:
      'Menerangkan dengan sebenarnya bahwa telah lahir seorang anak sebagaimana biodata di atas di wilayah Desa Kediren untuk keperluan pengurusan Akta Kelahiran.',
  },
  {
    kodeSurat: 'SKK',
    klasifikasiKode: '474',
    namaSurat: 'Surat Keterangan Kematian',
    formatNomor: '474.3/[NOMOR]/SKK/DS-KDR/[TAHUN]',
    formSchema: [
      { name: 'tanggalMeninggal', label: 'Hari & Tanggal Meninggal Dunia', type: 'text', required: true },
      { name: 'jamMeninggal', label: 'Pukul (WIB)', type: 'text', required: false },
      { name: 'tempatMeninggal', label: 'Tempat Meninggal', type: 'text', required: true },
      { name: 'sebabKematian', label: 'Penyebab Kematian', type: 'text', required: true },
    ],
    templateContent:
      'Menerangkan dengan sebenarnya bahwa warga tersebut di atas telah meninggal dunia dan surat ini diterbitkan untuk pengurusan Akta Kematian serta administrasi ahli waris.',
  },
  {
    kodeSurat: 'SKP',
    klasifikasiKode: '470',
    namaSurat: 'Surat Pengantar Pindah Domisili (SKPWNI)',
    formatNomor: '471.2/[NOMOR]/SKP/DS-KDR/[TAHUN]',
    formSchema: [
      { name: 'alamatTujuan', label: 'Alamat Tujuan Lengkap (Desa/Kec/Kab)', type: 'textarea', required: true },
      { name: 'alasanPindah', label: 'Alasan Pindah', type: 'text', required: true },
      { name: 'jumlahPengikut', label: 'Jumlah Anggota Keluarga yang Pindah', type: 'text', required: true },
    ],
    templateContent:
      'Menerangkan bahwa yang bersangkutan mengajukan permohonan pindah tempat tinggal dari Desa Kediren menuju alamat tujuan tersebut di atas.',
  },
  {
    kodeSurat: 'SKN',
    klasifikasiKode: '474',
    namaSurat: 'Surat Pengantar Nikah (Model N1–N4)',
    formatNomor: '474.2/[NOMOR]/N1/DS-KDR/[TAHUN]',
    formSchema: [
      { name: 'namaCalonPasangan', label: 'Nama Calon Suami / Istri', type: 'text', required: true },
      { name: 'statusPerkawinan', label: 'Status (Jejaka / Perawan / Duda / Janda)', type: 'text', required: true },
      { name: 'rencanaTanggalNikah', label: 'Rencana Tanggal Akad Nikah', type: 'text', required: true },
      { name: 'kuaTujuan', label: 'KUA Kecamatan Tujuan', type: 'text', required: true },
    ],
    templateContent:
      'Surat pengantar perkawinan ini diterbitkan sebagai syarat pendaftaran nikah di Kantor Urusan Agama (KUA) sesuai peraturan perundang-undangan yang berlaku.',
  },
  {
    kodeSurat: 'SKCK',
    klasifikasiKode: '300',
    namaSurat: 'Surat Pengantar SKCK Kepolisian',
    formatNomor: '300/[NOMOR]/SKCK/DS-KDR/[TAHUN]',
    formSchema: [
      { name: 'keperluan', label: 'Keperluan SKCK (Melamar Kerja / CPNS / dll)', type: 'textarea', required: true },
    ],
    templateContent:
      'Sepanjang pengamatan Pemerintah Desa Kediren, yang bersangkutan berkelakuan baik, tidak pernah tersangkut perkara pidana, dan taat pada norma masyarakat.',
  },
  {
    kodeSurat: 'SKBM',
    klasifikasiKode: '474',
    namaSurat: 'Surat Keterangan Belum Menikah',
    formatNomor: '474/[NOMOR]/SKBM/DS-KDR/[TAHUN]',
    formSchema: [
      { name: 'keperluan', label: 'Keperluan Surat', type: 'textarea', required: true },
    ],
    templateContent:
      'Berdasarkan data kependudukan Desa Kediren hingga tanggal diterbitkannya surat ini, yang bersangkutan berstatus BELUM PERNAH MENIKAH.',
  },
  {
    kodeSurat: 'SKPO',
    klasifikasiKode: '400',
    namaSurat: 'Surat Keterangan Penghasilan Orang Tua',
    formatNomor: '400/[NOMOR]/SKPO/DS-KDR/[TAHUN]',
    formSchema: [
      { name: 'namaAnak', label: 'Nama Anak / Mahasiswa', type: 'text', required: true },
      { name: 'instansiPendidikan', label: 'Nama Sekolah / Universitas', type: 'text', required: true },
      { name: 'nominalPenghasilan', label: 'Rata-rata Penghasilan / Bulan (Rp)', type: 'text', required: true },
    ],
    templateContent:
      'Menerangkan rata-rata penghasilan orang tua/wali warga Desa Kediren tersebut di atas guna melengkapi persyaratan administrasi pendidikan dan beasiswa.',
  },
  {
    kodeSurat: 'SKH',
    klasifikasiKode: '300',
    namaSurat: 'Surat Pengantar Laporan Kehilangan',
    formatNomor: '300/[NOMOR]/SKH/DS-KDR/[TAHUN]',
    formSchema: [
      { name: 'barangHilang', label: 'Dokumen / Barang yang Hilang', type: 'text', required: true },
      { name: 'waktuLokasiHilang', label: 'Perkiraan Waktu & Lokasi Hilang', type: 'textarea', required: true },
    ],
    templateContent:
      'Surat pengantar ini diberikan kepada warga yang bersangkutan untuk mengurus Surat Tanda Penerimaan Laporan Kehilangan (STPLK) di Polsek Lembeyan.',
  },
  {
    kodeSurat: 'SIK',
    klasifikasiKode: '300',
    namaSurat: 'Surat Pengantar Izin Keramaian / Hajatan',
    formatNomor: '300/[NOMOR]/SIK/DS-KDR/[TAHUN]',
    formSchema: [
      { name: 'namaAcara', label: 'Jenis Acara / Hajatan', type: 'text', required: true },
      { name: 'tanggalWaktuAcara', label: 'Hari, Tanggal & Jam Pelaksanaan', type: 'text', required: true },
      { name: 'tempatAcara', label: 'Lokasi Pelaksanaan', type: 'text', required: true },
      { name: 'hiburan', label: 'Jenis Hiburan (jika ada)', type: 'text', required: false },
    ],
    templateContent:
      'Pemerintah Desa Kediren pada prinsipnya tidak keberatan atas penyelenggaraan acara dimaksud selama menjaga ketertiban, keamanan, dan kenyamanan warga sekitar.',
  },
  {
    kodeSurat: 'SKBN',
    klasifikasiKode: '145',
    namaSurat: 'Surat Keterangan Beda Nama / Identitas',
    formatNomor: '145/[NOMOR]/SKBN/DS-KDR/[TAHUN]',
    formSchema: [
      { name: 'dokumenSatu', label: 'Tertulis pada Dokumen 1 (misal KTP)', type: 'text', required: true },
      { name: 'dokumenDua', label: 'Tertulis pada Dokumen 2 (misal Ijazah / Buku Nikah)', type: 'text', required: true },
      { name: 'keperluan', label: 'Keperluan Perbaikan Data', type: 'textarea', required: true },
    ],
    templateContent:
      'Menerangkan dengan sebenarnya bahwa perbedaan penulisan identitas pada kedua dokumen tersebut di atas merujuk pada SATU ORANG YANG SAMA.',
  },
];

export async function seedMasterSuratLengkap() {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: 'Unauthorized' };
  }

  const klasifikasiMap = new Map<string, number>();

  for (const k of KLASIFIKASI_NASIONAL) {
    const row = await prisma.klasifikasiSurat.upsert({
      where: { kode: k.kode },
      create: { kode: k.kode, nama: k.nama },
      update: { nama: k.nama },
    });
    klasifikasiMap.set(k.kode, row.id);
  }

  let createdCount = 0;
  let updatedCount = 0;

  for (const item of MASTER_SURAT_NASIONAL) {
    const klasifikasiId = klasifikasiMap.get(item.klasifikasiKode)!;
    const existing = await prisma.masterSurat.findUnique({
      where: { kodeSurat: item.kodeSurat },
    });

    if (existing) {
      updatedCount++;
    } else {
      await prisma.masterSurat.create({
        data: {
          kodeSurat: item.kodeSurat,
          namaSurat: item.namaSurat,
          klasifikasiId,
          formatNomor: item.formatNomor,
          formSchema: JSON.stringify(item.formSchema),
          templateContent: item.templateContent,
          isActive: true,
        },
      });
      createdCount++;
    }
  }

  await recordActivityLog({
    module: 'SURAT',
    action: 'SEED_MASTER',
    summary: `Sinkronisasi 14 Master Surat Standar Nasional (${createdCount} template baru ditambahkan, ${updatedCount} sudah tersedia).`,
  });

  revalidatePath('/admin/surat');
  revalidatePath('/admin/surat/master');
  revalidatePath('/layanan');
  revalidatePath('/portal/surat/buat');

  return {
    success: true,
    createdCount,
    updatedCount,
    totalStandard: MASTER_SURAT_NASIONAL.length,
  };
}
