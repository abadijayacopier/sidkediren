'use client';

import React, { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import {
  Sprout,
  User,
  MapPin,
  ShieldCheck,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Info,
  KeyRound,
  CreditCard,
} from 'lucide-react';
import { loginAdmin, loginWarga } from '@/app/actions/auth';

type LoginTab = 'warga' | 'rt' | 'pengurus';

const TABS: {
  id: LoginTab;
  label: string;
  shortLabel: string;
  desc: string;
  badge: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'warga',
    label: 'Warga Desa',
    shortLabel: 'Warga',
    desc: 'Masuk dengan NIK (16 digit) & PIN 6 karakter untuk layanan surat mandiri & laporan.',
    badge: 'Portal Warga (/portal)',
    icon: <User size={16} />,
  },
  {
    id: 'rt',
    label: 'Ketua RT / Kasun',
    shortLabel: 'RT / Kasun',
    desc: 'Masuk dengan akun Ketua RT atau Kepala Dusun untuk mengelola warga & Kas RT wilayah.',
    badge: 'Workspace RT (/rt)',
    icon: <MapPin size={16} />,
  },
  {
    id: 'pengurus',
    label: 'Kaur / Kasi / Admin',
    shortLabel: 'Perangkat',
    desc: 'Masuk untuk Kepala Desa, Sekdes, Kaur Keuangan, Kasi Pelayanan, dan Admin SID.',
    badge: 'Panel Admin (/admin)',
    icon: <ShieldCheck size={16} />,
  },
];

