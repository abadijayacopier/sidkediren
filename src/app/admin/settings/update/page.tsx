'use client';

import React, { useEffect, useState } from 'react';
import {
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
  Package,
  GitBranch,
  Database,
  Loader2,
  Smartphone,
  Save,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import Swal from 'sweetalert2';
import {
  getSystemHealth,
  getSystemSetting,
  saveSystemSetting,
} from '@/app/actions/system-settings';

const DEFAULT_ANDROID_RELEASE = {
  latestVersion: '4.0.0',
  buildNumber: 5,
  forceUpdate: false,
  releaseTitle: 'Smart Desa Kediren v4.0.0 — Full Native CRUD & Pengaturan Setara Web',
  apkUrl:
    'https://github.com/abadijayacopier/sidkediren/releases/latest/download/SID-Kediren-SmartDesa.apk',
  releaseDate: '2026-12-02',
  changelog: [
    'Semua layanan desa kini berjalan 100% NATIVE di Android dengan fitur CRUD lengkap (tanpa lempar ke browser web)',
    'Persuratan Lengkap: 14 Surat Nasional form dinamis, Antrean Setujui/Tolak, Buat Surat, Arsip Keluar, Surat Masuk/Disposisi & Master Template',
    'Kependudukan & Wilayah: CRUD Penduduk + Generate PIN Warga, Kartu Keluarga / Keluarga Saya, Mutasi LAMPID & Wilayah Dusun/RT',
    'Modul Lengkap: Lapor Tanggapi/CRUD, Berita CRUD, Buku Kas 6 Unit CRUD, APBDes & Program Kerja CRUD, Posyandu e-KMS, PKK & Dasawisma, Potensi/UMKM, Chat Admin & GIS',
    'Pusat Pengaturan Setara Web: Identitas & Kop Surat, Struktur Perangkat, Manajemen Pengguna & 12 Peran/11 Modul RBAC, Integrasi Cloud, Log Aktivitas, Rekap Laporan & Kontrol Update APK',
  ],
};

const CHANGELOG = [
  {
    version: 'v4.0.0',
    date: 'Pembaruan Terbaru (Full Native CRUD & Pengaturan Setara Web)',
    current: true,
    changes: [
      'Menghapus seluruh redirect web internal di APK Android — semua modul (Persuratan, Kependudukan, KK, Mutasi, Wilayah, Lapor, Berita, Buku Kas 6 Unit, APBDes, Posyandu e-KMS, PKK, Potensi/UMKM, Chat Admin & GIS) kini 100% Native CRUD',
      'Upgrade Pusat Pengaturan Android setara Web Admin: Identitas & Kop Surat, Struktur Perangkat, Manajemen Pengguna & RBAC 12 Peran/11 Modul, Integrasi AI/WA/Telegram/Sheets, Log Aktivitas, Rekap Laporan & Kontrol Update APK',
      'Perbaikan upload 5 foto Hero Slider Profil Desa (bodySizeLimit 15MB) & perbaikan kartu atas Pengaturan APK tidak terpotong AppBar',
      'Otomatis memicu Popup Auto-Update In-App di HP warga & pengurus (Build 4 → Build 5)',
    ],
  },
  {
    version: 'v3.2.1',
    date: 'Audit Responsif Web & Android',
    current: false,
    changes: [
      'Audit & perbaikan menyeluruh tata letak responsif Web Mobile (Sidebar, Header Popover, BottomNav, Chat AI, GIS, Portal Warga, Portal RT, Transparansi, Potensi, Berita, Lapor & Profil)',
      'Menghidupkan seluruh tombol mati di halaman publik/admin & menyempurnakan z-index modal serta aksesibilitas Escape/backdrop',
      'Perbaikan responsif penuh Aplikasi Android Flutter pada layar 320dp–360dp, skala font besar 1.3x, keyboard-aware bottom bar & IndexedStack state preservation',
      'Menghapus warna ungu (Zero-Purple) di Web & Material 3 Android serta memicu Auto-Update otomatis (Build 3 → Build 4)',
    ],
  },
  {
    version: 'v3.2.0',
    date: 'Rilis Gojek Modern UI',
    current: false,
    changes: [
      'Redesign total Aplikasi Android bergaya Super-App Gojek modern (Hijau Gojek segar #00880C + Putih Bersih)',
      'Header melengkung dengan Search Pill, Lonceng Notifikasi & Bar Ringkasan cepat ala GoPay',
      'Grid 8 ikon layanan bulat warna-warni, Carousel Banner Interaktif & Floating Pill Bottom Navigation',
      'Otomatis memicu Popup Auto-Update di HP yang masih memakai v3.1.0 (Build 2 → Build 3)',
    ],
  },
  {
    version: 'v3.1.0',
    date: 'Rilis Auto-Update & Icon HD',
    current: false,
    changes: [
      'Icon aplikasi modern HD Smart Desa Kediren (Android Adaptive Icon & Web PWA)',
      'Auto-Update In-App Android otomatis saat aplikasi dibuka (Popup Perbarui/Nanti + Progress Bar Download + Pasang APK)',
      'Lonceng Notifikasi real-time di Dashboard Android (Pembaruan, Surat, Lapor Warga & Berita)',
      'Menu Pengaturan & Cek Pembaruan di Android + Kontrol Rilis Android langsung dari Web Admin',
      'Perbaikan tampilan sidebar mobile & penggantian basemap GIS ke OpenStreetMap/Esri tanpa API Key',
    ],
  },
  {
    version: 'v3.0.0',
    date: 'Rilis Smart Desa Terpadu',
    current: false,
    changes: [
      'Fitur Lapor Warga bertiket (LPR-YYYY-XXXX) dengan lacak status publik & dashboard admin',
      'Layanan Surat Lengkap: 14 template surat standar nasional Kemendagri siap sinkron 1-klik',
      'Integrasi Multi-Role Login terpadu (Warga → /portal, Ketua RT/Kasun → /rt, Kaur/Kasi/Admin → /admin)',
      'Keuangan Kas Desa (BKU), Kas RT, TP PKK, Posyandu, Karang Taruna & BUMDes (Permendagri 20/2018) + Ekspor Excel & PDF',
      'Portal Berita Smart Desa, Halaman Tentang Aplikasi (Developer Supriyanto — Abadi Jaya 085655620979)',
      'Asisten Chat AI Desa Hybrid (Gemini API + Smart Desa Knowledge Engine) & Inbox Eskalasi Admin',
      'Aplikasi Android Flutter Smart Desa (/mobile_flutter) + Auto-Build APK via GitHub Actions',
    ],
  },
  {
    version: 'v2.2.0',
    date: 'Rilis Cloud Neon',
    current: false,
    changes: [
      'Migrasi penuh database dari MySQL ke Neon PostgreSQL (Serverless Cloud)',
      'Fitur baru Google Sheets Auto-Create & Sync (6 modul laporan desa otomatis)',
      'Migrasi PKK Dasawisma & Custom Layer GIS dari localStorage ke database Neon',
      'Refactor antarmuka Admin bertema modern pedesaan (Hijau Sawah & Krem Hangat)',
      'Perbaikan autentikasi sesi & akses Pusat Pengaturan pada Vercel Edge',
    ],
  },
  {
    version: 'v2.1.0',
    date: 'Mei 2026',
    current: false,
    changes: [
      'Mobile responsive layout dengan Bottom Navigation bar',
      'BPN Cadastral Plotter pada Pemetaan Wilayah GIS',
      'Modul e-KMS Posyandu terintegrasi data kependudukan',
    ],
  },
];

export default function UpdatePage() {
  const [health, setHealth] = useState<Awaited<ReturnType<typeof getSystemHealth>> | null>(null);
  const [checking, setChecking] = useState(true);

  // Android release manager state
  const [latestVersion, setLatestVersion] = useState(DEFAULT_ANDROID_RELEASE.latestVersion);
  const [buildNumber, setBuildNumber] = useState(String(DEFAULT_ANDROID_RELEASE.buildNumber));
  const [releaseTitle, setReleaseTitle] = useState(DEFAULT_ANDROID_RELEASE.releaseTitle);
  const [apkUrl, setApkUrl] = useState(DEFAULT_ANDROID_RELEASE.apkUrl);
  const [forceUpdate, setForceUpdate] = useState(DEFAULT_ANDROID_RELEASE.forceUpdate);
  const [changelogText, setChangelogText] = useState(
    DEFAULT_ANDROID_RELEASE.changelog.join('\n')
  );
  const [savingRelease, setSavingRelease] = useState(false);

  const loadAll = async () => {
    setChecking(true);
    try {
      const [h, rel] = await Promise.all([
        getSystemHealth(),
        getSystemSetting('android_release', DEFAULT_ANDROID_RELEASE),
      ]);
      setHealth(h);
      setLatestVersion(rel.latestVersion || DEFAULT_ANDROID_RELEASE.latestVersion);
      setBuildNumber(String(rel.buildNumber || DEFAULT_ANDROID_RELEASE.buildNumber));
      setReleaseTitle(rel.releaseTitle || DEFAULT_ANDROID_RELEASE.releaseTitle);
      setApkUrl(rel.apkUrl || DEFAULT_ANDROID_RELEASE.apkUrl);
      setForceUpdate(Boolean(rel.forceUpdate));
      if (Array.isArray(rel.changelog) && rel.changelog.length > 0) {
        setChangelogText(rel.changelog.join('\n'));
      }
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSaveAndroidRelease = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingRelease(true);
    try {
      const lines = changelogText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await saveSystemSetting('android_release', {
        latestVersion: latestVersion.trim() || '4.0.0',
        buildNumber: Number(buildNumber) || 5,
        forceUpdate,
        releaseTitle: releaseTitle.trim() || `Smart Desa Kediren v${latestVersion.trim()}`,
        apkUrl: apkUrl.trim() || DEFAULT_ANDROID_RELEASE.apkUrl,
        releaseDate: new Date().toISOString().slice(0, 10),
        changelog: lines.length > 0 ? lines : DEFAULT_ANDROID_RELEASE.changelog,
      });

      if (!res.success) {
        Swal.fire('Gagal', res.error || 'Tidak dapat menyimpan rilis Android.', 'error');
        return;
      }

      Swal.fire({
        icon: 'success',
        title: 'Konfigurasi Update Android Disimpan!',
        text: 'Aplikasi Android warga & pengurus akan otomatis mendeteksi pembaruan ini saat dibuka.',
        confirmButtonColor: '#1B4332',
      });
    } finally {
      setSavingRelease(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/settings"
          className="w-10 h-10 bg-[#FFFDF8] rounded-xl border border-[#E3DAC8] flex items-center justify-center text-[#6B6156] hover:text-[#1B4332] hover:border-[#2D6A4F] transition-colors shrink-0"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="min-w-0">
          <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#26201B] flex items-center gap-3">
            <span className="w-10 h-10 bg-[#E6F0EA] text-[#1B4332] rounded-xl flex items-center justify-center shrink-0">
              <RefreshCw size={20} />
            </span>
            <span className="truncate">Versi &amp; Pembaruan Sistem (Web &amp; Android)</span>
          </h1>
          <p className="text-[#6B6156] text-xs sm:text-sm mt-1">
            Kelola pembaruan otomatis aplikasi Android APK &amp; pantau versi SID Desa Kediren.
          </p>
        </div>
      </div>

      {/* Live Environment Banner */}
      <div className="bg-[#1B4332] text-[#FFFDF8] p-5 sm:p-6 rounded-3xl border border-[#275A44] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Package size={18} className="text-[#E8B85C] shrink-0" />
            <span className="font-serif font-bold text-base sm:text-lg">
              SID Desa Kediren v4.0.0 — Smart Desa
            </span>
          </div>
          <p className="text-xs text-[#D8E8DF]/85 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <GitBranch size={13} /> Branch: main (Auto-Deploy Vercel + GitHub Releases)
            </span>
            <span className="inline-flex items-center gap-1">
              <Database size={13} /> Neon PostgreSQL:{' '}
              {health?.ok ? `${health.dbSize} (${health.latencyMs} ms)` : 'Memeriksa...'}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={loadAll}
          disabled={checking}
          className="px-4 py-2.5 rounded-xl bg-[#FFFDF8] hover:bg-[#FBF3E0] text-[#1B4332] text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer shrink-0"
        >
          {checking ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
          Cek Status Sistem
        </button>
      </div>

      {/* Android In-App Auto-Update Release Manager */}
      <section className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#FBF3E0] text-[#9A6714] flex items-center justify-center shrink-0">
              <Smartphone size={22} />
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold text-[#26201B]">
                Kontrol Auto-Update Aplikasi Android (APK)
              </h2>
              <p className="text-xs text-[#6B6156] mt-0.5">
                Jika <strong>Build Number</strong> di sini lebih tinggi dari aplikasi yang terpasang
                di HP warga/pengurus, popup <strong>Pembaruan Tersedia</strong> + progress download
                otomatis muncul saat aplikasi dibuka.
              </p>
            </div>
          </div>
          <a
            href="https://github.com/abadijayacopier/sidkediren/releases"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E6F0EA] hover:bg-[#1B4332] text-[#1B4332] hover:text-white text-xs font-bold transition-colors shrink-0"
          >
            GitHub Releases <ExternalLink size={13} />
          </a>
        </div>

        <form onSubmit={handleSaveAndroidRelease} className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#6B6156] mb-1">
                Versi Terbaru (SemVer)
              </label>
              <input
                type="text"
                value={latestVersion}
                onChange={(e) => setLatestVersion(e.target.value)}
                required
                placeholder="3.1.0"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-mono font-bold text-[#26201B]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6B6156] mb-1">
                Build Number (Angka)
              </label>
              <input
                type="number"
                min={1}
                value={buildNumber}
                onChange={(e) => setBuildNumber(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-mono font-bold text-[#26201B]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6B6156] mb-1">Judul Rilis</label>
              <input
                type="text"
                value={releaseTitle}
                onChange={(e) => setReleaseTitle(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold text-[#26201B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6B6156] mb-1">
              URL Download Langsung File .APK (GitHub Releases Publik)
            </label>
            <input
              type="url"
              value={apkUrl}
              onChange={(e) => setApkUrl(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-mono text-[#26201B]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6B6156] mb-1">
              Catatan Pembaruan / Apa yang Baru (1 baris = 1 poin di popup Android)
            </label>
            <textarea
              rows={4}
              value={changelogText}
              onChange={(e) => setChangelogText(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-medium text-[#26201B] leading-relaxed"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#ECE5D8]">
            <label className="inline-flex items-center gap-2.5 text-xs font-bold text-[#26201B] cursor-pointer">
              <input
                type="checkbox"
                checked={forceUpdate}
                onChange={(e) => setForceUpdate(e.target.checked)}
                className="w-4 h-4 accent-[#1B4332]"
              />
              <span>Wajib Perbarui (sembunyikan tombol &ldquo;Nanti&rdquo; di HP)</span>
            </label>

            <button
              type="submit"
              disabled={savingRelease}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] text-xs font-bold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {savingRelease ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              <span>Simpan Konfigurasi Update Android</span>
            </button>
          </div>
        </form>
      </section>

      {/* Changelog List */}
      <div className="space-y-4">
        <h2 className="font-serif text-lg font-bold text-[#26201B] flex items-center gap-2">
          <Sparkles size={18} className="text-[#C68B2C]" />
          Riwayat Pembaruan Sistem
        </h2>
        {CHANGELOG.map((item) => (
          <div
            key={item.version}
            className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] p-5 sm:p-6 shadow-sm space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-serif font-bold text-base text-[#26201B]">
                  {item.version}
                </span>
                {item.current && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E6F0EA] text-[#1B4332] text-[10px] font-extrabold uppercase tracking-wider">
                    Versi Aktif
                  </span>
                )}
              </div>
              <span className="text-xs font-semibold text-[#8B7F72]">{item.date}</span>
            </div>

            <ul className="space-y-1.5">
              {item.changes.map((c, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs text-[#6B6156] leading-relaxed"
                >
                  <CheckCircle2 size={14} className="text-[#2D6A4F] shrink-0 mt-0.5" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
