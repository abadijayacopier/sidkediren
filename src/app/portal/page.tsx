import React from 'react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import {
  FileText,
  Users,
  History,
  KeyRound,
  Megaphone,
  Newspaper,
  Sprout,
  Info,
  PhoneCall,
} from 'lucide-react';
import Link from 'next/link';
import { getWargaProfile, getWargaSuratHistory } from '@/app/actions/warga';
import StatusPermohonanList from '@/components/portal/StatusPermohonanList';
import WargaLogoutButton from '@/components/portal/WargaLogoutButton';

export default async function WargaPortalDashboard() {
  const session = await auth();
  if (!session?.user || (session.user as any).loginType !== 'warga') {
    redirect('/login?tab=warga');
  }

  const profile = await getWargaProfile();
  const { riwayat, permohonan } = await getWargaSuratHistory();

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#F6F2EA] flex items-center justify-center p-6">
        <div className="bg-[#FFFDF8] border border-[#E3DAC8] rounded-3xl p-8 max-w-md text-center space-y-3">
          <h2 className="font-serif text-xl font-bold text-[#26201B]">Data Warga Tidak Ditemukan</h2>
          <p className="text-sm text-[#6B6156]">Silakan hubungi operator Balai Desa Kediren.</p>
          <WargaLogoutButton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F2EA] text-[#26201B]">
      {/* Navbar */}
      <header className="bg-[#FFFDF8]/95 backdrop-blur-md border-b border-[#E3DAC8] sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/portal" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#1B4332] text-[#E8B85C] flex items-center justify-center shadow-sm">
              <Sprout size={19} />
            </div>
            <div>
              <span className="font-serif font-bold text-[#26201B] text-base leading-none block">
                Portal Warga Kediren
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#2D6A4F]">
                Layanan Mandiri Smart Desa
              </span>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden sm:inline-flex px-3 py-1.5 rounded-xl bg-[#E6F0EA] text-[#1B4332] text-xs font-bold hover:bg-[#1B4332] hover:text-white transition-colors"
            >
              Web Desa
            </Link>
            <WargaLogoutButton />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-7 pb-24 space-y-6">
        {/* Welcome Banner - Hijau Sawah */}
        <section className="bg-[#1B4332] rounded-3xl p-5 sm:p-8 text-[#FFFDF8] shadow-lg relative overflow-hidden border border-[#275A44]">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(45deg, #F6F2EA 0px, #F6F2EA 1px, transparent 1px, transparent 16px)',
            }}
          />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2 min-w-0">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-[#E8B85C]">
                Warga Terverifikasi · Smart Desa Kediren
              </span>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold break-words">
                Sugeng Rawuh, {profile.namaLengkap}
              </h1>
              <p className="text-xs sm:text-sm text-[#D8E8DF]/90 font-medium break-words">
                NIK: <span className="font-mono font-bold text-[#FBF3E0]">{profile.nik}</span> · No.
                KK: <span className="font-mono font-bold text-[#FBF3E0]">{profile.noKk}</span>
              </p>
            </div>
            <div className="grid grid-cols-2 sm:flex gap-3 shrink-0">
              <div className="px-4 py-3 rounded-2xl bg-white/10 border border-white/15 text-center">
                <p className="text-2xl font-extrabold text-[#E8B85C]">{permohonan.length}</p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#D8E8DF]">
                  Pengajuan
                </p>
              </div>
              <div className="px-4 py-3 rounded-2xl bg-white/10 border border-white/15 text-center">
                <p className="text-2xl font-extrabold text-[#FFFDF8]">{riwayat.length}</p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#D8E8DF]">
                  Surat Terbit
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Main Actions */}
          <div className="md:col-span-2 space-y-6">
            <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
              <Link
                href="/portal/surat/buat"
                className="bg-[#FFFDF8] p-4 sm:p-6 rounded-3xl border border-[#E3DAC8] shadow-sm hover:shadow-md hover:border-[#1B4332] transition-all group flex flex-col items-center justify-center text-center gap-3"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#E6F0EA] text-[#1B4332] group-hover:bg-[#1B4332] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                  <FileText size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-[#26201B] text-sm sm:text-base">
                    Buat Surat Online
                  </h3>
                  <p className="text-[11px] text-[#6B6156] mt-0.5">
                    14 jenis surat standar desa
                  </p>
                </div>
              </Link>

              <Link
                href="/portal/keluarga"
                className="bg-[#FFFDF8] p-4 sm:p-6 rounded-3xl border border-[#E3DAC8] shadow-sm hover:shadow-md hover:border-[#2D6A4F] transition-all group flex flex-col items-center justify-center text-center gap-3"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#E8F3EC] text-[#2D6A4F] group-hover:bg-[#2D6A4F] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                  <Users size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-[#26201B] text-sm sm:text-base">Keluarga Saya</h3>
                  <p className="text-[11px] text-[#6B6156] mt-0.5">Lihat data Kartu Keluarga</p>
                </div>
              </Link>

              <Link
                href="/lapor"
                className="bg-[#FFFDF8] p-4 sm:p-6 rounded-3xl border border-[#E3DAC8] shadow-sm hover:shadow-md hover:border-[#B8502A] transition-all group flex flex-col items-center justify-center text-center gap-3"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#FAEDE7] text-[#B8502A] group-hover:bg-[#B8502A] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                  <Megaphone size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-[#26201B] text-sm sm:text-base">Lapor Warga</h3>
                  <p className="text-[11px] text-[#6B6156] mt-0.5">Aduan &amp; aspirasi bertiket</p>
                </div>
              </Link>

              <Link
                href="/berita"
                className="bg-[#FFFDF8] p-4 sm:p-6 rounded-3xl border border-[#E3DAC8] shadow-sm hover:shadow-md hover:border-[#C68B2C] transition-all group flex flex-col items-center justify-center text-center gap-3"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#FBF3E0] text-[#9A6714] group-hover:bg-[#C68B2C] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                  <Newspaper size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-[#26201B] text-sm sm:text-base">Berita Desa</h3>
                  <p className="text-[11px] text-[#6B6156] mt-0.5">Kabar &amp; pengumuman terbaru</p>
                </div>
              </Link>
            </div>

            {/* Riwayat Pengajuan Aktif */}
            <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-sm overflow-hidden">
              <div className="px-5 sm:px-6 py-4 border-b border-[#ECE5D8] flex items-center gap-2 bg-[#FAF6EE]">
                <History size={18} className="text-[#C68B2C]" />
                <h3 className="font-serif font-bold text-[#26201B]">Status Permohonan Surat</h3>
              </div>
              <StatusPermohonanList permohonan={permohonan} />
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-sm p-6 space-y-3">
              <h3 className="font-bold text-[#26201B] text-sm flex items-center gap-2">
                <KeyRound size={16} className="text-[#C68B2C]" />
                Pengaturan Keamanan
              </h3>
              <p className="text-xs text-[#6B6156] leading-relaxed">
                Ganti PIN Anda secara berkala untuk menjaga keamanan data kependudukan keluarga.
              </p>
              <Link
                href="/portal/settings/pin"
                className="block w-full py-2.5 bg-[#E6F0EA] hover:bg-[#1B4332] text-[#1B4332] hover:text-white text-xs font-bold text-center rounded-xl transition-colors"
              >
                Ubah PIN Akses
              </Link>
            </div>

            <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-sm p-6 space-y-3">
              <h3 className="font-bold text-[#26201B] text-sm flex items-center gap-2">
                <Info size={16} className="text-[#1B4332]" />
                Tentang Aplikasi
              </h3>
              <p className="text-xs text-[#6B6156] leading-relaxed">
                Dikembangkan oleh <strong>Supriyanto — Abadi Jaya</strong> untuk kemudahan layanan
                warga Desa Kediren.
              </p>
              <div className="flex flex-col gap-2">
                <Link
                  href="/tentang"
                  className="block w-full py-2.5 bg-[#F6F2EA] hover:bg-[#ECE5D8] text-[#26201B] text-xs font-bold text-center rounded-xl transition-colors border border-[#E3DAC8]"
                >
                  Info Aplikasi &amp; Android APK
                </Link>
                <a
                  href="https://wa.me/6285655620979"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] text-xs font-bold rounded-xl transition-colors"
                >
                  <PhoneCall size={14} />
                  WA Developer (085655620979)
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-10 pt-6 border-t border-[#E3DAC8] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B6156] font-semibold text-center sm:text-left">
          <p>
            © {new Date().getFullYear()}{' '}
            <span className="font-bold text-[#26201B]">Pemerintah Desa Kediren</span>. Smart Desa
            Terpadu.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <a
              href="https://wa.me/6285655620979"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#1B4332] hover:bg-[#E6F0EA] bg-[#FFFDF8] px-3 py-1.5 rounded-xl border border-[#E3DAC8] transition-all font-bold text-[11px]"
            >
              Dev. Supriyanto · Abadi Jaya (085655620979)
            </a>
            <span className="text-[#9A6714] bg-[#FBF3E0] px-3 py-1.5 rounded-xl border border-[#C68B2C]/25 font-bold text-[11px]">
              SID v3.2
            </span>
          </div>
        </footer>
      </main>
    </div>
  );
}
