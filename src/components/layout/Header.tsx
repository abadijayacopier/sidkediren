'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  UserCircle,
  Menu,
  LogOut,
  Settings,
  Bell,
  ExternalLink,
  CalendarDays,
  FileSpreadsheet,
} from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getPendingPermohonanSuratCount } from '@/app/actions/permohonan-surat';

function getPageTitle(pathname: string): { title: string; subtitle: string } {
  if (pathname === '/admin') return { title: 'Beranda Administrasi', subtitle: 'Ringkasan Harian Desa Kediren' };
  if (pathname.startsWith('/admin/penduduk/mutasi')) return { title: 'Riwayat Mutasi Warga', subtitle: 'Pencatatan Lahir, Mati, Pindah & Datang' };
  if (pathname.startsWith('/admin/penduduk')) return { title: 'Data Kependudukan', subtitle: 'Buku Induk Warga & Kartu Keluarga' };
  if (pathname.startsWith('/admin/wilayah')) return { title: 'Wilayah Administrasi', subtitle: 'Pembagian Dusun, RW, dan RT' };
  if (pathname.startsWith('/admin/surat')) return { title: 'Layanan Persuratan', subtitle: 'Arsip, Antrean & 14 Template Surat Nasional' };
  if (pathname.startsWith('/admin/keuangan')) return { title: 'Keuangan Kas Desa & Unit', subtitle: 'Buku Kas Umum Desa, RT, PKK, Posyandu & BUMDes' };
  if (pathname.startsWith('/admin/lapor')) return { title: 'Lapor Warga Terpadu', subtitle: 'Pengaduan, Aspirasi & Tindak Lanjut Tiket' };
  if (pathname.startsWith('/admin/chat-ai')) return { title: 'Asisten AI & Inbox Admin', subtitle: 'Layanan Chat AI Hybrid & Eskalasi Perangkat Desa' };
  if (pathname.startsWith('/admin/gis')) return { title: 'Pemetaan Wilayah (GIS)', subtitle: 'Peta Interaktif & Bidang Tanah Desa' };
  if (pathname.startsWith('/admin/posyandu')) return { title: 'e-KMS & Posyandu', subtitle: 'Pemantauan Tumbuh Kembang Balita' };
  if (pathname.startsWith('/admin/pkk')) return { title: 'TP PKK & Dasawisma', subtitle: 'Administrasi Pokja I–IV & Kelompok Dasawisma' };
  if (pathname.startsWith('/admin/berita')) return { title: 'Berita & Kabar Desa', subtitle: 'Publikasi Informasi Warga Kediren' };
  if (pathname.startsWith('/admin/settings/transparansi')) return { title: 'Transparansi APBDes', subtitle: 'Anggaran, Realisasi & Program Kerja' };
  if (pathname.startsWith('/admin/settings/potensi')) return { title: 'Potensi, UMKM & Wisata', subtitle: 'Katalog Ekonomi & Pesona Desa' };
  if (pathname.startsWith('/admin/settings/sheets')) return { title: 'Google Sheets Auto-Sync', subtitle: 'Sinkronisasi Laporan Otomatis ke Drive' };
  if (pathname.startsWith('/admin/settings/laporan')) return { title: 'Pusat Laporan PDF & Excel', subtitle: 'Ekspor Laporan Resmi & Impor Massal' };
  if (pathname.startsWith('/admin/settings/log-aktivitas')) return { title: 'Log Aktivitas & Audit', subtitle: 'Rekam Jejak Operasional SID Kediren' };
  if (pathname.startsWith('/admin/settings')) return { title: 'Pusat Pengaturan Desa', subtitle: 'Identitas, Integrasi, Keamanan & Backup' };
  return { title: 'Panel Administrasi', subtitle: 'Sistem Informasi Desa Kediren' };
}

