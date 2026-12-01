import React from 'react';
import prisma from '@/lib/prisma';
import {
  FileText,
  Plus,
  Settings2,
  CheckCircle2,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import SeedMasterSuratButton from '@/components/surat/SeedMasterSuratButton';

export default async function MasterSuratPage() {
  const templates = await prisma.masterSurat.findMany({
    include: {
      klasifikasi: true,
      _count: {
        select: { riwayatSurat: true },
      },
    },
    orderBy: { kodeSurat: 'asc' },
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {/* Header Area */}
      <div className="bg-[#FFFDF8] p-6 sm:p-7 rounded-3xl border border-[#E3DAC8] shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#26201B] tracking-tight">
              Master Template Surat
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#E6F0EA] text-[#1B4332]">
              {templates.length} Template Aktif
            </span>
          </div>
          <p className="text-[#6B6156] text-xs sm:text-sm">
            Format surat resmi standar Kemendagri Desa Kediren (terintegrasi Portal Warga &amp; Android).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <SeedMasterSuratButton />
          <Link
            href="/admin/surat/master/tambah"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#1B4332] text-[#FFFDF8] rounded-xl font-bold hover:bg-[#2D6A4F] transition-all shadow-sm text-xs sm:text-sm"
          >
            <Plus size={17} />
            <span>Tambah Template</span>
          </Link>
        </div>
      </div>

      {/* Info Banner if < 14 templates */}
      {templates.length < 14 && (
        <div className="bg-[#FBF3E0] border border-[#C68B2C]/35 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#C68B2C] text-[#FFFDF8] flex items-center justify-center shrink-0">
              <Sparkles size={19} />
            </div>
            <div>
              <p className="text-sm font-bold text-[#26201B]">
                Lengkapi 14 Jenis Surat Standar Nasional Kemendagri
              </p>
              <p className="text-xs text-[#6B6156] mt-0.5">
                Klik tombol <strong>Sinkron 14 Template Nasional</strong> di kanan atas untuk
                mengisi Pengantar RT/RW, Domisili, SKTM, SKU, Kelahiran, Kematian, Pindah, Nikah
                N1–N4, SKCK, Belum Menikah, Penghasilan Ortu, Kehilangan, Izin Keramaian, dan Beda
                Nama secara otomatis.
              </p>
            </div>
          </div>
          <SeedMasterSuratButton compact />
        </div>
      )}

      {/* Grid Templates */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {templates.map((s) => (
          <div
            key={s.id}
            className="group bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-sm hover:shadow-md hover:border-[#2D6A4F] transition-all overflow-hidden flex flex-col"
          >
            {/* Card Header */}
            <div className="p-6 space-y-5 flex-1">
              <div className="flex justify-between items-start">
                <div className="w-12 h-12 bg-[#E6F0EA] rounded-2xl flex items-center justify-center text-[#1B4332] group-hover:bg-[#1B4332] group-hover:text-[#FFFDF8] transition-all">
                  <FileText size={22} />
                </div>
                <div
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    s.isActive
                      ? 'bg-[#E6F0EA] text-[#1B4332]'
                      : 'bg-[#FAEDE7] text-[#B8502A]'
                  }`}
                >
                  {s.isActive ? 'Aktif' : 'Nonaktif'}
                </div>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-[#26201B] group-hover:text-[#1B4332] transition-colors leading-snug min-h-[2.75rem] line-clamp-2">
                  {s.namaSurat}
                </h3>
                <div className="flex items-center gap-2 text-[11px] font-semibold text-[#6B6156]">
                  <span className="font-mono font-bold text-[#9A6714] bg-[#FBF3E0] px-2 py-0.5 rounded-md">
                    {s.kodeSurat}
                  </span>
                  <span className="truncate">{s.klasifikasi?.nama || 'Umum'}</span>
                </div>
                <p className="text-[10px] font-mono text-[#8B7F72] truncate pt-1">
                  Format: {s.formatNomor}
                </p>
              </div>

              <div className="pt-4 border-t border-[#ECE5D8] flex items-center justify-between text-[#6B6156]">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-[#2D6A4F]" />
                  <p className="text-xs font-bold">{s._count.riwayatSurat} Terbit</p>
                </div>
                <ChevronRight
                  size={16}
                  className="text-[#8B7F72] group-hover:text-[#1B4332] group-hover:translate-x-0.5 transition-all"
                />
              </div>
            </div>

            {/* Card Actions Footer */}
            <div className="px-5 py-3.5 bg-[#FAF6EE] border-t border-[#ECE5D8] flex items-center gap-2">
              <Link
                href={`/admin/surat/master/edit/${s.id}`}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-[#FFFDF8] text-[#1B4332] rounded-xl text-xs font-bold hover:bg-[#1B4332] hover:text-[#FFFDF8] transition-all border border-[#E3DAC8]"
              >
                <Settings2 size={14} />
                Ubah Format
              </Link>
              <Link
                href={`/admin/surat/buat?template=${s.id}`}
                className="px-3.5 py-2.5 bg-[#E6F0EA] text-[#1B4332] hover:bg-[#2D6A4F] hover:text-white rounded-xl text-xs font-bold transition-all"
              >
                Cetak
              </Link>
            </div>
          </div>
        ))}

        {/* Add New Card Blank */}
        <Link
          href="/admin/surat/master/tambah"
          className="group border-2 border-dashed border-[#D6CBB8] rounded-3xl flex flex-col items-center justify-center p-8 hover:border-[#1B4332] hover:bg-[#E6F0EA]/40 transition-all space-y-3 min-h-[260px]"
        >
          <div className="w-14 h-14 bg-[#FFFDF8] border border-[#E3DAC8] rounded-2xl flex items-center justify-center text-[#8B7F72] group-hover:bg-[#1B4332] group-hover:text-[#FFFDF8] transition-all">
            <Plus size={28} />
          </div>
          <div className="text-center">
            <p className="text-sm font-bold text-[#26201B] group-hover:text-[#1B4332] transition-colors">
              Tambah Template Baru
            </p>
            <p className="text-xs text-[#8B7F72] mt-1">Buat format surat kustom desa</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
