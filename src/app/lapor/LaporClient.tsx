'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Swal from 'sweetalert2';
import {
  Megaphone,
  Send,
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Loader2,
  AlertTriangle,
  MessageSquareText,
} from 'lucide-react';
import { createLaporanWarga, trackLaporanByKode } from '@/app/actions/lapor';

const KATEGORI_LIST = [
  'Infrastruktur & Jalan',
  'Pelayanan Administrasi',
  'Sosial & Bansos',
  'Keamanan & Ketertiban',
  'Kebersihan & Lingkungan',
  'Aspirasi & Usulan Pembangunan',
];

export default function LaporClient({
  recentPublic,
  initialNik,
  initialNama,
}: {
  recentPublic: any[];
  initialNik?: string;
  initialNama?: string;
}) {
  const [activeTab, setActiveTab] = useState<'kirim' | 'lacak'>('kirim');
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [pelaporNama, setPelaporNama] = useState(initialNama || '');
  const [pelaporNik, setPelaporNik] = useState(initialNik || '');
  const [pelaporHp, setPelaporHp] = useState('');
  const [kategori, setKategori] = useState(KATEGORI_LIST[0]);
  const [prioritas, setPrioritas] = useState('Normal');
  const [judul, setJudul] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [dusun, setDusun] = useState('');
  const [rt, setRt] = useState('');
  const [isiLaporan, setIsiLaporan] = useState('');
  const [createdTicket, setCreatedTicket] = useState<string | null>(null);

  // Track states
  const [kodeCari, setKodeCari] = useState('');
  const [tracking, setTracking] = useState(false);
  const [trackedResult, setTrackedResult] = useState<any | null | undefined>(undefined);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await createLaporanWarga({
        pelaporNama,
        pelaporNik,
        pelaporHp,
        kategori,
        prioritas,
        judul,
        lokasi,
        dusun,
        rt,
        isiLaporan,
      });

      if (!res.success) {
        Swal.fire({ icon: 'error', title: 'Gagal Mengirim', text: res.error, confirmButtonColor: '#B8502A' });
        return;
      }

      setCreatedTicket(res.kodeTiket || null);
      setJudul('');
      setLokasi('');
      setIsiLaporan('');

      Swal.fire({
        icon: 'success',
        title: 'Laporan Terkirim!',
        html: `Simpan kode tiket Anda untuk pelacakan:<br/><strong style="font-size:18px;color:#1B4332">${res.kodeTiket}</strong>`,
        confirmButtonColor: '#1B4332',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kodeCari.trim()) return;
    setTracking(true);
    try {
      const res = await trackLaporanByKode(kodeCari);
      setTrackedResult(res);
    } finally {
      setTracking(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-20 space-y-8">
      {/* Hero Banner */}
      <section className="rounded-3xl bg-[#1B4332] text-[#FFFDF8] p-5 sm:p-10 border border-[#2D6A4F] shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C68B2C]/25 border border-[#E8B85C]/40 text-[#FBF3E0] text-xs font-bold">
              <Megaphone size={14} className="text-[#E8B85C]" /> LAPOR! Smart Desa Kediren
            </span>
            <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
              Layanan Aspirasi &amp; Pengaduan Warga Online
            </h1>
            <p className="text-sm text-[#D8E8DF]/90 leading-relaxed">
              Laporkan kerusakan jalan, lampu penerangan, kendala pelayanan, maupun usulan pembangunan desa. Setiap laporan terhubung langsung ke dashboard perangkat desa &amp; mendapat kode tiket pelacakan.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:inline-flex p-1.5 rounded-2xl bg-black/25 border border-white/15 shrink-0 w-full sm:w-auto self-stretch sm:self-start gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('kirim')}
              className={`px-3 sm:px-4 py-2.5 min-h-[40px] rounded-xl text-xs font-bold transition-colors cursor-pointer text-center ${
                activeTab === 'kirim'
                  ? 'bg-[#FFFDF8] text-[#1B4332]'
                  : 'text-[#D8E8DF] hover:text-white'
              }`}
            >
              Tulis Laporan Baru
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('lacak')}
              className={`px-3 sm:px-4 py-2.5 min-h-[40px] rounded-xl text-xs font-bold transition-colors cursor-pointer text-center ${
                activeTab === 'lacak'
                  ? 'bg-[#FFFDF8] text-[#1B4332]'
                  : 'text-[#D8E8DF] hover:text-white'
              }`}
            >
              Lacak Kode Tiket
            </button>
          </div>
        </div>
      </section>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Main Form or Tracker */}
        <div className="lg:col-span-7">
          {activeTab === 'kirim' ? (
            <form
              onSubmit={handleSubmit}
              className="bg-[#FFFDF8] p-5 sm:p-8 rounded-3xl border border-[#E3DAC8] shadow-sm space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE5D8] pb-4">
                <h2 className="font-serif text-lg font-bold text-[#26201B]">Formulir Laporan Warga</h2>
                <span className="text-[11px] font-bold text-[#2D6A4F] inline-flex items-center gap-1">
                  <ShieldCheck size={14} /> Terenkripsi Neon DB
                </span>
              </div>

              {createdTicket && (
                <div className="p-4 rounded-2xl bg-[#E6F0EA] border border-[#2D6A4F]/30 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#1B4332]">Laporan terakhir tercatat dengan tiket:</p>
                    <p className="font-mono text-base font-extrabold text-[#1B4332]">{createdTicket}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setKodeCari(createdTicket);
                      setActiveTab('lacak');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold cursor-pointer"
                  >
                    Lacak Sekarang
                  </button>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#6B6156] mb-1.5">
                    Nama Pelapor <span className="text-[#B8502A]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={pelaporNama}
                    onChange={(e) => setPelaporNama(e.target.value)}
                    placeholder="Nama lengkap Anda"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold text-[#26201B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#6B6156] mb-1.5">
                    No. WhatsApp / HP
                  </label>
                  <input
                    type="text"
                    value={pelaporHp}
                    onChange={(e) => setPelaporHp(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold text-[#26201B]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#6B6156] mb-1.5">NIK (Opsional)</label>
                  <input
                    type="text"
                    maxLength={16}
                    value={pelaporNik}
                    onChange={(e) => setPelaporNik(e.target.value)}
                    placeholder="16 digit NIK"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-mono text-[#26201B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#6B6156] mb-1.5">Kategori</label>
                  <select
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-bold text-[#26201B]"
                  >
                    {KATEGORI_LIST.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#6B6156] mb-1.5">Prioritas</label>
                  <select
                    value={prioritas}
                    onChange={(e) => setPrioritas(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-bold text-[#26201B]"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Mendesak">Mendesak / Darurat</option>
                    <option value="Rendah">Usulan / Saran</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B6156] mb-1.5">
                  Judul Laporan <span className="text-[#B8502A]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  placeholder="Contoh: Lampu PJU mati di perempatan Dusun Krajan"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold text-[#26201B]"
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="sm:col-span-1">
                  <label className="block text-xs font-bold text-[#6B6156] mb-1.5">Dusun</label>
                  <input
                    type="text"
                    value={dusun}
                    onChange={(e) => setDusun(e.target.value)}
                    placeholder="Krajan / Kediren / dll"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold text-[#26201B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#6B6156] mb-1.5">RT / RW</label>
                  <input
                    type="text"
                    value={rt}
                    onChange={(e) => setRt(e.target.value)}
                    placeholder="RT 01 / RW 01"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold text-[#26201B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#6B6156] mb-1.5">Detail Lokasi</label>
                  <input
                    type="text"
                    value={lokasi}
                    onChange={(e) => setLokasi(e.target.value)}
                    placeholder="Dekat Balai / Masjid"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold text-[#26201B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B6156] mb-1.5">
                  Uraian Lengkap Laporan <span className="text-[#B8502A]">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={isiLaporan}
                  onChange={(e) => setIsiLaporan(e.target.value)}
                  placeholder="Jelaskan kondisi kejadian, waktu, dan harapan tindak lanjut dari Pemerintah Desa..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-medium text-[#26201B]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={15} />}
                {submitting ? 'Mengirim Laporan...' : 'Kirim Laporan ke Pemerintah Desa'}
              </button>
            </form>
          ) : (
            <div className="bg-[#FFFDF8] p-5 sm:p-8 rounded-3xl border border-[#E3DAC8] shadow-sm space-y-5">
              <h2 className="font-serif text-lg font-bold text-[#26201B]">
                Lacak Status Tiket Pengaduan
              </h2>
              <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B7F72]" />
                  <input
                    type="text"
                    value={kodeCari}
                    onChange={(e) => setKodeCari(e.target.value)}
                    placeholder="Masukkan kode tiket, contoh: LPR-2026-1234"
                    aria-label="Kode tiket pengaduan"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-mono font-bold text-[#26201B]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={tracking}
                  className="px-5 py-3 min-h-[42px] rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0 w-full sm:w-auto"
                >
                  {tracking ? <Loader2 size={15} className="animate-spin" /> : 'Lacak'}
                </button>
              </form>

              {trackedResult === null && (
                <div className="p-4 sm:p-5 rounded-2xl bg-[#FAEDE7] border border-[#B8502A]/25 text-xs font-bold text-[#B8502A] flex items-center gap-2">
                  <AlertTriangle size={16} className="shrink-0" /> Kode tiket tidak ditemukan. Periksa kembali penulisan kode Anda.
                </div>
              )}

              {trackedResult && (
                <div className="p-5 rounded-2xl bg-[#F6F2EA] border border-[#E3DAC8] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-extrabold text-[#1B4332]">
                      {trackedResult.kodeTiket}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#1B4332] text-[#FFFDF8] text-[10px] font-bold">
                      {trackedResult.status}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-[#26201B]">{trackedResult.judul}</h3>
                  <p className="text-xs text-[#6B6156] leading-relaxed">{trackedResult.isiLaporan}</p>
                  {trackedResult.tanggapanAdmin ? (
                    <div className="p-4 rounded-xl bg-[#E6F0EA] border border-[#2D6A4F]/30 space-y-1">
                      <p className="text-[11px] font-extrabold text-[#1B4332] flex items-center gap-1.5">
                        <CheckCircle2 size={13} /> Tanggapan Resmi ({trackedResult.ditanganiOleh || 'Perangkat Desa'})
                      </p>
                      <p className="text-xs text-[#26201B]">{trackedResult.tanggapanAdmin}</p>
                    </div>
                  ) : (
                    <p className="text-xs text-[#9A6714] font-semibold">
                      Laporan sedang dalam antrean verifikasi perangkat desa.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Recent Public Reports Transparency Feed */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#FFFDF8] p-5 sm:p-6 rounded-3xl border border-[#E3DAC8] shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE5D8] pb-3">
              <h3 className="font-serif font-bold text-[#26201B] text-base flex items-center gap-2">
                <MessageSquareText size={18} className="text-[#C68B2C]" />
                Laporan Warga Terbaru
              </h3>
              <span className="text-[10px] font-bold text-[#6B6156] uppercase">Transparansi</span>
            </div>

            {recentPublic.length === 0 ? (
              <p className="text-xs text-[#6B6156] py-6 text-center">
                Belum ada laporan warga masuk. Jadilah warga pertama yang menyampaikan aspirasi!
              </p>
            ) : (
              <div className="space-y-3">
                {recentPublic.map((r) => (
                  <div
                    key={r.id}
                    className="p-4 rounded-2xl bg-[#F6F2EA] border border-[#E3DAC8] space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold text-[#1B4332] break-words">
                        {r.kodeTiket} · {r.kategori}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          r.status === 'Selesai'
                            ? 'bg-[#E6F0EA] text-[#1B4332]'
                            : r.status === 'Diproses'
                              ? 'bg-[#FBF3E0] text-[#9A6714]'
                              : 'bg-[#FAEDE7] text-[#B8502A]'
                        }`}
                      >
                        {r.status}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-[#26201B]">{r.judul}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#6B6156]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={11} className="shrink-0" /> {r.dusun || r.lokasi || 'Desa Kediren'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock size={11} className="shrink-0" /> {new Date(r.createdAt).toLocaleDateString('id-ID')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-[#ECE5D8] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#6B6156]">Butuh surat resmi?</span>
              <Link href="/login?tab=warga" className="font-bold text-[#1B4332] hover:underline">
                Masuk Portal Warga →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
