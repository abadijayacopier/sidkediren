'use client';

import React, { useEffect, useState } from 'react';
import {
  Settings,
  Building,
  Building2,
  Database,
  Shield,
  Send,
  MessageCircle,
  Printer,
  Lock,
  RefreshCw,
  ChevronRight,
  TrendingUp,
  Newspaper,
  Palmtree,
  HeartPulse,
  Users,
  MapPin,
  FileSpreadsheet,
  Search,
  Activity,
  CheckCircle2,
  Loader2,
  Sprout,
  History,
  FileDown,
  Bot,
  Info,
} from 'lucide-react';
import Link from 'next/link';
import { getSystemHealth } from '@/app/actions/system-settings';

interface SettingItem {
  title: string;
  description: string;
  href: string;
  statusKey?: keyof HealthData['statuses'];
  defaultStatus: string;
  icon: React.ReactNode;
  tone: 'forest' | 'leaf' | 'harvest' | 'clay';
}

interface SettingGroup {
  id: string;
  heading: string;
  subheading: string;
  items: SettingItem[];
}

type HealthData = Awaited<ReturnType<typeof getSystemHealth>>;

const SETTING_GROUPS: SettingGroup[] = [
  {
    id: 'pemerintahan',
    heading: 'Identitas & Pemerintahan Desa',
    subheading: 'Profil resmi desa, struktur perangkat, batas wilayah dusun, dan hak akses operator.',
    items: [
      {
        title: 'Profil Desa & Struktur',
        description: 'Visi misi, sejarah, landing page, logo desa, dan susunan perangkat desa.',
        icon: <Building size={20} />,
        href: '/admin/settings/profil',
        statusKey: 'profil',
        defaultStatus: 'Aktif',
        tone: 'forest',
      },
      {
        title: 'Identitas Kop Surat',
        description: 'Atur alamat resmi, kode desa, kepala desa, dan NIP untuk header surat keluar.',
        icon: <Building2 size={20} />,
        href: '/admin/settings/desa',
        statusKey: 'profil',
        defaultStatus: 'Aktif',
        tone: 'leaf',
      },
      {
        title: 'Manajemen Wilayah',
        description: 'Kelola pembagian wilayah Dusun, RW, RT, dan data aparatur kewilayahan.',
        icon: <MapPin size={20} />,
        href: '/admin/wilayah',
        defaultStatus: 'Aktif',
        tone: 'leaf',
      },
      {
        title: 'Manajemen Pengguna & RBAC',
        description: 'Kelola akun admin, Kaur/Kasi, Kepala Dusun, Ketua RT, serta izin akses tiap modul.',
        icon: <Users size={20} />,
        href: '/admin/settings/users',
        defaultStatus: 'Aktif',
        tone: 'harvest',
      },
    ],
  },
  {
    id: 'layanan',
    heading: 'Konten Publik & Pemberdayaan',
    subheading: 'Pengelolaan informasi warga, transparansi anggaran, ekonomi lokal, dan kader desa.',
    items: [
      {
        title: 'Transparansi & APBDes',
        description: 'Kelola anggaran pendapatan, belanja desa, realisasi, serta ekspor/impor Excel.',
        icon: <TrendingUp size={20} />,
        href: '/admin/settings/transparansi',
        defaultStatus: 'Aktif',
        tone: 'forest',
      },
      {
        title: 'Berita & Pengumuman Desa',
        description: 'Tulis, terbitkan, dan arsipkan kabar kegiatan desa untuk portal publik.',
        icon: <Newspaper size={20} />,
        href: '/admin/berita',
        defaultStatus: 'Aktif',
        tone: 'leaf',
      },
      {
        title: 'Potensi, UMKM & Wisata',
        description: 'Katalog produk unggulan warga, destinasi wisata desa, dan titik lokasi.',
        icon: <Palmtree size={20} />,
        href: '/admin/settings/potensi',
        defaultStatus: 'Aktif',
        tone: 'harvest',
      },
      {
        title: 'Master Posyandu',
        description: 'Atur daftar posyandu aktif dan cakupan wilayah dusun untuk e-KMS balita.',
        icon: <HeartPulse size={20} />,
        href: '/admin/settings/posyandu',
        defaultStatus: 'Aktif',
        tone: 'clay',
      },
      {
        title: 'Master Kader TP PKK',
        description: 'Kelola daftar pengurus TP PKK, jabatan, wilayah tugas, dan kontak aktif.',
        icon: <Users size={20} />,
        href: '/admin/settings/pkk',
        defaultStatus: 'Aktif',
        tone: 'clay',
      },
    ],
  },
  {
    id: 'integrasi',
    heading: 'Integrasi Cloud, AI & Notifikasi',
    subheading: 'Hubungkan SID Kediren dengan Gemini AI, Google Sheets, Telegram, WhatsApp, dan domain desa.',
    items: [
      {
        title: 'Asisten AI & Gemini Key',
        description: 'Atur API Key Google Gemini Hybrid AI dan kelola inbox eskalasi percakapan warga.',
        icon: <Bot size={20} />,
        href: '/admin/chat-ai',
        defaultStatus: 'AI Hybrid',
        tone: 'harvest',
      },
      {
        title: 'Google Sheets Auto-Sync',
        description: 'Otomatis buat Spreadsheet & sinkronkan rekap e-KMS, LAMPID, Surat, APBDes & PKK.',
        icon: <FileSpreadsheet size={20} />,
        href: '/admin/settings/sheets',
        statusKey: 'sheets',
        defaultStatus: 'Siap',
        tone: 'forest',
      },
      {
        title: 'Bot Telegram Desa',
        description: 'Kirim notifikasi otomatis permohonan surat & mutasi ke grup perangkat desa.',
        icon: <Send size={20} />,
        href: '/admin/settings/telegram',
        statusKey: 'telegram',
        defaultStatus: 'Belum Diatur',
        tone: 'leaf',
      },
      {
        title: 'WhatsApp Gateway',
        description: 'Integrasikan API WhatsApp (Fonnte/Wablas/WAHA) untuk kabar layanan warga.',
        icon: <MessageCircle size={20} />,
        href: '/admin/settings/whatsapp',
        statusKey: 'whatsapp',
        defaultStatus: 'Belum Diatur',
        tone: 'leaf',
      },
      {
        title: 'Domain & Keamanan Edge',
        description: 'Pengaturan domain desa, proteksi SSL/HTTPS, dan mode pemeliharaan.',
        icon: <Shield size={20} />,
        href: '/admin/settings/cloudflare',
        statusKey: 'cloudflare',
        defaultStatus: 'Vercel Edge SSL',
        tone: 'harvest',
      },
    ],
  },
  {
    id: 'sistem',
    heading: 'Backup, Laporan & Audit Sistem',
    subheading: 'Pencadangan Neon, ekspor/impor PDF & Excel, log aktivitas, printer, dan keamanan.',
    items: [
      {
        title: 'Backup & Restore Neon',
        description: 'Unduh cadangan penuh database (.json) dan pulihkan kembali kapan saja.',
        icon: <Database size={20} />,
        href: '/admin/settings/backup',
        defaultStatus: 'Backup & Restore',
        tone: 'forest',
      },
      {
        title: 'Pusat Laporan PDF & Excel',
        description: 'Ekspor laporan resmi ber-kop surat (PDF), unduh Excel multi-sheet, & impor massal.',
        icon: <FileDown size={20} />,
        href: '/admin/settings/laporan',
        defaultStatus: 'PDF · Excel',
        tone: 'harvest',
      },
      {
        title: 'Log Aktivitas & Jejak Audit',
        description: 'Pantau riwayat aktivitas admin, ekspor data, backup/restore, dan perubahan sistem.',
        icon: <History size={20} />,
        href: '/admin/settings/log-aktivitas',
        defaultStatus: 'Realtime',
        tone: 'leaf',
      },
      {
        title: 'Preferensi Printer & Cetak',
        description: 'Atur ukuran kertas default (A4/F4), margin, kop surat, dan uji cetak dokumen.',
        icon: <Printer size={20} />,
        href: '/admin/settings/printer',
        statusKey: 'printer',
        defaultStatus: 'Default A4',
        tone: 'harvest',
      },
      {
        title: 'Keamanan 2FA Admin',
        description: 'Aktifkan autentikasi dua faktor untuk perlindungan tambahan panel admin.',
        icon: <Lock size={20} />,
        href: '/admin/settings/2fa',
        statusKey: 'twoFa',
        defaultStatus: 'Nonaktif',
        tone: 'clay',
      },
      {
        title: 'Versi & Pembaruan Sistem',
        description: 'Riwayat pembaruan SID Desa Kediren v3.0 Smart Desa dan informasi deploy Vercel + GitHub.',
        icon: <RefreshCw size={20} />,
        href: '/admin/settings/update',
        defaultStatus: 'v3.0.0',
        tone: 'leaf',
      },
      {
        title: 'Tentang Aplikasi & Android',
        description: 'Profil pengembang Supriyanto — Abadi Jaya (085655620979) & panduan APK Flutter.',
        icon: <Info size={20} />,
        href: '/tentang',
        defaultStatus: 'Abadi Jaya',
        tone: 'forest',
      },
    ],
  },
];

