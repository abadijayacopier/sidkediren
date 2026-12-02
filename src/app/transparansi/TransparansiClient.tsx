'use client';

import React, { useEffect, useState, useMemo } from 'react';
import {
  TrendingUp,
  PieChart as PieChartIcon,
  CheckCircle2,
  Clock,
  MapPin,
  Award,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
  ChevronRight,
  Layers,
  Activity,
  Navigation,
  X,
} from 'lucide-react';
import Link from 'next/link';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

interface TransparansiClientProps {
  profil: any;
  summary: any;
  items: any[];
  programKerja: any[];
  categories: any[];
  currentYear: number;
}

export default function TransparansiClient({
  profil,
  summary,
  items,
  programKerja,
  categories,
  currentYear,
}: TransparansiClientProps) {
  const [activeTab, setActiveTab] = useState<'apbdes' | 'program'>('apbdes');
  const [selectedKategori, setSelectedKategori] = useState<number | 'all'>('all');
  const [selectedProgram, setSelectedProgram] = useState<any>(null);

  useEffect(() => {
    if (!selectedProgram) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProgram(null);
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [selectedProgram]);

  const batikPattern = `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l15 30-15 30L15 30z' fill='%23154212' fill-opacity='0.05'/%3E%3C/svg%3E")`;

  const formatIDR = (val: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(val);

  const chartData = useMemo(() => {
    return categories
      .filter((cat) => cat.jenis === 'BELANJA' || cat.namaKategori.toLowerCase().includes('bidang'))
      .map((cat) => {
        const total = items
          .filter((item) => item.kategoriId === cat.id)
          .reduce((acc, curr) => acc + Number(curr.anggaran), 0);
        return {
          name: cat.namaKategori.replace('Bidang ', ''),
          value: total,
        };
      })
      .filter((d) => d.value > 0);
  }, [items, categories]);

  const pendapatanChartData = useMemo(() => {
    return categories
      .filter((cat) => cat.jenis === 'PENDAPATAN')
      .map((cat) => {
        const total = items
          .filter((item) => item.kategoriId === cat.id)
          .reduce((acc, curr) => acc + Number(curr.anggaran), 0);
        return {
          name: cat.namaKategori.replace('Pendapatan ', ''),
          value: total,
        };
      })
      .filter((d) => d.value > 0);
  }, [items, categories]);

  const totalPenerimaanPembiayaan = useMemo(() => {
    return items
      .filter(
        (item) =>
          categories.find((c) => c.id === item.kategoriId)?.jenis === 'PEMBIAYAAN' &&
          Number(item.anggaran) > 0
      )
      .reduce((acc, curr) => acc + Number(curr.anggaran), 0);
  }, [items, categories]);

  const totalPengeluaranPembiayaan = useMemo(() => {
    return items
      .filter((item) =>
        categories
          .find((c) => c.id === item.kategoriId)
          ?.namaKategori.toLowerCase()
          .includes('pengeluaran pembiayaan')
      )
      .reduce((acc, curr) => acc + Number(curr.anggaran), 0);
  }, [items, categories]);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#0f766e', '#ef4444'];

  const filteredItems = useMemo(() => {
    if (selectedKategori === 'all') return items;
    return items.filter((i) => i.kategoriId === selectedKategori);
  }, [items, selectedKategori]);

  const SummaryCard = ({ title, value, icon: Icon, desc, color, bgColor, isDark = false }: any) => (
    <div className={`p-6 sm:p-8 rounded-3xl sm:rounded-[32px] ${bgColor} border ${isDark ? 'border-transparent' : 'border-slate-100'} shadow-sm min-w-0`}>
      <div className="flex justify-between items-start mb-5 sm:mb-6">
        <div className={`p-3 rounded-2xl ${isDark ? 'bg-white/10' : 'bg-white'}`}>
          <Icon className={color} size={24} />
        </div>
      </div>
      <h4 className={`text-sm font-bold ${isDark ? 'text-emerald-200' : 'text-slate-500'} mb-2`}>{title}</h4>
      <p className={`text-2xl sm:text-3xl font-black ${isDark ? 'text-white' : 'text-[#0b1c30]'} mb-1 break-words`}>{formatIDR(value)}</p>
      <p className={`text-xs ${isDark ? 'text-emerald-100/70' : 'text-slate-400'}`}>{desc}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8f9ff] font-arial selection:bg-[#154212] selection:text-white overflow-x-clip text-[#0b1c30]">
      <Navbar profil={profil} />

      <main className="pt-16 sm:pt-[68px]">
        {/* Hero Section */}
        <section className="relative py-16 sm:py-24 bg-white overflow-hidden">
          <div className="absolute inset-0 batik-pattern opacity-10" style={{ backgroundImage: batikPattern }}></div>
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 relative z-10">
            <div className="text-center mb-12 sm:mb-16">
              <span className="text-[#154212] font-bold tracking-[0.2em] text-xs uppercase mb-4 block animate-bounce">
                Keterbukaan Informasi Publik
              </span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0b1c30] mb-5 sm:mb-6 tracking-tight">
                Transparansi Desa Kediren {currentYear}
              </h2>
              <p className="text-[#42493e] max-w-2xl mx-auto leading-relaxed text-base sm:text-lg">
                Komitmen kami dalam mengelola Anggaran Pendapatan dan Belanja Desa (APBDes) secara terbuka, akuntabel, dan dapat diawasi langsung oleh seluruh warga.
              </p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-8">
              <SummaryCard
                title="Total Pendapatan"
                value={summary.totalPendapatan}
                icon={ArrowUpRight}
                desc="Dana Desa, PAD, & Transfer"
                color="text-emerald-600"
                bgColor="bg-emerald-50"
              />
              <SummaryCard
                title="Total Belanja"
                value={summary.totalBelanja}
                icon={ArrowDownRight}
                desc="Realisasi Tahap Berjalan"
                color="text-white"
                bgColor="bg-[#154212]"
                isDark
              />
              <SummaryCard
                title="Sisa Anggaran (Silpa)"
                value={
                  summary.totalPendapatan +
                  totalPenerimaanPembiayaan -
                  (summary.totalBelanja + totalPengeluaranPembiayaan)
                }
                icon={Wallet}
                desc="Estimasi Saldo Kas Akhir"
                color="text-blue-600"
                bgColor="bg-blue-50"
              />
            </div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <section className="sticky top-16 sm:top-[68px] z-40 bg-white/90 backdrop-blur-md border-b border-slate-100">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-3 sm:py-4">
            <div className="flex items-center justify-center gap-2 sm:gap-4">
              <button
                type="button"
                onClick={() => setActiveTab('apbdes')}
                className={`flex-1 sm:flex-none justify-center px-4 sm:px-8 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'apbdes'
                    ? 'bg-[#154212] text-white shadow-lg'
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                <PieChartIcon size={17} className="shrink-0" /> <span>Anggaran APBDes</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('program')}
                className={`flex-1 sm:flex-none justify-center px-4 sm:px-8 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'program'
                    ? 'bg-[#154212] text-white shadow-lg'
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                <Award size={17} className="shrink-0" /> <span>Program &amp; Proyek</span>
              </button>
            </div>
          </div>
        </section>

        {activeTab === 'apbdes' ? (
          <>
            {/* Section 1: Pendapatan */}
            <section className="py-14 sm:py-20 bg-white">
              <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
                <div className="flex flex-col items-center text-center mb-10 sm:mb-16">
                  <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-3xl flex items-center justify-center mb-5">
                    <TrendingUp size={32} />
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-[#0b1c30] mb-3 tracking-tight">
                    Sumber Pendapatan Desa
                  </h3>
                  <p className="text-slate-500 max-w-2xl text-sm sm:text-base">
                    Transparansi asal usul dana desa, baik dari PADes, Transfer Pusat (Dana Desa), maupun Alokasi Dana Daerah.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
                  <div className="h-[300px] sm:h-[380px] bg-[#f8f9ff] rounded-3xl sm:rounded-[40px] p-4 sm:p-8 border border-slate-100 shadow-xl shadow-emerald-900/5">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pendapatanChartData}
                          innerRadius="50%"
                          outerRadius="78%"
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {pendapatanChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value: number) => formatIDR(value)}
                          contentStyle={{
                            borderRadius: '16px',
                            border: 'none',
                            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-4">
                    {pendapatanChartData.map((d, i) => (
                      <div
                        key={i}
                        className="flex flex-wrap items-center justify-between gap-2 p-5 sm:p-6 bg-white rounded-3xl border border-slate-100 hover:border-emerald-200 transition-all shadow-sm"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: COLORS[(i + 2) % COLORS.length] }}
                          ></div>
                          <span className="text-sm font-bold text-[#0b1c30] break-words">{d.name}</span>
                        </div>
                        <span className="text-base sm:text-lg font-black text-emerald-600">{formatIDR(d.value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Belanja */}
            <section className="py-14 sm:py-20 bg-[#f8f9ff]">
              <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
                <div className="flex flex-col items-center text-center mb-10 sm:mb-16">
                  <div className="w-16 h-16 bg-[#154212] text-white rounded-3xl flex items-center justify-center mb-5">
                    <PieChartIcon size={32} />
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-[#0b1c30] mb-3 tracking-tight">
                    Distribusi Belanja Desa
                  </h3>
                  <p className="text-slate-500 max-w-2xl text-sm sm:text-base">
                    Visualisasi pembagian anggaran berdasarkan 5 bidang utama penyelenggaraan dan pembangunan desa.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {chartData.map((d, i) => (
                        <div key={i} className="flex items-center gap-3 bg-white p-4 rounded-2xl border border-slate-100 min-w-0">
                          <div
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: COLORS[i % COLORS.length] }}
                          ></div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-[10px] font-bold text-slate-400 uppercase truncate">{d.name}</span>
                            <span className="text-sm font-black text-[#154212] break-words">{formatIDR(d.value)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="h-[300px] sm:h-[380px] bg-white rounded-3xl sm:rounded-[40px] p-4 sm:p-8 border border-slate-100 shadow-xl shadow-emerald-900/5">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData}
                          innerRadius="50%"
                          outerRadius="78%"
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value: number) => formatIDR(value)}
                          contentStyle={{
                            borderRadius: '16px',
                            border: 'none',
                            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 3: Pembiayaan Summary */}
            <section className="py-14 sm:py-20 bg-white border-y border-slate-100">
               <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
                 <div className="bg-[#0b1c30] rounded-3xl sm:rounded-[40px] p-5 sm:p-10 lg:p-12 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
                    <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 items-center">
                      <div>
                        <h3 className="text-2xl sm:text-3xl font-black mb-4">Pembiayaan Desa (SiLPA)</h3>
                        <p className="text-slate-300 leading-relaxed mb-6 sm:mb-8 text-sm sm:text-base">
                          Pembiayaan desa digunakan untuk menyeimbangkan defisit atau memanfaatkan surplus anggaran tahun sebelumnya.
                          SiLPA (Sisa Lebih Perhitungan Anggaran) dipastikan dikelola kembali untuk kepentingan warga.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                           <div className="bg-white/5 p-5 sm:p-6 rounded-3xl border border-white/10">
                              <span className="text-[10px] font-black text-emerald-400 uppercase block mb-1">Penerimaan Pembiayaan</span>
                              <span className="text-lg sm:text-xl font-black break-words">{formatIDR(totalPenerimaanPembiayaan)}</span>
                           </div>
                           <div className="bg-white/5 p-5 sm:p-6 rounded-3xl border border-white/10">
                              <span className="text-[10px] font-black text-blue-400 uppercase block mb-1">Pengeluaran Pembiayaan</span>
                              <span className="text-lg sm:text-xl font-black break-words">{formatIDR(totalPengeluaranPembiayaan)}</span>
                           </div>
                        </div>
                      </div>
                      <div className="bg-white/5 backdrop-blur-md rounded-3xl sm:rounded-[32px] p-5 sm:p-8 border border-white/10">
                         <div className="space-y-5 sm:space-y-6">
                            <div className="flex flex-wrap justify-between items-end gap-2 border-b border-white/10 pb-4">
                               <span className="text-slate-300 text-xs sm:text-sm">Total Pendapatan + Penerimaan</span>
                               <span className="text-base sm:text-lg font-bold text-emerald-400">{formatIDR(summary.totalPendapatan + totalPenerimaanPembiayaan)}</span>
                            </div>
                            <div className="flex flex-wrap justify-between items-end gap-2 border-b border-white/10 pb-4">
                               <span className="text-slate-300 text-xs sm:text-sm">Total Belanja + Pengeluaran</span>
                               <span className="text-base sm:text-lg font-bold text-red-400">{formatIDR(summary.totalBelanja + totalPengeluaranPembiayaan)}</span>
                            </div>
                            <div className="flex flex-wrap justify-between items-center gap-2 pt-2">
                               <span className="font-black text-lg sm:text-xl">SALDO AKHIR</span>
                               <div className="text-right">
                                  <span className="text-xl sm:text-2xl font-black text-emerald-400 block">
                                    {formatIDR(summary.totalPendapatan + totalPenerimaanPembiayaan - (summary.totalBelanja + totalPengeluaranPembiayaan))}
                                  </span>
                                  <span className="text-[10px] font-bold text-emerald-400/70 uppercase tracking-widest">Balanced &amp; Akuntabel</span>
                               </div>
                            </div>
                         </div>
                      </div>
                    </div>
                 </div>
               </div>
            </section>

            {/* Table Section */}
            <section className="py-14 sm:py-20 bg-white">
              <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 sm:mb-12 gap-4 sm:gap-6">
                  <div>
                    <h3 className="text-2xl font-bold text-[#0b1c30]">Rincian Realisasi Anggaran</h3>
                    <p className="text-slate-500 mt-1 text-sm">Data penggunaan dana secara real-time untuk setiap kegiatan.</p>
                  </div>
                  <select
                    aria-label="Filter bidang anggaran"
                    value={selectedKategori}
                    onChange={(e) => setSelectedKategori(e.target.value === 'all' ? 'all' : parseInt(e.target.value))}
                    className="w-full md:w-auto md:min-w-[250px] px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="all">Semua Bidang</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.namaKategori}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-white rounded-3xl sm:rounded-[40px] border border-slate-100 shadow-2xl shadow-emerald-900/5 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[640px]">
                      <thead>
                        <tr className="border-b border-slate-50 bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          <th className="px-5 sm:px-8 py-5 sm:py-6">Kegiatan</th>
                          <th className="px-5 sm:px-8 py-5 sm:py-6 text-center whitespace-nowrap">Anggaran</th>
                          <th className="px-5 sm:px-8 py-5 sm:py-6 text-center whitespace-nowrap">Realisasi</th>
                          <th className="px-5 sm:px-8 py-5 sm:py-6">Progres Penyerapan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {filteredItems.map((item) => {
                          const anggaran = Number(item.anggaran) || 0;
                          const realisasi = Number(item.realisasi) || 0;
                          const percent = anggaran > 0 ? Math.min(100, Math.max(0, (realisasi / anggaran) * 100)) : 0;
                          return (
                            <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-5 sm:px-8 py-5 sm:py-6">
                                <div className="flex flex-col">
                                  <span className="text-[10px] font-mono text-slate-400 font-bold mb-1">{item.kodeRekening}</span>
                                  <span className="text-sm font-bold text-[#0b1c30]">{item.namaItem}</span>
                                  <span className="text-[10px] font-black text-emerald-600 mt-2 bg-emerald-50 px-2 py-0.5 rounded w-fit uppercase">
                                    {item.sumberDana}
                                  </span>
                                </div>
                              </td>
                              <td className="px-5 sm:px-8 py-5 sm:py-6 text-center font-bold text-slate-500 text-sm whitespace-nowrap">
                                {formatIDR(anggaran)}
                              </td>
                              <td className="px-5 sm:px-8 py-5 sm:py-6 text-center font-black text-[#154212] text-sm whitespace-nowrap">
                                {formatIDR(realisasi)}
                              </td>
                              <td className="px-5 sm:px-8 py-5 sm:py-6 min-w-[200px]">
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between gap-2 text-[10px] font-black">
                                    <span className={percent >= 100 ? 'text-emerald-600' : 'text-slate-500'}>
                                      {percent.toFixed(1)}% Terpakai
                                    </span>
                                    <span className="text-slate-400">{formatIDR(Math.max(0, anggaran - realisasi))} Sisa</span>
                                  </div>
                                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                      className={`h-full transition-all duration-1000 ${
                                        percent >= 100 ? 'bg-emerald-500' : percent > 50 ? 'bg-blue-500' : 'bg-amber-500'
                                      }`}
                                      style={{ width: `${percent}%` }}
                                    ></div>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </section>
          </>
        ) : (
          /* Program Kerja Section */
          <section className="py-14 sm:py-20 bg-[#f8f9ff]">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
              {programKerja.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center text-slate-500 font-semibold">
                  Belum ada data program &amp; proyek desa untuk tahun {currentYear}.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-10">
                  {programKerja.map((program) => (
                    <PublicProgramCard
                      key={program.id}
                      program={program}
                      formatIDR={formatIDR}
                      onOpenDetail={() => setSelectedProgram(program)}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Download Center Section */}
        <section className="py-14 sm:py-20 bg-white border-t border-slate-100">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="bg-[#154212] rounded-3xl sm:rounded-[40px] p-6 sm:p-10 lg:p-12 relative overflow-hidden text-white">
              <div className="absolute inset-0 batik-pattern opacity-10" style={{ backgroundImage: batikPattern }}></div>
              <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8 sm:gap-12">
                <div className="max-w-xl text-center lg:text-left">
                  <h3 className="text-2xl sm:text-3xl font-black mb-4 tracking-tight">Pusat Dokumen Resmi (Download Center)</h3>
                  <p className="text-white/75 text-sm sm:text-base">
                    Dapatkan akses langsung ke dokumen legal desa, laporan cetak APBDes format Siskeudes, serta informasi profil &amp; layanan resmi.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full lg:w-auto">
                  <DownloadCard
                    href={`/print/apbdes?tahun=${currentYear}&status=MURNI`}
                    title={`APBDes Murni ${currentYear}`}
                    size="Cetak PDF"
                    date={`TA ${currentYear}`}
                  />
                  <DownloadCard
                    href={`/print/apbdes?tahun=${currentYear}&status=PERUBAHAN`}
                    title={`APBDes Perubahan ${currentYear}`}
                    size="Cetak PDF"
                    date={`TA ${currentYear}`}
                  />
                  <DownloadCard
                    href="/profil"
                    title={`Profil Desa ${profil?.namaDesa || 'Kediren'}`}
                    size="Halaman Resmi"
                    date="Terbaru"
                  />
                  <DownloadCard
                    href="/layanan"
                    title="Panduan Layanan Desa"
                    size="Direktori"
                    date="Online 24/7"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* GIS Mapping CTA */}
        <section className="py-14 sm:py-20 bg-[#f8f9ff]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 text-center">
            <div className="inline-flex items-center gap-3 px-6 py-2 bg-white rounded-full border border-slate-100 shadow-sm mb-6 sm:mb-8">
              <Navigation size={18} className="text-emerald-500" />
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Peta Spasial</span>
            </div>
            <h3 className="text-2xl sm:text-4xl font-black text-[#0b1c30] mb-5 tracking-tight">Peta Spasial Proyek (GIS)</h3>
            <p className="text-slate-500 max-w-2xl mx-auto text-base sm:text-lg mb-10">
              Pantau lokasi proyek dan sebaran wilayah dusun Desa Kediren secara interaktif melalui sistem pemetaan spasial desa.
            </p>
            <div className="relative max-w-4xl mx-auto h-[280px] sm:h-[400px] bg-slate-200 rounded-3xl sm:rounded-[40px] overflow-hidden border-4 sm:border-8 border-white shadow-2xl flex items-center justify-center group">
              <div className="absolute inset-0 bg-emerald-950/50 backdrop-blur-[2px] flex flex-col items-center justify-center text-white p-6 text-center">
                <Clock size={44} className="mb-3 text-emerald-300" />
                <span className="text-base sm:text-xl font-black uppercase tracking-widest mb-2">
                  Peta Interaktif Perangkat Desa Aktif
                </span>
                <p className="text-xs sm:text-sm text-white/80 max-w-md mb-5">
                  Pemetaan batas dusun, fasilitas umum, dan bidang lahan BPN dikelola melalui Panel GIS Smart Desa.
                </p>
                <Link
                  href="/login"
                  className="px-6 py-2.5 bg-white text-[#154212] rounded-xl text-xs font-black uppercase tracking-wider hover:bg-emerald-50 transition-colors"
                >
                  Masuk Panel GIS
                </Link>
              </div>
              <img
                src="https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=1200&auto=format&fit=crop"
                alt="Peta Desa Kediren"
                className="w-full h-full object-cover grayscale opacity-50"
              />
            </div>
          </div>
        </section>
      </main>

      {/* Program Detail Modal */}
      {selectedProgram && (
        <div
          className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProgram(null);
          }}
        >
          <div className="bg-white rounded-3xl w-full max-w-lg max-h-[90dvh] flex flex-col shadow-2xl overflow-hidden border border-slate-100">
            <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700">
                  Detail Program Desa
                </span>
                <h4 className="text-lg font-black text-[#0b1c30] leading-snug break-words mt-0.5">
                  {selectedProgram.namaProgram}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProgram(null)}
                aria-label="Tutup detail program"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-slate-50 p-4 rounded-2xl">
                  <span className="text-[10px] font-black text-slate-400 uppercase block mb-1">Anggaran</span>
                  <span className="text-base font-black text-[#154212]">{formatIDR(Number(selectedProgram.anggaran || 0))}</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl">
                  <span className="text-[10px] font-black text-slate-400 uppercase block mb-1">Sumber Dana</span>
                  <span className="text-base font-black text-[#0b1c30]">{selectedProgram.sumberDana || 'Dana Desa'}</span>
                </div>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl space-y-1.5">
                <p className="text-[10px] font-black text-slate-400 uppercase">Lokasi &amp; Status</p>
                <p className="font-bold text-[#0b1c30]">{selectedProgram.lokasi || 'Seluruh Wilayah Desa Kediren'}</p>
                <span className="inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800">
                  {selectedProgram.status || 'Berjalan'}
                </span>
              </div>
              {selectedProgram.deskripsi && (
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Keterangan Kegiatan</p>
                  <p className="text-slate-600 leading-relaxed">{selectedProgram.deskripsi}</p>
                </div>
              )}
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2 shrink-0">
              <Link
                href="/lapor"
                className="px-4 py-2.5 bg-emerald-50 text-[#154212] rounded-xl font-bold text-xs hover:bg-emerald-100 transition-colors"
              >
                Beri Masukan / Lapor
              </Link>
              <button
                type="button"
                onClick={() => setSelectedProgram(null)}
                className="px-5 py-2.5 bg-[#154212] text-white rounded-xl font-bold text-xs hover:brightness-110 transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer profil={profil} />
    </div>
  );
}

function DownloadCard({ href, title, size, date }: { href: string; title: string; size: string; date: string }) {
  return (
    <Link
      href={href}
      className="bg-white/10 backdrop-blur-md p-5 sm:p-6 rounded-3xl border border-white/10 hover:bg-white/20 transition-all group block"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-white shrink-0">
            <FileText size={20} />
          </div>
          <div className="min-w-0">
            <h5 className="text-sm font-bold text-white mb-1 truncate">{title}</h5>
            <div className="flex gap-2 text-[10px] font-bold text-white/60">
              <span>{size}</span>
              <span>•</span>
              <span>{date}</span>
            </div>
          </div>
        </div>
        <ArrowDownRight size={20} className="text-white/60 group-hover:text-white transition-colors shrink-0" />
      </div>
    </Link>
  );
}

function PublicProgramCard({ program, formatIDR, onOpenDetail }: any) {
  const [activeStage, setActiveStage] = useState(0);
  const photos = useMemo(() => {
    try {
      return program.fotoProgres ? JSON.parse(program.fotoProgres) : [];
    } catch {
      return [];
    }
  }, [program.fotoProgres]);

  const STAGES = [
    { label: '0%', icon: Activity },
    { label: '50%', icon: Layers },
    { label: '100%', icon: CheckCircle2 },
  ];

  const currentPhoto = photos[activeStage];

  return (
    <div className="bg-white rounded-3xl sm:rounded-[40px] border border-slate-100 shadow-2xl shadow-emerald-900/5 overflow-hidden flex flex-col group hover:-translate-y-1 transition-all duration-300">
      <div className="relative h-60 sm:h-64 overflow-hidden bg-slate-100">
        {currentPhoto ? (
          <img
            src={currentPhoto}
            alt={program.namaProgram}
            className="w-full h-full object-cover transition-all duration-700"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-3 p-4 text-center">
            <MapPin size={40} className="opacity-30" />
            <span className="text-[10px] font-black uppercase tracking-[0.15em]">Foto Tahap ini belum tersedia</span>
          </div>
        )}

        {/* Stage Selector Overlay */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 max-w-[calc(100%-1.5rem)] flex gap-1.5 bg-black/50 backdrop-blur-md p-1 rounded-full border border-white/20">
          {STAGES.map((s, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveStage(idx)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase transition-all whitespace-nowrap cursor-pointer ${
                activeStage === idx ? 'bg-white text-[#154212]' : 'text-white/75 hover:text-white'
              }`}
            >
              <s.icon size={11} /> {s.label}
            </button>
          ))}
        </div>

        <div className="absolute top-4 left-4">
          <span
            className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg ${
              program.status === 'Selesai'
                ? 'bg-[#bcf0ae] text-[#154212]'
                : program.status === 'Berjalan'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-amber-100 text-amber-700'
            }`}
          >
            {program.status}
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-8 flex flex-col flex-1">
        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
          <MapPin size={12} className="text-emerald-500 shrink-0" />
          <span className="truncate">{program.lokasi || 'Seluruh Wilayah Desa'}</span>
        </div>
        <h4 className="text-lg sm:text-xl font-bold text-[#0b1c30] mb-5 leading-tight group-hover:text-[#154212] transition-colors">
          {program.namaProgram}
        </h4>

        <div className="mt-auto space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-slate-50 p-3.5 rounded-2xl">
              <span className="text-[9px] font-black text-slate-400 uppercase block mb-1">Anggaran</span>
              <span className="text-sm font-black text-[#154212] break-words">{formatIDR(Number(program.anggaran))}</span>
            </div>
            <div className="bg-slate-50 p-3.5 rounded-2xl">
              <span className="text-[9px] font-black text-slate-400 uppercase block mb-1">Sumber Dana</span>
              <span className="text-sm font-black text-[#0b1c30] break-words">{program.sumberDana || 'DD'}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenDetail}
            className="w-full py-3.5 bg-[#f8f9ff] text-[#154212] rounded-2xl text-[11px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#154212] hover:text-white transition-all group/btn cursor-pointer"
          >
            Detail Laporan <ChevronRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}
