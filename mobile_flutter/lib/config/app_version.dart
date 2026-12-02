/// Single source of truth for Smart Desa Kediren Android version & changelog.
class AppVersionConfig {
  static const String version = '4.0.0';
  static const int buildNumber = 5;
  static const String releaseDate = '2026-12-02';
  static const String releaseTitle =
      'Smart Desa Kediren v4.0.0 — Full Native CRUD & Pengaturan Setara Web';

  static const List<String> changelog = [
    'Semua layanan desa kini berjalan 100% NATIVE di Android dengan fitur CRUD lengkap (tanpa lempar ke browser web)',
    'Persuratan Lengkap: 14 Surat Nasional form dinamis, Antrean Setujui/Tolak, Buat Surat, Arsip Keluar, Surat Masuk/Disposisi & Master Template',
    'Kependudukan & Wilayah: CRUD Penduduk + Generate PIN Warga, Kartu Keluarga / Keluarga Saya, Mutasi LAMPID & Wilayah Dusun/RT',
    'Modul Lengkap: Lapor Tanggapi/CRUD, Berita CRUD, Buku Kas 6 Unit CRUD, APBDes & Program Kerja CRUD, Posyandu e-KMS, PKK & Dasawisma, Potensi/UMKM, Chat Admin & GIS',
    'Pusat Pengaturan Setara Web: Identitas & Kop Surat, Struktur Perangkat, Manajemen Pengguna & RBAC, Integrasi Cloud, Log Aktivitas, Rekap Laporan & Kontrol Update APK',
  ];
}
