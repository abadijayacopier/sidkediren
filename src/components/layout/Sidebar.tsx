'use client';

import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  RefreshCcw,
  FileText,
  Map,
  PieChart,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Store,
  HeartPulse,
  Sprout,
  FileSpreadsheet,
  Newspaper,
  MapPin,
  Wallet,
  Megaphone,
  Bot,
  Info,
  Home,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession, signOut } from 'next-auth/react';

export default function Sidebar({
  isCollapsed,
  setIsCollapsed,
  isMobileOpen,
  setIsMobileOpen,
}: {
  isCollapsed: boolean;
  setIsCollapsed: (v: boolean) => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (v: boolean) => void;
}) {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (!isMobileOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileOpen(false);
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isMobileOpen, setIsMobileOpen]);

  const effectiveCollapsed = isMobileOpen ? false : isCollapsed;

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

  const isSettingsActive =
    pathname === '/admin/settings' ||
    (pathname.startsWith('/admin/settings') &&
      !pathname.startsWith('/admin/settings/transparansi') &&
      !pathname.startsWith('/admin/settings/potensi') &&
      !pathname.startsWith('/admin/settings/sheets'));

  return (
    <motion.aside
      initial={false}
      animate={{ width: effectiveCollapsed ? 82 : 268 }}
      className={`bg-[#1B4332] text-[#F6F2EA] border-r border-[#275A44] flex flex-col shrink-0 fixed lg:relative inset-y-0 left-0 z-[55] lg:z-20 shadow-2xl lg:shadow-none transition-transform duration-300 ${
        isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
    >
      {/* Subtle bamboo-weave texture overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, #F6F2EA 0px, #F6F2EA 1px, transparent 1px, transparent 14px)',
        }}
      />

      {/* Collapse Toggle Button */}
      <button
        type="button"
        onClick={() => setIsCollapsed(!isCollapsed)}
        aria-label={isCollapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
        className="absolute -right-3 top-20 w-6 h-6 bg-[#FFFDF8] border border-[#E3DAC8] rounded-full flex items-center justify-center text-[#1B4332] hover:bg-[#FBF3E0] hover:border-[#C68B2C] shadow-sm z-50 transition-colors hidden lg:flex cursor-pointer"
      >
        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {/* Brand Identity */}
      <div className="relative z-10 px-5 pt-5 pb-4 border-b border-white/10 flex items-center justify-between gap-2">
        <Link href="/admin" onClick={() => setIsMobileOpen(false)} className="flex items-center gap-3 group min-w-0">
          <div className="w-10 h-10 bg-gradient-to-br from-[#C68B2C] to-[#A66E1B] rounded-xl flex items-center justify-center text-[#FFFDF8] shrink-0 shadow-lg shadow-black/20 ring-1 ring-white/20 group-hover:scale-105 transition-transform">
            <Sprout size={20} />
          </div>
          {!effectiveCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col min-w-0"
            >
              <span className="font-serif font-bold text-[#FFFDF8] text-lg tracking-tight leading-none truncate">
                SID Kediren
              </span>
              <span className="text-[10px] font-semibold text-[#D8E8DF]/75 tracking-[0.14em] uppercase mt-1 truncate">
                Lembeyan · Magetan
              </span>
            </motion.div>
          )}
        </Link>
        <button
          type="button"
          onClick={() => setIsMobileOpen(false)}
          aria-label="Tutup menu samping"
          className="lg:hidden w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-[#FFFDF8] flex items-center justify-center shrink-0 cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="relative z-10 flex-1 px-3.5 py-4 space-y-1 overflow-y-auto custom-scrollbar">
        <SidebarLink
          href="/admin"
          icon={<LayoutDashboard size={19} />}
          label="Beranda Desa"
          active={pathname === '/admin'}
          isCollapsed={effectiveCollapsed}
          onClick={() => setIsMobileOpen(false)}
        />

        {/* Kependudukan */}
        {hasAccess('penduduk') && (
          <div className="pt-4 space-y-1">
            <SectionLabel label="Kependudukan" isCollapsed={effectiveCollapsed} />
            <SidebarLink
              href="/admin/penduduk"
              icon={<Users size={19} />}
              label="Daftar Warga"
              active={pathname === '/admin/penduduk' || pathname.startsWith('/admin/penduduk/view') || pathname.startsWith('/admin/penduduk/tambah') || pathname.startsWith('/admin/penduduk/edit')}
              isCollapsed={effectiveCollapsed}
              onClick={() => setIsMobileOpen(false)}
            />
            <SidebarLink
              href="/admin/penduduk/mutasi"
              icon={<RefreshCcw size={19} />}
              label="Riwayat Mutasi"
              active={pathname.startsWith('/admin/penduduk/mutasi')}
              isCollapsed={effectiveCollapsed}
              onClick={() => setIsMobileOpen(false)}
            />
            <SidebarLink
              href="/admin/wilayah"
              icon={<MapPin size={19} />}
              label="Wilayah Dusun & RT"
              active={pathname.startsWith('/admin/wilayah')}
              isCollapsed={effectiveCollapsed}
              onClick={() => setIsMobileOpen(false)}
            />
            <SidebarLink
              href="/rt"
              icon={<Home size={19} />}
              label="Workspace RT / Kasun"
              active={pathname.startsWith('/rt')}
              isCollapsed={effectiveCollapsed}
              onClick={() => setIsMobileOpen(false)}
            />
          </div>
        )}

        {/* Layanan Desa */}
        {(hasAccess('surat') || hasAccess('transparansi') || hasAccess('gis') || hasAccess('keuangan') || hasAccess('lapor') || hasAccess('chat_ai')) && (
          <div className="pt-4 space-y-1">
            <SectionLabel label="Layanan & Keuangan" isCollapsed={effectiveCollapsed} />
            {hasAccess('surat') && (
              <SidebarCollapse
                icon={<FileText size={19} />}
                label="Manajemen Surat"
                active={pathname.startsWith('/admin/surat')}
                isCollapsed={effectiveCollapsed}
                onExpand={() => setIsCollapsed(false)}
                onSubItemClick={() => setIsMobileOpen(false)}
                subItems={[
                  { href: '/admin/surat', label: 'Ringkasan Surat' },
                  { href: '/admin/surat/antrean', label: 'Antrean Warga' },
                  { href: '/admin/surat/buat', label: 'Buat Surat' },
                  { href: '/admin/surat/riwayat', label: 'Arsip Surat Keluar' },
                  { href: '/admin/surat/masuk', label: 'Surat Masuk' },
                  { href: '/admin/surat/master', label: 'Master Template (14)' },
                ]}
              />
            )}

            <SidebarLink
              href="/admin/keuangan"
              icon={<Wallet size={19} />}
              label="Keuangan Kas (BKU)"
              active={pathname.startsWith('/admin/keuangan')}
              isCollapsed={effectiveCollapsed}
              onClick={() => setIsMobileOpen(false)}
            />

            {hasAccess('transparansi') && (
              <SidebarLink
                href="/admin/settings/transparansi"
                icon={<PieChart size={19} />}
                label="Transparansi APBDes"
                active={pathname.startsWith('/admin/settings/transparansi')}
                isCollapsed={effectiveCollapsed}
                onClick={() => setIsMobileOpen(false)}
              />
            )}

            <SidebarLink
              href="/admin/lapor"
              icon={<Megaphone size={19} />}
              label="Lapor Warga"
              active={pathname.startsWith('/admin/lapor')}
              isCollapsed={effectiveCollapsed}
              onClick={() => setIsMobileOpen(false)}
            />

            <SidebarLink
              href="/admin/chat-ai"
              icon={<Bot size={19} />}
              label="Chat AI & Inbox"
              active={pathname.startsWith('/admin/chat-ai')}
              isCollapsed={effectiveCollapsed}
              onClick={() => setIsMobileOpen(false)}
            />

            {hasAccess('gis') && (
              <SidebarLink
                href="/admin/gis"
                icon={<Map size={19} />}
                label="Pemetaan GIS"
                active={pathname.startsWith('/admin/gis')}
                isCollapsed={effectiveCollapsed}
                onClick={() => setIsMobileOpen(false)}
              />
            )}

            <SidebarLink
              href="/admin/berita"
              icon={<Newspaper size={19} />}
              label="Berita Desa"
              active={pathname.startsWith('/admin/berita')}
              isCollapsed={effectiveCollapsed}
              onClick={() => setIsMobileOpen(false)}
            />
          </div>
        )}

        {/* Sosial & Ekonomi */}
        {(hasAccess('potensi') || hasAccess('pkk') || hasAccess('posyandu')) && (
          <div className="pt-4 space-y-1">
            <SectionLabel label="Sosial & Ekonomi" isCollapsed={effectiveCollapsed} />
            {hasAccess('potensi') && (
              <SidebarLink
                href="/admin/settings/potensi"
                icon={<Store size={19} />}
                label="UMKM & Wisata"
                active={pathname.startsWith('/admin/settings/potensi')}
                isCollapsed={effectiveCollapsed}
                onClick={() => setIsMobileOpen(false)}
              />
            )}
            {hasAccess('pkk') && (
              <SidebarLink
                href="/admin/pkk"
                icon={<Users size={19} />}
                label="PKK & Dasawisma"
                active={pathname.startsWith('/admin/pkk')}
                isCollapsed={effectiveCollapsed}
                onClick={() => setIsMobileOpen(false)}
              />
            )}
            {hasAccess('posyandu') && (
              <SidebarLink
                href="/admin/posyandu"
                icon={<HeartPulse size={19} />}
                label="e-KMS & Posyandu"
                active={pathname.startsWith('/admin/posyandu')}
                isCollapsed={effectiveCollapsed}
                onClick={() => setIsMobileOpen(false)}
              />
            )}
          </div>
        )}
      </nav>

      {/* Bottom Fixed Actions */}
      <div className="relative z-10 p-3.5 border-t border-white/10 space-y-1 bg-[#143326]/90">
        {hasAccess('pengaturan') && (
          <>
            <SidebarLink
              href="/admin/settings/sheets"
              icon={<FileSpreadsheet size={19} />}
              label="Google Sheets Sync"
              active={pathname.startsWith('/admin/settings/sheets')}
              isCollapsed={effectiveCollapsed}
              onClick={() => setIsMobileOpen(false)}
            />
            <SidebarLink
              href="/admin/settings"
              icon={<Settings size={19} />}
              label="Pusat Pengaturan"
              active={isSettingsActive}
              isCollapsed={effectiveCollapsed}
              onClick={() => setIsMobileOpen(false)}
            />
          </>
        )}

        <SidebarLink
          href="/tentang"
          icon={<Info size={19} />}
          label="Tentang Aplikasi"
          active={pathname === '/tentang'}
          isCollapsed={effectiveCollapsed}
          onClick={() => setIsMobileOpen(false)}
        />

        <button
          type="button"
          onClick={() => signOut({ callbackUrl: '/login' })}
          className={`flex items-center gap-3 px-3 py-2.5 w-full text-[#E8D5C4] hover:text-white hover:bg-[#B8502A]/40 rounded-xl transition-all text-sm font-semibold group cursor-pointer ${
            effectiveCollapsed ? 'justify-center' : ''
          }`}
        >
          <LogOut size={19} className="shrink-0 group-hover:-translate-x-0.5 transition-transform" />
          {!effectiveCollapsed && <span>Keluar</span>}
        </button>
      </div>
    </motion.aside>
  );
}

function SectionLabel({ label, isCollapsed }: { label: string; isCollapsed: boolean }) {
  if (isCollapsed) {
    return <div className="h-px bg-white/10 my-3 mx-2" />;
  }
  return (
    <p className="px-3 pb-1 text-[10px] font-bold text-[#A8C9B8]/70 uppercase tracking-[0.14em] whitespace-nowrap">
      {label}
    </p>
  );
}

function SidebarCollapse({
  icon,
  label,
  active = false,
  isCollapsed = false,
  subItems,
  onSubItemClick,
  onExpand,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  isCollapsed?: boolean;
  subItems: { href: string; label: string }[];
  onSubItemClick?: () => void;
  onExpand?: () => void;
}) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(active);

  return (
    <div className="space-y-1">
      <button
        type="button"
        aria-expanded={isOpen && !isCollapsed}
        onClick={() => {
          if (isCollapsed) {
            onExpand?.();
            setIsOpen(true);
          } else {
            setIsOpen(!isOpen);
          }
        }}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all font-semibold text-sm w-full group relative cursor-pointer ${
          active
            ? 'bg-[#FFFDF8]/15 text-[#FFFDF8] ring-1 ring-[#C68B2C]/40'
            : 'text-[#DCE9E1]/85 hover:bg-white/10 hover:text-white'
        } ${isCollapsed ? 'justify-center' : ''}`}
      >
        <span className={`shrink-0 ${active ? 'text-[#E8B85C]' : 'text-[#A8C9B8]'}`}>{icon}</span>
        {!isCollapsed && (
          <>
            <span className="flex-1 text-left truncate">{label}</span>
            <motion.span animate={{ rotate: isOpen ? 180 : 0 }} className="text-[#A8C9B8]">
              <ChevronLeft size={14} className="-rotate-90" />
            </motion.span>
          </>
        )}

        {isCollapsed && (
          <div className="absolute left-full ml-4 px-3 py-2 bg-[#26201B] text-[#FFFDF8] text-[11px] font-bold rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 group-hover:ml-3 transition-all z-[100] whitespace-nowrap shadow-xl border border-white/10">
            {label}
          </div>
        )}
      </button>

      <AnimatePresence>
        {isOpen && !isCollapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden pl-9 pr-1 space-y-0.5"
          >
            {subItems.map((item) => {
              const subActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onSubItemClick}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                    subActive
                      ? 'text-[#FBF3E0] bg-[#C68B2C]/25 font-bold'
                      : 'text-[#C6DDD0]/80 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      subActive ? 'bg-[#E8B85C]' : 'bg-[#7DA590]'
                    }`}
                  />
                  {item.label}
                </Link>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SidebarLink({
  href,
  icon,
  label,
  active = false,
  isCollapsed = false,
  onClick,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  isCollapsed?: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all font-semibold text-sm relative group ${
        isCollapsed ? 'justify-center' : ''
      } ${
        active
          ? 'bg-[#FFFDF8] text-[#1B4332] shadow-md shadow-black/15 font-bold'
          : 'text-[#DCE9E1]/85 hover:bg-white/10 hover:text-white'
      }`}
    >
      {active && !isCollapsed && (
        <span className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-[#C68B2C]" />
      )}
      <span className={`shrink-0 ${active ? 'text-[#2D6A4F]' : 'text-[#A8C9B8] group-hover:text-[#E8B85C] transition-colors'}`}>
        {icon}
      </span>
      {!isCollapsed && <span className="truncate">{label}</span>}

      {isCollapsed && (
        <div className="absolute left-full ml-4 px-3 py-2 bg-[#26201B] text-[#FFFDF8] text-[11px] font-bold rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 group-hover:ml-3 transition-all z-[100] whitespace-nowrap shadow-xl border border-white/10">
          {label}
          <div className="absolute top-1/2 -left-1 -translate-y-1/2 border-4 border-transparent border-r-[#26201B]" />
        </div>
      )}
    </Link>
  );
}
