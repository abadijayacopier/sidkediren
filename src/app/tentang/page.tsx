import React from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { getProfilDesa } from '@/app/actions/surat';
import {
  Sprout,
  Phone,
  MessageCircle,
  ShieldCheck,
  Database,
  Smartphone,
  Bot,
  FileText,
  Landmark,
  Megaphone,
  Map,
  HeartPulse,
  ArrowUpRight,
  Code2,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

const MODULES = [
  { icon: <FileText size={18} />, title: 'Layanan Surat 14 Standar Nasional', desc: 'Surat Pengantar RT/RW, Domisili, SKTM, SKU, Kelahiran, Kematian, Pindah, Nikah N1–N4 dengan QR Verifikasi.' },
  { icon: <Landmark size={18} />, title: 'Keuangan Desa, RT & PKK (Permendagri 20/2018)', desc: 'Buku Kas Umum (BKU), Kas RT, Kas PKK, Posyandu, Karang Taruna, BUMDes & Transparansi APBDes.' },
  { icon: <Megaphone size={18} />, title: 'Lapor Pengaduan & Aspirasi Warga', desc: 'Sistem tiket pelacakan online (LPR-YYYY-XXXX) yang terhubung ke perangkat desa & RT.' },
  { icon: <Bot size={18} />, title: 'Asisten Chat AI Admin Desa', desc: 'Layanan tanya-jawab otomatis 24 jam berbasis data asli desa + eskalasi langsung ke Admin.' },
  { icon: <HeartPulse size={18} />, title: 'Posyandu e-KMS WHO & TP PKK', desc: 'Kurva pertumbuhan BB/U & TB/U balita terintegrasi kependudukan + 4 Buku Baku Pokja & Dasawisma.' },
  { icon: <Map size={18} />, title: 'Pemetaan Wilayah GIS & Google Sheets Sync', desc: 'Peta interaktif dusun, bidang tanah, ekspor PDF/Excel, serta sinkronisasi otomatis ke Google Sheets.' },
  { icon: <Smartphone size={18} />, title: 'Aplikasi Mobile Flutter Android', desc: 'Akses warga & pengurus langsung dari HP Android dengan REST API terintegrasi Neon PostgreSQL.' },
  { icon: <Database size={18} />, title: 'Cloud Neon PostgreSQL & Audit Trail', desc: 'Basis data serverless modern dengan Backup/Restore JSON dan Log Aktivitas sistem real-time.' },
];

export default async function TentangAplikasiPage() {
  const profil = await getProfilDesa();

  return (
    <div className="min-h-screen rural-canvas text-[#26201B]">
      <Navbar profil={profil} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-28 pb-20 space-y-8">
        {/* Hero */}
        <section className="rounded-3xl bg-[#1B4332] text-[#FFFDF8] p-7 sm:p-10 border border-[#2D6A4F] shadow-lg space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C68B2C]/25 border border-[#E8B85C]/40 text-[#FBF3E0] text-xs font-bold">
            <Sprout size={14} className="text-[#E8B85C]" /> Smart Desa Digital v3.0
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold leading-tight">
            Tentang Aplikasi SID {profil?.namaDesa || 'Desa Kediren'}
          </h1>
          <p className="text-sm text-[#D8E8DF]/90 max-w-3xl leading-relaxed">
            Platform Sistem Informasi Desa (SID) terpadu yang dirancang khusus untuk mendukung transformasi digital pemerintahan desa modern — menghubungkan Warga, Ketua RT, Kepala Dusun, Kaur/Kasi, Kader Posyandu/PKK, dan Kepala Desa dalam satu ekosistem berbasis cloud.
          </p>
        </section>

        {/* Official Developer Credit Card */}
        <section className="bg-[#FFFDF8] rounded-3xl border-2 border-[#C68B2C]/40 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#1B4332] text-[#E8B85C] flex items-center justify-center shrink-0 shadow-md">
                <Code2 size={30} />
              </div>
              <div className="space-y-1.5">
                <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#FBF3E0] text-[#9A6714] text-[10px] font-extrabold uppercase tracking-wider">
                  Pengembang Resmi Aplikasi
                </span>
                <h2 className="font-serif text-2xl font-bold text-[#26201B]">
                  Supriyanto — Abadi Jaya
                </h2>
                <p className="text-xs sm:text-sm text-[#6B6156] leading-relaxed max-w-xl">
                  Pengembangan &amp; pendampingan sistem digitalisasi desa, integrasi cloud, layanan publik mandiri warga, dan aplikasi mobile Android Smart Desa.
                </p>
                <p className="text-sm font-mono font-extrabold text-[#1B4332] pt-1">
                  Kontak / WhatsApp: 085655620979
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
              <a
                href="https://wa.me/6285655620979?text=Halo%20Pak%20Supriyanto%20Abadi%20Jaya%2C%20saya%20ingin%20konsultasi%20terkait%20Aplikasi%20SID%20Smart%20Desa."
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <MessageCircle size={15} /> Hubungi via WhatsApp
              </a>
              <a
                href="tel:085655620979"
                className="px-5 py-3 rounded-xl bg-[#FBF3E0] hover:bg-[#F5E6C3] text-[#9A6714] border border-[#C68B2C]/30 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Phone size={15} /> Telepon 085655620979
              </a>
            </div>
          </div>
        </section>

        {/* Modules Grid */}
        <section className="space-y-4">
          <h2 className="font-serif text-xl font-bold text-[#26201B]">
            Ekosistem Fitur Terpadu Smart Desa
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {MODULES.map((m) => (
              <div
                key={m.title}
                className="bg-[#FFFDF8] p-5 rounded-2xl border border-[#E3DAC8] shadow-sm flex items-start gap-3.5"
              >
                <div className="w-10 h-10 rounded-xl bg-[#E6F0EA] text-[#1B4332] flex items-center justify-center shrink-0">
                  {m.icon}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#26201B]">{m.title}</h3>
                  <p className="text-xs text-[#6B6156] mt-1 leading-relaxed">{m.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="bg-[#FFFDF8] p-6 rounded-3xl border border-[#E3DAC8] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck size={24} className="text-[#1B4332] shrink-0" />
            <div>
              <p className="font-bold text-sm text-[#26201B]">
                Siap Menggunakan Layanan Digital {profil?.namaDesa || 'Desa Kediren'}?
              </p>
              <p className="text-xs text-[#6B6156]">
                Masuk sebagai Warga, Ketua RT, Kaur/Kasi, atau Admin Desa.
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] text-xs font-bold inline-flex items-center gap-1.5"
          >
            Portal Login Terpadu <ArrowUpRight size={14} />
          </Link>
        </section>
      </main>

      <Footer profil={profil} />
    </div>
  );
}
