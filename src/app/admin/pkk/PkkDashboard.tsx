'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { HeartPulse, Users, Activity, FileText, Settings, BookOpen, Trophy, Award, Star, ArrowUpRight, ShieldAlert, BookOpenCheck, Landmark, Heart, Smile } from 'lucide-react';
import { getKaderPkkList, seedPkkData } from '@/app/actions/pkk';

export default function PkkDashboard() {
  const [dataKader, setDataKader] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      await seedPkkData();
      const kaderRes = await getKaderPkkList();
      setDataKader((kaderRes as any[]) || []);
    } catch (error) {
      console.error('Failed to load PKK dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#26201B] tracking-tight flex items-center gap-3">
             <div className="w-10 h-10 bg-[#FAEDE7] text-[#B8502A] rounded-xl flex items-center justify-center">
               <HeartPulse size={20} />
             </div>
             TP PKK &amp; Dasawisma Desa Kediren
          </h1>
          <p className="text-[#6B6156] text-sm mt-1">Sistem Informasi Pemberdayaan Kesejahteraan Keluarga (PKK) &amp; Buku Dasawisma.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
           <Link href="/admin/pkk/kegiatan">
             <button className="px-4 py-2.5 bg-[#FBF3E0] text-[#9A6714] border border-[#C68B2C]/30 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-[#F5E6C3] transition-all cursor-pointer">
               <FileText size={16} /> Log Kegiatan
             </button>
           </Link>
           <Link href="/admin/settings/pkk">
             <button className="px-4 py-2.5 bg-[#1B4332] text-[#FFFDF8] rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-[#2D6A4F] shadow-sm transition-all cursor-pointer">
               <Settings size={16} /> Pengaturan Kader
             </button>
           </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard icon={<Users size={22} />} label="Total Kader TP PKK" value={loading ? '...' : dataKader.length} suffix="Orang" color="bg-[#FAEDE7]" textColor="text-[#B8502A]" />
        <StatCard icon={<Activity size={22} />} label="Kelompok Dasawisma" value="Tersinkron Neon" suffix="" color="bg-[#E6F0EA]" textColor="text-[#1B4332]" />
        <StatCard icon={<FileText size={22} />} label="Program Kerja Pokja" value="4 Pokja Utama" suffix="" color="bg-[#FBF3E0]" textColor="text-[#9A6714]" />
      </div>

      {/* Banner Prestasi PKK */}
      <div className="bg-gradient-to-br from-[#1B4332] via-[#245740] to-[#122E22] rounded-3xl p-7 md:p-9 text-[#FFFDF8] relative overflow-hidden shadow-md border border-[#2D6A4F]">
        <div className="absolute right-0 bottom-0 opacity-10 translate-y-10 translate-x-10 transform scale-125">
          <Trophy size={260} />
        </div>
        <div className="relative z-10 space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-[#C68B2C]/25 px-3.5 py-1.5 rounded-full border border-[#E8B85C]/40 text-[11px] font-bold uppercase tracking-wider text-[#FBF3E0]">
            <Award size={14} className="text-[#E8B85C]" /> Prestasi Tingkat Kabupaten Magetan
          </div>
          <h2 className="font-serif text-2xl md:text-3xl font-bold tracking-tight leading-snug">
            Juara II Lomba Pelaksanaan PKK Terbaik Tingkat Kabupaten Magetan
          </h2>
          <p className="text-[#D8E8DF]/90 text-xs sm:text-sm leading-relaxed">
            Apresiasi setinggi-tingginya kepada Tim Penggerak PKK Desa Kediren, seluruh Kelompok Dasawisma Aktif, dan Kader Posyandu Terintegrasi atas gotong royong menyukseskan pemberdayaan keluarga desa.
          </p>
          <div className="pt-1 flex flex-wrap gap-3">
             <Link href="/admin/berita" className="inline-flex items-center gap-2 bg-[#FFFDF8] text-[#1B4332] hover:bg-[#FBF3E0] px-5 py-2.5 rounded-xl font-bold text-xs transition-all shadow-sm">
                Tinjau Berita Prestasi <ArrowUpRight size={14} />
             </Link>
             <Link href="/admin/pkk/dasawisma" className="inline-flex items-center gap-2 bg-[#C68B2C] text-[#FFFDF8] hover:bg-[#B27B22] px-5 py-2.5 rounded-xl font-bold text-xs transition-all shadow-sm">
                Buka Buku Dasawisma <ArrowUpRight size={14} />
             </Link>
          </div>
        </div>
      </div>

      {/* Title Menu Pokja */}
      <div className="pt-2">
        <div className="border-l-4 border-[#1B4332] pl-4">
          <h2 className="font-serif text-lg font-bold text-[#26201B]">Kategori Bidang &amp; Kegiatan Pokja PKK</h2>
          <p className="text-[#6B6156] text-xs mt-0.5">Pilih bidang Pokja atau Dasawisma untuk mencatat dan memantau administrasi buku baku.</p>
        </div>
      </div>
      {/* Grid Pokja & Dasawisma Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
        
        {/* POKJA I */}
        <PokjaCard 
          colorClass="border-sky-100 hover:border-sky-300"
          icon={<Landmark size={24} />}
          iconColorClass="bg-sky-50 text-sky-600"
          title="Pokja I (Sosial & Karakter)"
          description="Fokus pada pembinaan karakter keluarga, gotong royong kebersihan, dan kerukunan sosial."
          items={[
            "Pengajian rutin antar dusun secara bergilir",
            "Penyuluhan pola asuh anak & remaja (PAAR)",
            "Gotong royong kebersihan lingkungan RT/RW"
          ]}
          actionLink="/admin/pkk/pokja1"
          actionText="Buka Kegiatan Pokja I"
          themeColor="sky"
        />

        {/* POKJA II */}
        <PokjaCard 
          colorClass="border-emerald-100 hover:border-emerald-300"
          icon={<BookOpenCheck size={24} />}
          iconColorClass="bg-emerald-50 text-emerald-600"
          title="Pokja II (Pendidikan & Ekonomi)"
          description="Fokus pada peningkatan ekonomi keluarga lewat UP2K dan pembinaan pendidikan anak usia dini."
          items={[
            "Pengelolaan PAUD terpadu binaan TP PKK",
            "Pelatihan ketrampilan tangan & kerajinan",
            "Pengembangan usaha mikro ekonomi UP2K"
          ]}
          actionLink="/admin/pkk/pokja2"
          actionText="Buka Kegiatan Pokja II"
          themeColor="emerald"
        />

        {/* POKJA III */}
        <PokjaCard 
          colorClass="border-amber-100 hover:border-amber-300"
          icon={<Smile size={24} />}
          iconColorClass="bg-amber-50 text-amber-600"
          title="Pokja III (Sandang, Pangan, RT)"
          description="Fokus pada pemanfaatan pekarangan rumah pangan mandiri serta tata laksana rumah tangga."
          items={[
            "Sosialisasi konsumsi makanan bergizi B2SA",
            "Lomba pemanfaatan pekarangan hijau sehat",
            "Penyuluhan sandang & perumahan sehat"
          ]}
          actionLink="/admin/pkk/pokja3"
          actionText="Buka Kegiatan Pokja III"
          themeColor="amber"
        />

        {/* POKJA IV */}
        <PokjaCard 
          colorClass="border-rose-100 hover:border-rose-300"
          icon={<Heart size={24} />}
          iconColorClass="bg-rose-50 text-rose-600"
          title="Pokja IV (Kesehatan & Lingkungan)"
          description="Fokus pada peningkatan derajat kesehatan, penurunan stunting, dan kelestarian lingkungan."
          items={[
            "Pelayanan Posyandu Balita & Ibu Hamil e-KMS",
            "Kampanye PHBS & pemeriksaan kesehatan lansia",
            "Pemberantasan sarang nyamuk (Jumantik)"
          ]}
          actionLink="/admin/pkk/pokja4"
          actionText="Kelola Buku Baku Pokja IV"
          themeColor="rose"
        />

        {/* DASAWISMA */}
        <PokjaCard 
          colorClass="border-teal-100 hover:border-teal-300"
          icon={<Activity size={24} />}
          iconColorClass="bg-teal-50 text-teal-600"
          title="Gerakan Kelompok Dasawisma"
          description="Kelompok kecil (10-20 rumah tangga) sebagai ujung tombak pengumpulan data & kegiatan PKK."
          items={[
            "Pemantauan gizi & tinggi anak terdekat",
            "Kebun gizi mini organik Dasawisma Mawar",
            "Arisan sehat & iuran gotong royong warga"
          ]}
          actionLink="/admin/pkk/dasawisma"
          actionText="Kelola Kelompok Dasawisma"
          themeColor="teal"
        />

        {/* POSYANDU LINK */}
        <PokjaCard 
          colorClass="border-blue-100 hover:border-blue-300"
          icon={<HeartPulse size={24} />}
          iconColorClass="bg-blue-50 text-blue-600"
          title="KMS & Pelayanan Posyandu"
          description="Pelayanan posyandu terintegrasi penuh dengan e-KMS kependudukan SID Desa Kediren."
          items={[
            "Pengukuran tinggi & berat badan stunting",
            "Pemberian Vitamin A & Imunisasi dasar lengkap",
            "Pemberian Makanan Tambahan (PMT) nutrisi"
          ]}
          actionLink="/admin/posyandu"
          actionText="Buka Modul e-KMS Posyandu"
          themeColor="blue"
        />

      </div>
    </div>
  );
}

