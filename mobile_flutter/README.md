# Smart Desa Kediren — Aplikasi Android Flutter (v3.0)

Aplikasi Android resmi **SID Desa Kediren** (Kecamatan Lembeyan, Kabupaten Magetan) dengan tema pedesaan modern **Hijau Sawah & Krem Hangat**, terhubung langsung secara real-time ke server cloud **https://desa-kediren.vercel.app** dan database **Neon PostgreSQL**.

**Developer:** Supriyanto — **Abadi Jaya** (`085655620979`)

---

## Fitur Utama Android

1. **Login Dual-Peran Terpadu**
   - **Warga Desa**: Masuk menggunakan NIK (16 digit) & PIN 6 karakter.
   - **Pengurus / Ketua RT / Kepala Dusun / Kaur / Admin**: Masuk menggunakan Username & Password yang sama dengan Portal Web.
2. **Dashboard Warga**
   - Ajukan 14 jenis surat standar nasional langsung dari HP.
   - Pantau riwayat permohonan surat & baca Berita Smart Desa terbaru.
3. **Dashboard Pengurus / RT / Kaur**
   - Statistik kependudukan, KK, antrean surat, laporan warga & saldo kas real-time.
   - Catat pemasukan & pengeluaran **Buku Kas** (Desa, RT, PKK, Posyandu, Karang Taruna, BUMDes).
4. **Lapor Warga Bertiket**
   - Kirim aduan/aspirasi dengan kode tiket `LPR-YYYY-XXXX` dan lihat tanggapan perangkat desa.
5. **Asisten AI Desa Hybrid**
   - Tanya jawab layanan desa 24 jam + tombol **Hubungkan Admin Desa** & WhatsApp langsung.
6. **Tentang Aplikasi**
   - Profil aplikasi & tombol kontak cepat WhatsApp/Telepon Developer **Supriyanto — Abadi Jaya (085655620979)**.

---

## Cara Unduh File `.apk` Otomatis Tanpa Install Flutter di PC

Setiap kali kode di folder `mobile_flutter/` diperbarui di GitHub, workflow **GitHub Actions** otomatis mem-build file Android `.apk` siap pasang:

1. Buka repositori GitHub: `https://github.com/abadijayacopier/sidkediren`
2. Klik tab **Actions** → pilih workflow **Build Smart Desa Android APK**.
3. Klik run terbaru yang berstatus hijau (✓) — atau klik **Run workflow** untuk build manual kapan saja.
4. Scroll ke bagian **Artifacts** → unduh **`SID-Kediren-SmartDesa-v3-APK`**.
5. Ekstrak file ZIP tersebut, pindahkan **`SID-Kediren-SmartDesa-v3.apk`** ke HP Android, lalu install.
