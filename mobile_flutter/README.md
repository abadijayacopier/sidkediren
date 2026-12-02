# Smart Desa Kediren — Aplikasi Android Flutter (v3.2.1)

Aplikasi Android resmi **SID Desa Kediren** (Kecamatan Lembeyan, Kabupaten Magetan) dengan antarmuka **Super-App Modern bergaya Gojek** (`#00880C` Hijau Segar + Putih Bersih), terhubung langsung secara real-time ke server cloud **https://desa-kediren.vercel.app** dan database **Neon PostgreSQL**.

**Developer:** Supriyanto — **Abadi Jaya** (`085655620979`)

---

## Fitur Utama Android (v3.2.1 · Build 4)

1. **Login Dual-Peran Terpadu**
   - **Warga Desa**: Masuk menggunakan NIK (16 digit) & PIN 6 karakter.
   - **Pengurus / Ketua RT / Kepala Dusun / Kaur / Admin**: Masuk menggunakan Username & Password yang sama dengan Portal Web.
2. **Dashboard Warga (Super-App Gojek UI)**
   - Header melengkung dengan Search Pill cepat, Lonceng Notifikasi real-time & GoSummaryBarCard.
   - Grid 8 ikon layanan bulat (Surat, Lapor, AI Desa, Berita, APBDes, Posyandu, UMKM, Pengaturan) & Carousel Banner Interaktif.
   - Ajukan 14 jenis surat standar nasional langsung dari HP & baca Berita Smart Desa.
3. **Dashboard Pengurus / RT / Kaur**
   - Statistik kependudukan, KK, antrean surat, laporan warga & saldo kas real-time.
   - Catat pemasukan & pengeluaran **Buku Kas** (Desa, RT, PKK, Posyandu, Karang Taruna, BUMDes).
4. **Lapor Warga Bertiket & Asisten AI Desa Hybrid**
   - Kirim aduan/aspirasi dengan kode tiket `LPR-YYYY-XXXX` dan lihat tanggapan perangkat desa.
   - Tanya jawab layanan desa 24 jam + tombol **Hubungkan Admin Desa** & WhatsApp langsung.
5. **Auto-Update In-App & Pengaturan**
   - Deteksi otomatis versi baru saat aplikasi dibuka + Progress Bar Download (0–100%) + Pasang APK otomatis.
   - Menu Pengaturan & Cek Pembaruan + kontak Developer **Supriyanto — Abadi Jaya (085655620979)**.
   - Responsif penuh pada layar 320dp–360dp & skala font besar (1.3x) terverifikasi lewat `flutter test`.

---

## Unduh File `.apk` Resmi (GitHub Releases)

Setiap perubahan pada `mobile_flutter/` otomatis diuji (`flutter analyze` + `flutter test`), di-build oleh **GitHub Actions**, dan dipublikasikan ke **GitHub Releases**:

- **Direct APK Terbaru:** `https://github.com/abadijayacopier/sidkediren/releases/latest/download/SID-Kediren-SmartDesa.apk`
- **Halaman Releases:** `https://github.com/abadijayacopier/sidkediren/releases`