function StatCard({ icon, label, value, suffix, color, textColor }: any) {
  return (
    <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col justify-between group hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 rounded-2xl ${color} ${textColor} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <div>
        <p className="text-3xl font-black text-slate-800 tracking-tight">{value} <span className="text-sm font-bold text-slate-400">{suffix}</span></p>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{label}</p>
      </div>
    </div>
  );
}

function PokjaCard({ colorClass, icon, iconColorClass, title, description, items, actionLink, actionText, themeColor = 'rose' }: any) {
  const themeStyles: Record<string, { titleHover: string, bulletHover: string, button: string }> = {
    sky: {
      titleHover: 'group-hover:text-sky-600',
      bulletHover: 'group-hover:bg-sky-500',
      button: 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-600 hover:text-white hover:border-sky-600 shadow-sky-50/50'
    },
    emerald: {
      titleHover: 'group-hover:text-emerald-600',
      bulletHover: 'group-hover:bg-emerald-500',
      button: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 shadow-emerald-50/50'
    },
    amber: {
      titleHover: 'group-hover:text-amber-700',
      bulletHover: 'group-hover:bg-amber-500',
      button: 'bg-amber-50 text-amber-750 border-amber-200 hover:bg-amber-600 hover:text-white hover:border-amber-600 shadow-amber-50/50'
    },
    rose: {
      titleHover: 'group-hover:text-rose-600',
      bulletHover: 'group-hover:bg-rose-500',
      button: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-600 hover:text-white hover:border-rose-600 shadow-rose-50/50'
    },
    teal: {
      titleHover: 'group-hover:text-teal-600',
      bulletHover: 'group-hover:bg-teal-500',
      button: 'bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-600 hover:text-white hover:border-teal-600 shadow-teal-50/50'
    },
    blue: {
      titleHover: 'group-hover:text-blue-600',
      bulletHover: 'group-hover:bg-blue-500',
      button: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-600 hover:text-white hover:border-blue-600 shadow-blue-50/50'
    }
  };

  const style = themeStyles[themeColor] || themeStyles.rose;

  return (
    <div className={`bg-white border rounded-[2.5rem] p-7 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group hover:-translate-y-1 transform duration-300 ${colorClass}`}>
      <div className="space-y-4">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform ${iconColorClass}`}>
          {icon}
        </div>
        <div>
          <h3 className={`font-bold text-slate-800 text-sm transition-colors flex items-center gap-2 ${style.titleHover}`}>
            {title}
            {themeColor === 'rose' && (
              <span className="px-2 py-0.5 text-[8px] font-black uppercase bg-rose-100 text-rose-600 rounded-md">Buku Baku</span>
            )}
          </h3>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mt-0.5">TP PKK Desa Kediren</p>
          <p className="text-slate-500 text-xs mt-3 leading-relaxed font-semibold">{description}</p>
        </div>
        
        {/* Bullet Points */}
        <div className="space-y-2 pt-2 border-t border-slate-50">
          {items.map((item: string, idx: number) => (
            <div key={idx} className="flex items-start gap-2 text-xs font-semibold text-slate-600 leading-normal">
              <span className={`w-1.5 h-1.5 rounded-full bg-slate-300 mt-1.5 shrink-0 transition-colors ${style.bulletHover}`} />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-6">
        <Link href={actionLink} className="block w-full">
          <button className={`w-full py-3 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 border shadow-sm hover:shadow-md ${style.button}`}>
            {actionText} <ArrowUpRight size={14} />
          </button>
        </Link>
      </div>
    </div>
  );
}
