'use client';

import React, { useState, useEffect } from 'react';
import { Globe, Menu, X, ChevronDown, Search, LogIn } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar({ profil }: { profil: any }) {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('scroll', handleScroll);
    document.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const navLinks = [
    { name: 'Beranda', href: '/' },
    { name: 'Profil', href: '/profil' },
    { name: 'Layanan', href: '/layanan' },
    { name: 'Lapor', href: '/lapor' },
    { name: 'Berita', href: '/berita' },
    { name: 'Potensi', href: '/potensi' },
    { name: 'Transparansi', href: '/transparansi' },
    { name: 'Tentang', href: '/tentang' },
  ];

  return (
    <header className={`fixed top-0 w-full z-[100] transition-all duration-300 ${
      isScrolled 
        ? 'bg-white shadow-md py-0' 
        : 'bg-white py-0'
    }`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-[68px] flex justify-between items-center gap-2">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group min-w-0">
          {profil?.logoDesa ? (
            <img src={profil.logoDesa} alt="Logo Desa" className="w-9 h-9 sm:w-10 sm:h-10 object-contain shrink-0" />
          ) : (
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#1B4332] flex items-center justify-center rounded-full shrink-0">
              <Globe className="text-white w-5 h-5" />
            </div>
          )}
          <div className="flex flex-col leading-tight min-w-0">
            <span className="font-bold text-[#26201B] text-sm sm:text-base truncate">
              Desa {profil?.namaDesa || 'Kediren'}
            </span>
            <span className="text-[10px] sm:text-[11px] text-[#6B6156] leading-none truncate">
              Kecamatan {profil?.kecamatan || 'Lembeyan'} Kabupaten {profil?.kabupaten || 'Magetan'}
            </span>
          </div>
        </Link>
        
        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-0.5 shrink-0">
          {navLinks.map((link) => {
            const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
            return (
              <Link 
                key={link.name} 
                href={link.href} 
                className={`px-2.5 py-2 text-[13px] font-medium transition-colors ${
                  isActive 
                    ? 'text-[#1B4332] font-bold' 
                    : 'text-gray-600 hover:text-[#1B4332]'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
          <Link 
            href="/login" 
            className="ml-2 px-4 py-1.5 bg-[#1B4332] text-white rounded-lg text-[12px] font-bold hover:bg-[#2D6A4F] transition-colors flex items-center gap-1.5"
          >
            <LogIn size={13} /> Masuk
          </Link>
        </nav>

        {/* Mobile Toggle */}
        <button 
          type="button"
          aria-label={isMobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          aria-expanded={isMobileMenuOpen}
          className="lg:hidden w-10 h-10 rounded-xl flex items-center justify-center text-[#26201B] hover:bg-[#F6F2EA] transition-colors shrink-0 cursor-pointer"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 top-16 bg-black/30 lg:hidden -z-10"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="lg:hidden bg-white border-t border-gray-100 shadow-lg max-h-[calc(100dvh-4rem)] overflow-y-auto">
            <div className="flex flex-col py-2">
              {navLinks.map((link) => {
                const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
                return (
                  <Link 
                    key={link.name}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`px-6 py-3 text-sm transition-colors ${
                      isActive 
                        ? 'text-[#1B4332] font-bold bg-[#E6F0EA] border-l-[3px] border-[#1B4332]' 
                        : 'text-gray-600 hover:bg-gray-50 border-l-[3px] border-transparent'
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
              <Link 
                href="/login" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="mx-4 mt-2 mb-3 py-2.5 bg-[#1B4332] text-white rounded-lg text-sm font-bold text-center hover:bg-[#2D6A4F] transition-colors flex items-center justify-center gap-1.5"
              >
                <LogIn size={14} /> Masuk (Warga / RT / Perangkat)
              </Link>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
