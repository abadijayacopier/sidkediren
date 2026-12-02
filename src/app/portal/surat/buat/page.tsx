import React from 'react';
import Link from 'next/link';
import { ArrowLeft, FileText, ChevronRight, CheckCircle2 } from 'lucide-react';
import { getMasterSurat } from '@/app/actions/surat';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';

export default async function PortalBuatSuratPage() {
  const session = await auth();
  if (!session?.user || (session.user as any).loginType !== 'warga') {
    redirect('/login?tab=warga');
  }

  const masterSurat = await getMasterSurat();

  return (
    <div className="min-h-screen bg-[#F6F2EA] text-[#26201B]">
      {/* Header */}
      <header className="bg-[#FFFDF8]/95 backdrop-blur-md border-b border-[#E3DAC8] sticky top-0 z-20 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-3">
          <Link
            href="/portal"
            aria-label="Kembali ke Portal Warga"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#6B6156] hover:bg-[#E6F0EA] hover:text-[#1B4332] transition-colors shrink-0"
          >
            <ArrowLeft size={20} />
          </Link>
          <h1 className="font-serif font-bold text-[#26201B] text-lg truncate">Buat Surat Baru</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24">
        <div className="bg-[#1B4332] border border-[#275A44] rounded-3xl p-5 sm:p-8 text-[#FFFDF8] mb-7 sm:mb-8 shadow-lg relative overflow-hidden flex flex-col sm:flex-row items-center gap-5 sm:gap-6">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#C68B2C]/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/20">
            <FileText size={34} className="text-[#E8B85C]" />
          </div>
          <div className="relative z-10 text-center sm:text-left">
            <h2 className="font-serif text-xl sm:text-2xl font-bold mb-1.5">Layanan Surat Digital</h2>
            <p className="text-[#D8E8DF] text-xs sm:text-sm leading-relaxed max-w-lg">
              Pilih jenis surat yang ingin Anda ajukan. Surat akan diverifikasi oleh perangkat desa dan dapat dicetak secara mandiri setelah disetujui.
            </p>
          </div>
        </div>

        <h3 className="font-serif font-bold text-[#26201B] mb-4 px-1">Pilih Jenis Surat</h3>

        {masterSurat.length === 0 ? (
          <div className="bg-[#FFFDF8] border border-[#E3DAC8] rounded-2xl p-8 text-center text-[#6B6156] shadow-sm text-sm">
            Belum ada template surat yang tersedia.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3.5 sm:gap-4">
            {masterSurat.map((surat) => (
              <Link
                key={surat.id}
                href={`/portal/surat/buat/${surat.id}`}
                className="bg-[#FFFDF8] border border-[#E3DAC8] p-4 sm:p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-[#1B4332] transition-all group flex items-center gap-3.5 sm:gap-4"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#E6F0EA] flex items-center justify-center text-[#1B4332] shrink-0 group-hover:bg-[#1B4332] group-hover:text-white transition-colors">
                  <FileText size={22} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-[#26201B] group-hover:text-[#1B4332] transition-colors text-sm sm:text-base leading-snug break-words">
                    {surat.namaSurat}
                  </h4>
                  <p className="text-xs text-[#6B6156] mt-1 flex items-center gap-1">
                    <CheckCircle2 size={12} className="text-[#2D6A4F] shrink-0" />
                    Bisa dicetak mandiri
                  </p>
                </div>
                <div className="w-8 h-8 rounded-full bg-[#F6F2EA] flex items-center justify-center text-[#6B6156] group-hover:bg-[#1B4332] group-hover:text-white transition-colors shrink-0">
                  <ChevronRight size={18} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
