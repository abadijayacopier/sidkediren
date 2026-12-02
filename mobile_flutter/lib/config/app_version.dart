/// Single source of truth for Smart Desa Kediren Android version & changelog.
class AppVersionConfig {
  static const String version = '4.3.0';
  static const int buildNumber = 9;
  static const String releaseDate = '2026-12-02';
  static const String releaseTitle =
      'Smart Desa Kediren v4.3.0 — Lapor Foto Bukti Terintegrasi GPS Lokasi';

  static const List<String> changelog = [
    'Fitur Baru Menu Lapor: Ambil Foto Bukti langsung dari Kamera atau Galeri + pratinjau penuh (zoom) pada daftar laporan',
    'Terintegrasi GPS Lokasi Otomatis: Kunci titik koordinat (Latitude/Longitude + akurasi meter) 1 ketuk & tombol Buka Peta Google Maps',
    'Tipografi modern gaya SF Pro (Plus Jakarta Sans 5 ketebalan offline) + Mode Preview KK Nasional & Grafik Smooth Dashboard',
  ];
}
