'use client';

import React, { useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import BottomNav from '@/components/layout/BottomNav';
import { motion, AnimatePresence } from 'framer-motion';
import { Sprout } from 'lucide-react';

function AdminFooter() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="mt-10 pt-5 pb-2 border-t border-desa-border flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-desa-muted font-medium">
      <p className="flex items-center gap-2">
        <Sprout size={14} className="text-desa-leaf shrink-0" />
        <span>
          © {currentYear} <strong className="text-desa-ink font-bold">Pemerintah Desa Kediren</strong> — Sistem Informasi Desa Digital.
        </span>
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2 text-[10px]">
        <a
          href="https://wa.me/6285655620979"
          target="_blank"
          rel="noopener noreferrer"
          className="text-desa-muted hover:text-desa-forest bg-desa-surface hover:bg-desa-sage px-3 py-1.5 rounded-lg border border-desa-border transition-colors flex items-center gap-1.5 font-semibold"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-desa-leaf animate-pulse" />
          Dev. Supriyanto (085655620979)
        </a>
        <span className="text-desa-forest bg-desa-sage px-3 py-1.5 rounded-lg border border-desa-leaf/20 font-extrabold uppercase tracking-wider">
          SID Kediren v3.2
        </span>
      </div>
    </footer>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="flex h-[100dvh] rural-canvas admin-rural-theme overflow-hidden font-sans text-desa-ink">
      <Sidebar
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      {/* Backdrop overlay for mobile drawer (above z-40 BottomNav, below z-[55] Sidebar) */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileOpen(false)}
            className="fixed inset-0 bg-[#122E22]/55 backdrop-blur-sm z-50 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Header isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen} />

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 lg:p-8 relative flex flex-col pb-24 lg:pb-6">
          <div className="flex-1 max-w-[1440px] w-full mx-auto">
            {children}
          </div>
          <div className="max-w-[1440px] w-full mx-auto">
            <AdminFooter />
          </div>
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