export default function UnifiedLoginPage() {
  const [activeTab, setActiveTab] = useState<LoginTab>('pengurus');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [nik, setNik] = useState('');
  const [pin, setPin] = useState('');

  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (tabParam === 'warga' || tabParam === 'rt' || tabParam === 'pengurus') {
        setActiveTab(tabParam);
      }
    }
  }, []);

  const currentTabInfo = TABS.find((t) => t.id === activeTab)!;

  const handleStaffSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    const formData = new FormData();
    formData.append('username', username.trim());
    formData.append('password', password);

    startTransition(async () => {
      const res = await loginAdmin(null, formData);
      if (res?.error) {
        setError(res.error);
      }
    });
  };

  const handleWargaSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    const cleanNik = nik.replace(/\D/g, '');
    const cleanPin = pin.trim().toUpperCase();

    if (cleanNik.length !== 16) {
      setError('NIK harus terdiri dari 16 digit angka sesuai KTP.');
      return;
    }
    if (cleanPin.length < 4) {
      setError('Masukkan PIN akses warga yang valid.');
      return;
    }

    const formData = new FormData();
    formData.append('nik', cleanNik);
    formData.append('pin', cleanPin);

    startTransition(async () => {
      const res = await loginWarga(null, formData);
      if (res?.error) {
        setError(res.error);
      }
    });
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F6F2EA] text-[#26201B]">
      {/* Left Panel - Rural Hijau Sawah Branding */}
      <div className="hidden lg:flex lg:w-[52%] relative overflow-hidden bg-[#1B4332] text-[#FFFDF8]">
        {/* Woven Bamboo Pattern */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, #F6F2EA 0px, #F6F2EA 1px, transparent 1px, transparent 16px)',
          }}
        />
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#2D6A4F]/50 blur-3xl" />
        <div className="absolute -bottom-28 -left-20 w-96 h-96 rounded-full bg-[#C68B2C]/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between p-14 w-full">
          {/* Top Brand */}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#C68B2C] to-[#A66E1B] flex items-center justify-center text-[#FFFDF8] shadow-lg ring-1 ring-white/20 shrink-0">
              <Sprout size={24} />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E8B85C]">
                Pemerintah Desa Kediren
              </p>
              <h2 className="font-serif text-xl font-bold text-[#FFFDF8] leading-tight">
                Smart Desa Terpadu v3.2
              </h2>
            </div>
          </div>

          {/* Center Hero */}
          <div className="space-y-6 my-auto py-8">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-[#FBF3E0]">
              <span className="w-2 h-2 rounded-full bg-[#E8B85C]" />
              Satu Pintu Login · Warga, RT/Kasun &amp; Perangkat Desa
            </div>

            <h1 className="font-serif text-4xl xl:text-5xl font-bold leading-[1.12] tracking-tight">
              Pelayanan Desa Modern,{' '}
              <span className="text-[#E8B85C]">Transparan &amp; Dekat</span> dengan Warga
            </h1>

            <p className="text-sm xl:text-base text-[#D8E8DF]/85 max-w-lg leading-relaxed">
              Terintegrasi langsung dengan database cloud Neon untuk layanan 14 surat standar nasional,
              keuangan Kas RT/Desa/PKK/BUMDes, Lapor Warga, Asisten AI Desa, serta aplikasi Android Smart Desa.
            </p>

            {/* Role Route Cards */}
            <div className="grid grid-cols-3 gap-3 pt-2 max-w-xl">
              <div className="p-3.5 rounded-2xl bg-white/[0.08] border border-white/[0.12]">
                <p className="text-xs font-bold text-[#E8B85C]">Warga Desa</p>
                <p className="text-[11px] text-[#D8E8DF]/80 mt-1">Surat Mandiri, KK &amp; Lapor</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/[0.08] border border-white/[0.12]">
                <p className="text-xs font-bold text-[#E8B85C]">Ketua RT / Kasun</p>
                <p className="text-[11px] text-[#D8E8DF]/80 mt-1">Warga Wilayah &amp; Kas RT</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/[0.08] border border-white/[0.12]">
                <p className="text-xs font-bold text-[#E8B85C]">Kaur / Admin</p>
                <p className="text-[11px] text-[#D8E8DF]/80 mt-1">APBDes, Surat &amp; Sistem</p>
              </div>
            </div>
          </div>

          {/* Bottom Attribution */}
          <div className="pt-6 border-t border-white/[0.12] flex items-center justify-between text-xs text-[#C6DDD0]/80">
            <span>Kec. Lembeyan · Kab. Magetan · Jawa Timur</span>
            <Link
              href="/tentang"
              className="inline-flex items-center gap-1.5 font-bold text-[#E8B85C] hover:underline"
            >
              <Info size={13} />
              Dev. Supriyanto · Abadi Jaya
            </Link>
          </div>
        </div>
      </div>

      {/* Right Panel - Unified Multi-Role Login Form */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-10">
        <div className="w-full max-w-[460px] space-y-6">
          {/* Mobile Brand Header */}
          <div className="lg:hidden flex items-center gap-3.5 justify-center">
            <div className="w-12 h-12 rounded-2xl bg-[#1B4332] text-[#E8B85C] flex items-center justify-center shadow-md shrink-0">
              <Sprout size={24} />
            </div>
            <div>
              <h1 className="font-serif text-xl font-bold text-[#26201B]">SID Desa Kediren</h1>
              <p className="text-xs font-semibold text-[#6B6156]">Smart Desa Terpadu v3.2</p>
            </div>
          </div>

          {/* Card Container */}
          <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-xl shadow-[#1B4332]/5 p-5 sm:p-8 space-y-5 sm:space-y-6">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#26201B] tracking-tight">
                Masuk Sistem Desa
              </h2>
              <p className="text-xs sm:text-sm text-[#6B6156] mt-1">
                Pilih peran Anda — sistem otomatis mengarahkan ke halaman kerja masing-masing.
              </p>
            </div>

            {/* 3-Role Selector Tabs */}
            <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-[#F6F2EA] border border-[#E3DAC8]">
              {TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setError('');
                    }}
                    className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 min-h-[52px] rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#1B4332] text-[#FFFDF8] shadow-sm'
                        : 'text-[#6B6156] hover:text-[#1B4332] hover:bg-[#FFFDF8]/70'
                    }`}
                  >
                    <span className={active ? 'text-[#E8B85C]' : 'text-[#2D6A4F]'}>
                      {tab.icon}
                    </span>
                    <span className="truncate max-w-full">{tab.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Role Hint */}
            <div className="p-3.5 rounded-2xl bg-[#E6F0EA]/70 border border-[#1B4332]/15 flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
              <p className="text-xs text-[#26201B] leading-relaxed">{currentTabInfo.desc}</p>
              <span className="shrink-0 self-start px-2.5 py-1 rounded-lg bg-[#FFFDF8] border border-[#E3DAC8] text-[10px] font-bold text-[#1B4332]">
                {currentTabInfo.badge}
              </span>
            </div>

            {/* Error Alert */}
            {error && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[#FAEDE7] border border-[#B8502A]/30 text-[#B8502A] text-xs font-bold">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Form: Warga (NIK + PIN) */}
            {activeTab === 'warga' ? (
              <form onSubmit={handleWargaSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#6B6156] uppercase tracking-wider mb-1.5">
                    NIK (16 Digit KTP)
                  </label>
                  <div className="relative">
                    <CreditCard
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B7F72]"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={16}
                      value={nik}
                      onChange={(e) => setNik(e.target.value.replace(/\D/g, ''))}
                      placeholder="3520XXXXXXXXXXXX"
                      required
                      className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-sm font-mono font-bold text-[#26201B] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/30 focus:border-[#2D6A4F]"
                    />
                  </div>
                  <p className="text-[11px] text-[#8B7F72] mt-1">{nik.length}/16 digit</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#6B6156] uppercase tracking-wider mb-1.5">
                    PIN Akses Warga
                  </label>
                  <div className="relative">
                    <KeyRound
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B7F72]"
                    />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      maxLength={6}
                      value={pin}
                      onChange={(e) => setPin(e.target.value.toUpperCase())}
                      placeholder="Masukkan 6 karakter PIN"
                      required
                      className="w-full pl-11 pr-12 py-3 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-sm font-mono font-bold tracking-widest text-[#26201B] uppercase focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/30 focus:border-[#2D6A4F]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Sembunyikan PIN' : 'Tampilkan PIN'}
                      className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg flex items-center justify-center text-[#8B7F72] hover:text-[#26201B] cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                  <p className="text-[11px] text-[#8B7F72] mt-1">
                    Belum punya PIN? Hubungi operator Balai Desa Kediren.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isPending}
                  className="w-full py-3.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all disabled:opacity-60 cursor-pointer"
                >
                  {isPending ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <LogIn size={18} />
                  )}
                  <span>{isPending ? 'Memverifikasi...' : 'Masuk Portal Warga'}</span>
                </button>
              </form>
            ) : (
              /* Form: Ketua RT / Kepala Dusun / Kaur / Kasi / Admin */
              <form onSubmit={handleStaffSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#6B6156] uppercase tracking-wider mb-1.5">
                    Username {activeTab === 'rt' ? 'RT / Kasun' : 'Perangkat / Admin'}
                  </label>
                  <div className="relative">
                    <User
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B7F72]"
                    />
                    <input
                      id="admin-username"
                      name="username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder={
                        activeTab === 'rt' ? 'Contoh: rt01.kediren' : 'Masukkan username'
                      }
                      required
                      autoComplete="username"
                      className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-sm font-semibold text-[#26201B] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/30 focus:border-[#2D6A4F]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#6B6156] uppercase tracking-wider mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <KeyRound
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B7F72]"
                    />
                    <input
                      id="admin-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      autoComplete="current-password"
                      className="w-full pl-11 pr-12 py-3 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-sm font-semibold text-[#26201B] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/30 focus:border-[#2D6A4F]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                      className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg flex items-center justify-center text-[#8B7F72] hover:text-[#26201B] cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <button
                  id="admin-submit"
                  type="submit"
                  disabled={isPending}
                  className="w-full py-3.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all disabled:opacity-60 cursor-pointer"
                >
                  {isPending ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <LogIn size={18} />
                  )}
                  <span>
                    {isPending
                      ? 'Memverifikasi...'
                      : activeTab === 'rt'
                        ? 'Masuk Workspace RT / Kasun'
                        : 'Masuk Panel Administrasi'}
                  </span>
                </button>
              </form>
            )}

            {/* Quick Footer Links inside card */}
            <div className="pt-4 border-t border-[#ECE5D8] flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-[#6B6156] hover:text-[#1B4332] transition-colors"
              >
                <ArrowLeft size={14} />
                Beranda Publik
              </Link>
              <div className="flex items-center gap-3">
                <Link href="/lapor" className="text-[#B8502A] hover:underline">
                  Lapor Warga
                </Link>
                <Link href="/tentang" className="text-[#1B4332] hover:underline">
                  Tentang Aplikasi
                </Link>
              </div>
            </div>
          </div>

          <p className="text-center text-[11px] font-semibold text-[#8B7F72]">
            Desa Kediren · Kec. Lembeyan · Kab. Magetan · Dev. Supriyanto (Abadi Jaya · 085655620979)
          </p>
        </div>
      </div>
    </div>
  );
}
