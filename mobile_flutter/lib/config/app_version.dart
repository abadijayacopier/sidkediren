/// Single source of truth for Smart Desa Kediren Android version & changelog.
class AppVersionConfig {
  static const String version = '4.1.0';
  static const int buildNumber = 6;
  static const String releaseDate = '2026-12-02';
  static const String releaseTitle =
      'Smart Desa Kediren v4.1.0 — Modern Civic Emerald UI & Adaptive Dark Mode';

  static const List<String> changelog = [
    'Refactor menyeluruh seluruh tampilan UI Flutter ke gaya Modern Civic Emerald & Warm Ivory yang elegan dan profesional',
    'Dukungan Mode Gelap (Dark Mode) & Mode Terang otomatis mengikuti sistem HP (serta sakelar Sistem/Terang/Gelap di Pengaturan)',
    'Upgrade komponen premium: Skeleton Shimmer Loading di semua modul CRUD, Haptic Feedback, ikon squircle & micro-shadow halus',
    'Kartu Dokumen Digital Resmi (Civic Emerald + Aksen Emas) untuk Kartu Keluarga Digital & Arsip Surat Terbit dengan salin 1 ketuk',
    'Pembaruan In-App kini menggunakan Sertifikat Permanen (langsung menimpa tanpa perlu uninstall lagi)',
  ];
}
