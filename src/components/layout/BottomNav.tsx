'use client';

import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  FileText,
  PieChart,
  MoreHorizontal,
  X,
  Map,
  Settings,
  Store,
  HeartPulse,
  RefreshCcw,
  LogOut,
  FileSpreadsheet,
  MapPin,
  Wallet,
  Megaphone,
  Bot,
  Info,
  Home,
  Newspaper,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession, signOut } from 'next-auth/react';

interface NavItem {
  href: string;
  icon: React.ReactNode;
  label: string;
  modulId?: string;
  matchFn?: (pathname: string) => boolean;
}

export default function BottomNav() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const isSessionLoading = status === 'loading' || status === 'unauthenticated';
  const userRole = (session?.user as any)?.role;
  const userEmail = session?.user?.email;
  let aksesModul: string[] = [];
  try {
    const rawAkses = (session?.user as any)?.aksesModul;
    aksesModul = rawAkses ? JSON.parse(rawAkses) : [];
  } catch {}

  const hasAccess = (modulId: string) => {
    if (isSessionLoading) return true;
    if (userRole?.toLowerCase() === 'admin' || userEmail === 'admin') return true;
    return aksesModul.includes(modulId);
  };

  useEffect(() => {
    setIsSheetOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsSheetOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  const primaryItems: NavItem[] = [
    {
      href: '/admin',
      icon: <LayoutDashboard size={20} />,
      label: 'Beranda',
      matchFn: (p) => p === '/admin',
    },
    {
      href: '/admin/penduduk',
      icon: <Users size={20} />,
      label: 'Warga',
      modulId: 'penduduk',
      matchFn: (p) => p.startsWith('/admin/penduduk'),
    },
    {
      href: '/admin/surat',
      icon: <FileText size={20} />,
      label: 'Surat',
      modulId: 'surat',
      matchFn: (p) => p.startsWith('/admin/surat'),
    },
    {
      href: '/admin/keuangan',
      icon: <Wallet size={20} />,
      label: 'Kas',
      matchFn: (p) => p.startsWith('/admin/keuangan'),
    },
  ];

  const visiblePrimary = primaryItems.filter((item) => !item.modulId || hasAccess(item.modulId));

  const secondaryItems: NavItem[] = [
    {
      href: '/admin/lapor',
      icon: <Megaphone size={19} />,
      label: 'Lapor Warga',
      matchFn: (p) => p.startsWith('/admin/lapor'),
    },
    {
      href: '/admin/chat-ai',
      icon: <Bot size={19} />,
      label: 'Chat AI & Inbox Admin',
      matchFn: (p) => p.startsWith('/admin/chat-ai'),
    },
    {
      href: '/admin/berita',
      icon: <Newspaper size={19} />,
      label: 'Berita Desa',
      matchFn: (p) => p.startsWith('/admin/berita'),
    },
    {
      href: '/rt',
      icon: <Home size={19} />,
      label: 'Workspace RT / Kasun',
      matchFn: (p) => p.startsWith('/rt'),
    },
    {
      href: '/admin/settings/transparansi',
      icon: <PieChart size={19} />,
      label: 'Transparansi APBDes',
      modulId: 'transparansi',
      matchFn: (p) => p.startsWith('/admin/settings/transparansi'),
    },
    {
      href: '/admin/penduduk/mutasi',
      icon: <RefreshCcw size={19} />,
      label: 'Riwayat Mutasi',
      modulId: 'penduduk',
      matchFn: (p) => p === '/admin/penduduk/mutasi',
    },
    {
      href: '/admin/wilayah',
      icon: <MapPin size={19} />,
      label: 'Wilayah Dusun & RT',
      modulId: 'penduduk',
      matchFn: (p) => p.startsWith('/admin/wilayah'),
    },
    {
      href: '/admin/surat/antrean',
      icon: <FileText size={19} />,
      label: 'Antrean Surat Warga',
      modulId: 'surat',
      matchFn: (p) => p === '/admin/surat/antrean',
    },
    {
      href: '/admin/gis',
      icon: <Map size={19} />,
      label: 'Pemetaan GIS',
      modulId: 'gis',
      matchFn: (p) => p.startsWith('/admin/gis'),
    },
    {
      href: '/admin/settings/potensi',
      icon: <Store size={19} />,
      label: 'UMKM & Wisata',
      modulId: 'potensi',
      matchFn: (p) => p.startsWith('/admin/settings/potensi'),
    },
    {
      href: '/admin/pkk',
      icon: <Users size={19} />,
      label: 'PKK & Dasawisma',
      modulId: 'pkk',
      matchFn: (p) => p.startsWith('/admin/pkk'),
    },
    {
      href: '/admin/posyandu',
      icon: <HeartPulse size={19} />,
      label: 'e-KMS & Posyandu',
      modulId: 'posyandu',
      matchFn: (p) => p.startsWith('/admin/posyandu'),
    },
    {
      href: '/admin/settings/sheets',
      icon: <FileSpreadsheet size={19} />,
      label: 'Google Sheets Sync',
      modulId: 'pengaturan',
      matchFn: (p) => p.startsWith('/admin/settings/sheets'),
    },
    {
      href: '/admin/settings',
      icon: <Settings size={19} />,
      label: 'Pusat Pengaturan',
      modulId: 'pengaturan',
      matchFn: (p) => p === '/admin/settings',
    },
    {
      href: '/tentang',
      icon: <Info size={19} />,
      label: 'Tentang Aplikasi',
      matchFn: (p) => p === '/tentang',
    },
  ];

  const visibleSecondary = secondaryItems.filter((item) => !item.modulId || hasAccess(item.modulId));
  const isActive = (item: NavItem) => item.matchFn?.(pathname) ?? false;
  const isMoreActive = visibleSecondary.some((item) => isActive(item));

  return (
    <>
      {/* Mobile Bottom Navigation (z-40 so open Sidebar z-[55] paints cleanly above it) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 lg:hidden pointer-events-none">
        <div className="px-2.5 sm:px-3 pt-1 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="pointer-events-auto bg-[#1B4332]/95 backdrop-blur-xl border border-[#2D6A4F] rounded-2xl shadow-[0_-6px_28px_rgba(18,46,34,0.28)] flex items-center justify-around px-1 sm:px-1.5 py-1.5 relative overflow-hidden">
            {visiblePrimary.map((item) => {
              const active = isActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="relative flex flex-col items-center justify-center py-2 px-1 sm:px-3 flex-1 min-w-0 group"
                >
                  <div className="relative">
                    {active && (
                      <motion.div
                        layoutId="bottomNavIndicator"
                        className="absolute -inset-1.5 bg-[#FFFDF8] rounded-xl"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                    <span
                      className={`relative z-10 transition-colors duration-200 ${
                        active ? 'text-[#1B4332]' : 'text-[#C6DDD0]/80'
                      }`}
                    >
                      {item.icon}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-bold mt-1 transition-colors duration-200 truncate max-w-full ${
                      active ? 'text-[#E8B85C]' : 'text-[#C6DDD0]/75'
                    }`}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}

            {visibleSecondary.length > 0 && (
              <button
                type="button"
                aria-expanded={isSheetOpen}
                onClick={() => setIsSheetOpen(true)}
                className="relative flex flex-col items-center justify-center py-2 px-1 sm:px-3 flex-1 min-w-0 group cursor-pointer"
              >
                <div className="relative">
                  {isMoreActive && !isSheetOpen && (
                    <div className="absolute -inset-1.5 bg-[#FFFDF8] rounded-xl" />
                  )}
                  <span
                    className={`relative z-10 transition-colors duration-200 ${
                      isMoreActive ? 'text-[#1B4332]' : 'text-[#C6DDD0]/80'
                    }`}
                  >
                    <MoreHorizontal size={20} />
                  </span>
                </div>
                <span
                  className={`text-[10px] font-bold mt-1 transition-colors duration-200 ${
                    isMoreActive ? 'text-[#E8B85C]' : 'text-[#C6DDD0]/75'
                  }`}
                >
                  Lainnya
                </span>
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Bottom Sheet */}
      <AnimatePresence>
        {isSheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsSheetOpen(false)}
              className="fixed inset-0 bg-[#122E22]/50 backdrop-blur-sm z-[60] lg:hidden"
            />

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 35 }}
              className="fixed bottom-0 left-0 right-0 z-[61] lg:hidden"
            >
              <div className="bg-[#FFFDF8] rounded-t-3xl border-t border-[#E3DAC8] shadow-2xl max-h-[85dvh] flex flex-col">
                <div className="flex justify-center pt-3 pb-1 shrink-0">
                  <div className="w-10 h-1 rounded-full bg-[#D6CBB8]" />
                </div>

                <div className="flex items-center justify-between px-6 py-3 border-b border-[#ECE5D8] shrink-0">
                  <div>
                    <h3 className="font-serif text-base font-bold text-[#26201B]">Menu Lainnya</h3>
                    <p className="text-[11px] text-[#6B6156] font-medium mt-0.5">
                      Layanan &amp; Pengaturan Desa Kediren
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Tutup menu lainnya"
                    onClick={() => setIsSheetOpen(false)}
                    className="w-10 h-10 rounded-full bg-[#F6F2EA] flex items-center justify-center text-[#6B6156] hover:text-[#26201B] transition-colors cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-3 space-y-1">
                  {visibleSecondary.map((item) => {
                    const active = isActive(item);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-3.5 px-4 py-3 rounded-2xl transition-all ${
                          active
                            ? 'bg-[#E6F0EA] text-[#1B4332] font-bold'
                            : 'text-[#26201B] hover:bg-[#F6F2EA]'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-[#1B4332] text-[#FFFDF8]'
                              : 'bg-[#F6F2EA] text-[#2D6A4F] border border-[#E3DAC8]'
                          }`}
                        >
                          {item.icon}
                        </div>
                        <span className="font-semibold text-sm">{item.label}</span>
                      </Link>
                    );
                  })}

                  <div className="border-t border-[#ECE5D8] mt-2 pt-2">
                    <button
                      onClick={() => signOut({ callbackUrl: '/login' })}
                      className="flex items-center gap-3.5 px-4 py-3 rounded-2xl text-[#B8502A] hover:bg-[#FAEDE7] transition-all w-full cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#FAEDE7] flex items-center justify-center shrink-0 text-[#B8502A]">
                        <LogOut size={19} />
                      </div>
                      <span className="font-semibold text-sm">Keluar</span>
                    </button>
                  </div>
                  <div className="h-4 shrink-0" />
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
