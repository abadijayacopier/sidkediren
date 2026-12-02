'use client';

import React from 'react';
import Link from 'next/link';
import { Settings, ArrowLeft, Rocket, ShieldCheck, Sparkles } from 'lucide-react';

export default function UnderConstruction({
  title = "Segera Hadir",
  description = "Halaman atau fitur yang Anda tuju masih dalam tahap pengembangan. Kami terus bekerja untuk memperbarui dan melengkapi Sistem Informasi Desa Kediren.",
  backUrl = "/"
}: {
  title?: string;
  description?: string;
  backUrl?: string;
}) {
  return (
    <div className="min-h-screen bg-[#F6F2EA] flex items-center justify-center p-4 w-full">
      <div className="max-w-xl w-full bg-[#FFFDF8] rounded-3xl shadow-xl border border-[#E3DAC8] overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-[#1B4332] via-[#C68B2C] to-[#2D6A4F]"></div>

        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] right-[-5%] w-64 h-64 bg-[#E6F0EA] rounded-full blur-3xl opacity-60"></div>
          <div className="absolute bottom-[-10%] left-[-5%] w-48 h-48 bg-[#FBF3E0] rounded-full blur-3xl opacity-60"></div>
        </div>

        <div className="p-6 sm:p-10 text-center relative z-10">
          <div className="mx-auto w-24 h-24 bg-gradient-to-br from-[#E6F0EA] to-[#FBF3E0] rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-[#E3DAC8] relative transform rotate-3">
            <div className="absolute inset-0 bg-[#1B4332]/15 rounded-2xl animate-pulse blur-xl"></div>
            <Settings size={40} className="text-[#1B4332] animate-[spin_10s_linear_infinite]" />
            <div className="absolute -top-3 -right-3 w-10 h-10 bg-[#FFFDF8] rounded-full flex items-center justify-center border border-[#E3DAC8] shadow-md transform -rotate-12">
              <Sparkles size={20} className="text-[#C68B2C]" />
            </div>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#26201B] tracking-tight mb-3">
            {title}
          </h1>
          <p className="text-[#6B6156] text-sm sm:text-base leading-relaxed max-w-sm mx-auto mb-8">
            {description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left mb-8">
            <div className="bg-[#FAF6EE] p-4 rounded-2xl border border-[#E3DAC8]">
              <Rocket size={20} className="text-[#C68B2C] mb-2" />
              <h3 className="font-bold text-[#26201B] text-sm mb-1">Dalam Proses</h3>
              <p className="text-[11px] text-[#6B6156]">Fitur sedang diuji coba agar siap digunakan dengan aman.</p>
            </div>
            <div className="bg-[#FAF6EE] p-4 rounded-2xl border border-[#E3DAC8]">
              <ShieldCheck size={20} className="text-[#1B4332] mb-2" />
              <h3 className="font-bold text-[#26201B] text-sm mb-1">Pembaruan Berkala</h3>
              <p className="text-[11px] text-[#6B6156]">Sistem selalu diperbarui demi kenyamanan warga desa.</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.history.back();
                }
              }}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] rounded-xl font-semibold transition-all shadow-md cursor-pointer"
            >
              <ArrowLeft size={18} />
              Kembali
            </button>
            <Link
              href={backUrl}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#FFFDF8] hover:bg-[#F6F2EA] text-[#26201B] border border-[#E3DAC8] rounded-xl font-semibold transition-all"
            >
              Beranda Utama
            </Link>
          </div>
        </div>

        <div className="bg-[#FAF6EE] p-4 text-center border-t border-[#E3DAC8] flex flex-col sm:flex-row justify-between items-center gap-2">
          <p className="text-[10px] font-bold text-[#8C7F70] uppercase tracking-widest">SID Kediren v3.2</p>
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#1B4332] bg-[#E6F0EA] px-2.5 py-1 rounded-md">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1B4332] animate-pulse shrink-0"></span>
            Tahap Pengembangan · Supriyanto (Abadi Jaya)
          </div>
        </div>
      </div>
    </div>
  );
}
