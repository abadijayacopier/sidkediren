import React from 'react';
import { 
  FileText, 
  Plus, 
  ArrowRight,
  TrendingUp,
  FileCheck,
  Clock
} from 'lucide-react';
import Link from 'next/link';
import { getRiwayatSurat, getMasterSurat } from '@/app/actions/surat';
import SeedMasterSuratButton from '@/components/surat/SeedMasterSuratButton';

export default async function SuratDashboardComponent() {
  const riwayat = await getRiwayatSurat();
  const master = await getMasterSurat();

  const stats = [
    { label: 'Total Surat Keluar', value: riwayat.length, icon: <FileText size={20} />, color: 'bg-[#1B4332]' },
    { label: 'Surat Bulan Ini', value: riwayat.filter(r => new Date(r.createdAt).getMonth() === new Date().getMonth()).length, icon: <TrendingUp size={20} />, color: 'bg-[#2D6A4F]' },
    { label: 'Jenis Surat Aktif', value: master.length, icon: <FileCheck size={20} />, color: 'bg-[#C68B2C]' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#26201B] tracking-tight">Persuratan Desa</h1>
          <p className="text-[#6B6156] text-sm mt-1">Manajemen administrasi dan pengarsipan surat resmi Desa Kediren.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <SeedMasterSuratButton compact />
          <Link 
            href="/admin/surat/buat"
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#1B4332] text-[#FFFDF8] rounded-xl font-bold text-xs sm:text-sm hover:bg-[#2D6A4F] transition-all shadow-sm"
          >
            <Plus size={18} />
            <span>Buat Surat Baru</span>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-[#FFFDF8] p-5 rounded-2xl border border-[#E3DAC8] shadow-sm flex items-center gap-4">
            <div className={`${stat.color} p-3.5 rounded-xl text-[#FFFDF8] shadow-sm`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-[#6B6156] text-[11px] font-bold uppercase tracking-wider">{stat.label}</p>
              <p className="text-2xl font-extrabold text-[#26201B]">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Sub-Modul Utama */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link 
          href="/admin/surat/antrean"
          className="bg-[#FFFDF8] p-6 rounded-3xl border border-[#E3DAC8] shadow-sm hover:shadow-md hover:border-[#C68B2C] transition-all flex flex-col justify-between group min-h-[148px]"
        >
          <div className="w-11 h-11 bg-[#FBF3E0] rounded-xl flex items-center justify-center text-[#9A6714] group-hover:bg-[#C68B2C] group-hover:text-white transition-all">
            <Clock size={20} />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#26201B] group-hover:text-[#9A6714] transition-colors leading-tight">Antrean Pengajuan</h3>
            <p className="text-[11px] text-[#6B6156] font-semibold mt-1">Verifikasi Online Warga</p>
          </div>
        </Link>

        <Link 
          href="/admin/surat/masuk"
          className="bg-[#FFFDF8] p-6 rounded-3xl border border-[#E3DAC8] shadow-sm hover:shadow-md hover:border-[#B8502A] transition-all flex flex-col justify-between group min-h-[148px]"
        >
          <div className="w-11 h-11 bg-[#FAEDE7] rounded-xl flex items-center justify-center text-[#B8502A] group-hover:bg-[#B8502A] group-hover:text-white transition-all">
            <TrendingUp size={20} />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#26201B] group-hover:text-[#B8502A] transition-colors leading-tight">Surat Masuk</h3>
            <p className="text-[11px] text-[#6B6156] font-semibold mt-1">Arsip &amp; Disposisi</p>
          </div>
        </Link>

        <Link 
          href="/admin/surat/riwayat"
          className="bg-[#FFFDF8] p-6 rounded-3xl border border-[#E3DAC8] shadow-sm hover:shadow-md hover:border-[#2D6A4F] transition-all flex flex-col justify-between group min-h-[148px]"
        >
          <div className="w-11 h-11 bg-[#E6F0EA] rounded-xl flex items-center justify-center text-[#1B4332] group-hover:bg-[#1B4332] group-hover:text-white transition-all">
            <FileText size={20} />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#26201B] group-hover:text-[#1B4332] transition-colors leading-tight">Arsip Surat Keluar</h3>
            <p className="text-[11px] text-[#6B6156] font-semibold mt-1">Riwayat Cetak Dokumen</p>
          </div>
        </Link>

        <Link 
          href="/admin/surat/master"
          className="bg-[#FFFDF8] p-6 rounded-3xl border border-[#E3DAC8] shadow-sm hover:shadow-md hover:border-[#1B4332] transition-all flex flex-col justify-between group min-h-[148px]"
        >
          <div className="w-11 h-11 bg-[#ECE5D8] rounded-xl flex items-center justify-center text-[#26201B] group-hover:bg-[#26201B] group-hover:text-[#FFFDF8] transition-all">
            <FileCheck size={20} />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#26201B] group-hover:text-[#1B4332] transition-colors leading-tight">Master Template</h3>
            <p className="text-[11px] text-[#6B6156] font-semibold mt-1">Kelola Format Surat</p>
          </div>
        </Link>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6">
        {/* Recent Activity */}
        <div className="w-full">
          <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-[#ECE5D8] flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-[#26201B] flex items-center gap-2">
                <Clock size={18} className="text-[#C68B2C]" />
                Daftar Riwayat Surat Keluar Terbaru
              </h2>
              <Link href="/admin/surat/riwayat" className="px-4 py-2 bg-[#E6F0EA] text-[#1B4332] text-xs font-bold rounded-xl hover:bg-[#1B4332] hover:text-white transition-all flex items-center gap-2">
                Lihat Semua Arsip
                <ArrowRight size={14} />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">Nomor Surat & Tanggal</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">Jenis & Kode</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">Nama Pemohon / Warga</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {riwayat.slice(0, 10).map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/50 transition-all group">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-white group-hover:text-emerald-600 transition-all shadow-sm">
                              <FileText size={18} />
                           </div>
                           <div>
                              <p className="text-sm font-black text-slate-800 group-hover:text-emerald-700 transition-colors">{r.nomorSurat}</p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{new Date(r.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                           </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-black text-slate-700">{r.masterSurat.namaSurat}</span>
                          <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 w-fit uppercase tracking-tighter">
                            {r.masterSurat.kodeSurat}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <p className="text-sm font-bold text-slate-700">{r.penduduk.namaLengkap}</p>
                        <p className="text-[10px] text-slate-400 font-mono tracking-tighter">{r.penduduk.nik}</p>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <Link 
                          href={`/admin/surat/preview/${r.id}`}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-100 text-slate-500 hover:bg-emerald-600 hover:text-white hover:shadow-lg hover:shadow-emerald-200 transition-all text-[10px] font-black uppercase tracking-widest"
                        >
                          <FileText size={14} />
                          <span>Preview</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {riwayat.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-8 py-20 text-center">
                        <div className="flex flex-col items-center gap-4">
                          <div className="w-20 h-20 bg-slate-50 rounded-[30px] flex items-center justify-center text-slate-200 shadow-inner">
                            <FileText size={40} />
                          </div>
                          <div>
                            <p className="text-slate-800 font-black text-lg">Belum Ada Riwayat</p>
                            <p className="text-slate-400 text-sm font-medium">Silakan buat surat pertama Anda melalui tombol di atas.</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