const TONE_MAP = {
  forest: 'bg-[#E6F0EA] text-[#1B4332] border-[#1B4332]/15',
  leaf: 'bg-[#E8F3EC] text-[#2D6A4F] border-[#2D6A4F]/15',
  harvest: 'bg-[#FBF3E0] text-[#9A6714] border-[#C68B2C]/20',
  clay: 'bg-[#FAEDE7] text-[#B8502A] border-[#B8502A]/20',
};

export default function SettingsPage() {
  const [search, setSearch] = useState('');
  const [health, setHealth] = useState<HealthData | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(true);

  const loadHealth = async () => {
    setCheckingHealth(true);
    try {
      const res = await getSystemHealth();
      setHealth(res);
    } finally {
      setCheckingHealth(false);
    }
  };

  useEffect(() => {
    loadHealth();
  }, []);

  const query = search.trim().toLowerCase();
  const filteredGroups = SETTING_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter(
      (item) =>
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        group.heading.toLowerCase().includes(query)
    ),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="space-y-8 pb-8">
      {/* Header Banner */}
      <section className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] p-6 sm:p-7 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#1B4332] text-[#FBF3E0] flex items-center justify-center shrink-0 shadow-sm">
            <Settings size={24} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#26201B] tracking-tight">
                Pusat Pengaturan
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#E6F0EA] text-[#1B4332] border border-[#1B4332]/15">
                {health?.namaDesa || 'Desa Kediren'}
              </span>
            </div>
            <p className="text-sm text-[#6B6156] mt-1">
              Kelola profil desa, integrasi Google Sheets &amp; notifikasi, hingga pencadangan database Neon.
            </p>
          </div>
        </div>

        {/* Live Search Box */}
        <div className="relative w-full lg:w-80">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B7F72]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari menu pengaturan..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-sm text-[#26201B] placeholder:text-[#8B7F72] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F]"
          />
        </div>
      </section>

      {/* Grouped Settings Cards */}
      {filteredGroups.length === 0 ? (
        <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] p-12 text-center space-y-2">
          <p className="font-bold text-[#26201B] text-sm">
            Pengaturan &ldquo;{search}&rdquo; tidak ditemukan
          </p>
          <button
            type="button"
            onClick={() => setSearch('')}
            className="text-xs font-bold text-[#1B4332] hover:underline cursor-pointer"
          >
            Tampilkan semua pengaturan
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {filteredGroups.map((group) => (
            <section key={group.id} className="space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1 px-1">
                <div>
                  <h2 className="font-serif text-lg font-bold text-[#26201B]">{group.heading}</h2>
                  <p className="text-xs text-[#6B6156]">{group.subheading}</p>
                </div>
                <span className="text-[11px] font-bold text-[#8B7F72]">
                  {group.items.length} menu
                </span>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {group.items.map((item) => {
                  const liveStatus =
                    item.statusKey && health?.statuses
                      ? health.statuses[item.statusKey]
                      : item.defaultStatus;

                  const isPendingStatus =
                    liveStatus.toLowerCase().includes('belum') ||
                    liveStatus.toLowerCase().includes('perlu') ||
                    liveStatus.toLowerCase().includes('nonaktif');

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="group bg-[#FFFDF8] p-5 rounded-2xl border border-[#E3DAC8] hover:border-[#2D6A4F] hover:shadow-md transition-all flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div
                            className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-105 ${TONE_MAP[item.tone]}`}
                          >
                            {item.icon}
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                              isPendingStatus
                                ? 'bg-[#FBF3E0] text-[#9A6714]'
                                : 'bg-[#E6F0EA] text-[#1B4332]'
                            }`}
                          >
                            {liveStatus}
                          </span>
                        </div>

                        <div>
                          <h3 className="font-bold text-[#26201B] text-base group-hover:text-[#1B4332] transition-colors">
                            {item.title}
                          </h3>
                          <p className="text-xs text-[#6B6156] mt-1 leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#F0E9DC] flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#8B7F72] group-hover:text-[#1B4332] transition-colors">
                          Kelola Pengaturan
                        </span>
                        <div className="w-7 h-7 rounded-lg bg-[#F6F2EA] text-[#6B6156] group-hover:bg-[#1B4332] group-hover:text-[#FFFDF8] flex items-center justify-center transition-colors">
                          <ChevronRight size={15} />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Live Infrastructure & Health Panel */}
      <section className="rounded-3xl bg-[#1B4332] text-[#FFFDF8] p-6 sm:p-8 border border-[#275A44] shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#C68B2C]/25 border border-[#E8B85C]/40 flex items-center justify-center text-[#E8B85C] shrink-0">
              <Sprout size={24} />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-serif text-lg sm:text-xl font-bold">
                  Infrastruktur Cloud Desa Kediren
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 text-[10px] font-bold text-[#FBF3E0]">
                  <CheckCircle2 size={12} className="text-[#E8B85C]" />
                  {health?.ok ? `Neon Aktif (${health.latencyMs} ms)` : 'Memeriksa...'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#D8E8DF]/85 max-w-2xl leading-relaxed">
                Berjalan di Vercel Serverless + Neon PostgreSQL ({health?.dbSize || '—'}) dengan{' '}
                {health?.usersCount ?? 0} akun petugas aktif dan {health?.pendudukCount ?? 0} data warga terdaftar.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={loadHealth}
              disabled={checkingHealth}
              className="px-4 py-2.5 rounded-xl bg-[#FFFDF8] hover:bg-[#FBF3E0] text-[#1B4332] font-bold text-xs flex items-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {checkingHealth ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Activity size={14} />
              )}
              Cek Status Neon
            </button>
            <Link
              href="/admin/settings/backup"
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-[#FFFDF8] font-bold text-xs flex items-center gap-2 transition-colors"
            >
              <Database size={14} />
              Backup Data
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