export default function Header({
  isMobileOpen,
  setIsMobileOpen,
}: {
  isMobileOpen: boolean;
  setIsMobileOpen: (v: boolean) => void;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [todayLabel, setTodayLabel] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const [notifData, setNotifData] = useState<{ count: number; data: any[] }>({ count: 0, data: [] });

  const userEmail = session?.user?.email;
  const userName = session?.user?.name || 'Admin Utama';
  const userRole = (session?.user as any)?.role || (userEmail === 'admin' ? 'Admin' : 'Perangkat Desa');
  const pageInfo = getPageTitle(pathname);

  useEffect(() => {
    setTodayLabel(
      new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date())
    );
  }, []);

  const fetchNotifs = async () => {
    if (userRole === 'Warga') return;
    try {
      const res = await getPendingPermohonanSuratCount();
      setNotifData(res);
    } catch (e) {
      console.error('Failed to fetch notifs', e);
    }
  };

  useEffect(() => {
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 30000);
    return () => clearInterval(interval);
  }, [userRole]);

  useEffect(() => {
    setIsDropdownOpen(false);
    setIsNotifOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsDropdownOpen(false);
        setIsNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header className="h-[68px] bg-[#FFFDF8]/95 backdrop-blur-md border-b border-[#E3DAC8] flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 z-30 relative">
      {/* Left: Page Title & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          className="flex lg:hidden w-10 h-10 rounded-xl border border-[#E3DAC8] bg-[#F6F2EA] text-[#1B4332] items-center justify-center hover:bg-[#E6F0EA] transition-colors cursor-pointer shrink-0"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          aria-label="Toggle Menu"
          aria-expanded={isMobileOpen}
        >
          <Menu size={18} />
        </button>
        <div className="min-w-0">
          <h1 className="font-serif font-bold text-[#26201B] text-base sm:text-lg leading-tight truncate">
            {pageInfo.title}
          </h1>
          <p className="text-[11px] text-[#6B6156] font-medium truncate">
            {pageInfo.subtitle}
          </p>
        </div>
      </div>

      {/* Right: Date Pill + Public Portal + Notifications + Profile */}
      <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
        {todayLabel && (
          <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-[11px] font-semibold text-[#6B6156]">
            <CalendarDays size={14} className="text-[#C68B2C]" />
            <span>{todayLabel}</span>
          </div>
        )}

        <Link
          href="/"
          target="_blank"
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E6F0EA] hover:bg-[#1B4332] text-[#1B4332] hover:text-white border border-[#1B4332]/15 text-xs font-bold transition-colors"
        >
          <span>Lihat Web Desa</span>
          <ExternalLink size={13} />
        </Link>

        {/* Notifications */}
        {userRole !== 'Warga' && (
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setIsNotifOpen(!isNotifOpen);
                if (!isNotifOpen) fetchNotifs();
              }}
              aria-label="Notifikasi permohonan surat"
              aria-expanded={isNotifOpen}
              className="w-10 h-10 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-[#26201B] flex items-center justify-center hover:bg-[#E6F0EA] hover:text-[#1B4332] transition-colors cursor-pointer relative"
            >
              <Bell size={18} />
              {notifData.count > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-[#B8502A] text-white text-[10px] font-extrabold rounded-full flex items-center justify-center border-2 border-[#FFFDF8]">
                  {notifData.count > 9 ? '9+' : notifData.count}
                </span>
              )}
            </button>

            {isNotifOpen && (
              <div className="fixed left-3 right-3 top-[74px] w-auto sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2.5 sm:w-80 bg-[#FFFDF8] rounded-2xl shadow-xl border border-[#E3DAC8] py-2 z-50">
                <div className="px-4 py-3 border-b border-[#E3DAC8] flex justify-between items-center">
                  <h3 className="font-bold text-[#26201B] text-sm">Antrean Surat Warga</h3>
                  {notifData.count > 0 && (
                    <span className="text-[10px] font-bold text-[#B8502A] bg-[#FAEDE7] px-2.5 py-0.5 rounded-full">
                      {notifData.count} Menunggu
                    </span>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto custom-scrollbar">
                  {notifData.data.length === 0 ? (
                    <div className="p-6 text-center text-[#6B6156] text-xs">
                      Semua permohonan surat warga sudah tertangani.
                    </div>
                  ) : (
                    notifData.data.map((notif) => (
                      <Link
                        key={notif.id}
                        href="/admin/surat/antrean"
                        onClick={() => setIsNotifOpen(false)}
                        className="block px-4 py-3 hover:bg-[#F6F2EA] border-b border-[#ECE5D8] last:border-0 transition-colors"
                      >
                        <p className="text-xs font-bold text-[#26201B]">{notif.penduduk.namaLengkap}</p>
                        <p className="text-[11px] text-[#6B6156] mt-0.5">
                          Mengajukan <strong className="text-[#1B4332]">{notif.masterSurat.namaSurat}</strong>
                        </p>
                        <p className="text-[10px] text-[#8B7F72] mt-1">
                          {new Date(notif.tanggalAjuan).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </Link>
                    ))
                  )}
                </div>

                {notifData.count > 0 && (
                  <div className="px-4 py-2.5 border-t border-[#E3DAC8]">
                    <Link
                      href="/admin/surat/antrean"
                      onClick={() => setIsNotifOpen(false)}
                      className="text-xs font-bold text-[#1B4332] hover:text-[#2D6A4F] text-center block w-full"
                    >
                      Buka Semua Antrean →
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Profile Dropdown */}
        <div className="flex items-center gap-3 relative" ref={dropdownRef}>
          <div className="text-right hidden sm:block">
            <p className="text-xs font-extrabold text-[#26201B] leading-tight">{userName}</p>
            <p className="text-[11px] text-[#2D6A4F] font-semibold leading-tight mt-0.5">{userRole}</p>
          </div>

          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            aria-label="Menu akun"
            aria-expanded={isDropdownOpen}
            className="w-10 h-10 rounded-xl bg-[#1B4332] text-[#FBF3E0] flex items-center justify-center shadow-sm hover:bg-[#2D6A4F] transition-colors cursor-pointer outline-none focus:ring-2 focus:ring-[#C68B2C]/50"
          >
            <UserCircle size={22} />
          </button>

          {isDropdownOpen && (
            <div className="absolute top-full right-0 mt-2.5 w-60 max-w-[calc(100vw-1.5rem)] bg-[#FFFDF8] rounded-2xl shadow-xl border border-[#E3DAC8] py-2 z-50">
              <div className="px-4 py-3 border-b border-[#ECE5D8]">
                <p className="text-sm font-bold text-[#26201B] truncate">{userName}</p>
                <p className="text-xs text-[#2D6A4F] font-semibold">{userRole}</p>
              </div>

              <div className="p-2 flex flex-col gap-1">
                <Link
                  href="/admin/settings"
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 text-xs font-bold text-[#26201B] hover:text-[#1B4332] hover:bg-[#E6F0EA] rounded-xl transition-colors"
                >
                  <Settings size={16} className="text-[#2D6A4F]" />
                  Pusat Pengaturan
                </Link>
                <Link
                  href="/admin/settings/sheets"
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 text-xs font-bold text-[#26201B] hover:text-[#1B4332] hover:bg-[#E6F0EA] rounded-xl transition-colors"
                >
                  <FileSpreadsheet size={16} className="text-[#C68B2C]" />
                  Google Sheets Auto-Sync
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: '/login' })}
                  className="flex items-center gap-3 px-3 py-2.5 w-full text-left text-xs font-bold text-[#B8502A] hover:bg-[#FAEDE7] rounded-xl transition-colors cursor-pointer"
                >
                  <LogOut size={16} />
                  Keluar Aplikasi
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
