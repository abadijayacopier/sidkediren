'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import Swal from 'sweetalert2';
import {
  Sprout,
  Users,
  Home,
  Wallet,
  Megaphone,
  FileText,
  LogOut,
  Plus,
  Trash2,
  Search,
  MapPin,
  ArrowUpRight,
  ArrowDownRight,
  X,
  Check,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react';
import { saveKeuanganKas, deleteKeuanganKas } from '@/app/actions/keuangan';
import { respondLaporanWarga } from '@/app/actions/lapor';

interface KeluargaItem {
  noKk: string;
  kepalaNama: string;
  dusun: string;
  rt: string;
  rw: string;
  alamat: string;
  jumlahAnggota: number;
  anggota: {
    nik: string;
    namaLengkap: string;
    jenisKelamin: string | null;
    statusDalamKeluarga: string | null;
    pekerjaan: string | null;
  }[];
}

interface KasItem {
  id: number;
  unitKas: string;
  wilayahLabel: string;
  kodeRekening: string;
  tanggal: string;
  jenis: 'MASUK' | 'KELUAR';
  kategori: string;
  uraian: string;
  nominal: number;
  sumberDana: string;
  petugas: string;
}

interface LaporanItem {
  id: number;
  kodeTiket: string;
  pelaporNama: string;
  pelaporHp: string;
  kategori: string;
  judul: string;
  isiLaporan: string;
  lokasi: string;
  dusun: string;
  rt: string;
  status: string;
  prioritas: string;
  tanggapanAdmin: string;
  createdAt: string;
}

interface PermohonanItem {
  id: string;
  status: string;
  keperluan: string;
  tanggalAjuan: string;
  namaSurat: string;
  kodeSurat: string;
  pemohonNama: string;
  pemohonNik: string;
}

const formatRupiah = (n: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n);

export default function RtWorkspaceClient({
  userName,
  userRole,
  scopeLabel,
  canAccessAdmin,
  totalWarga,
  keluargaList,
  kasRtList,
  laporanList,
  permohonanList,
}: {
  userName: string;
  userRole: string;
  scopeLabel: string;
  canAccessAdmin: boolean;
  totalWarga: number;
  keluargaList: KeluargaItem[];
  kasRtList: KasItem[];
  laporanList: LaporanItem[];
  permohonanList: PermohonanItem[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'warga' | 'kas' | 'laporan'>('warga');
  const [searchKk, setSearchKk] = useState('');

  // Modal Kas RT
  const [showKasModal, setShowKasModal] = useState(false);
  const [kasJenis, setKasJenis] = useState<'MASUK' | 'KELUAR'>('MASUK');
  const [kasTanggal, setKasTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [kasKategori, setKasKategori] = useState('Iuran Kas RT / Jimpitan');
  const [kasUraian, setKasUraian] = useState('');
  const [kasNominal, setKasNominal] = useState('');
  const [kasWilayah, setKasWilayah] = useState(scopeLabel);
  const [savingKas, setSavingKas] = useState(false);

  // Modal Tanggapan Laporan
  const [selectedLaporan, setSelectedLaporan] = useState<LaporanItem | null>(null);
  const [tanggapanText, setTanggapanText] = useState('');
  const [tanggapanStatus, setTanggapanStatus] = useState('Diproses');
  const [savingTanggapan, setSavingTanggapan] = useState(false);
  const [deletingKasId, setDeletingKasId] = useState<number | null>(null);

  React.useEffect(() => {
    if (!showKasModal && !selectedLaporan) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowKasModal(false);
        setSelectedLaporan(null);
      }
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [showKasModal, selectedLaporan]);

  const filteredKeluarga = useMemo(() => {
    const q = searchKk.trim().toLowerCase();
    if (!q) return keluargaList;
    return keluargaList.filter(
      (kk) =>
        kk.noKk.toLowerCase().includes(q) ||
        kk.kepalaNama.toLowerCase().includes(q) ||
        kk.dusun.toLowerCase().includes(q) ||
        kk.anggota.some(
          (a) =>
            a.namaLengkap.toLowerCase().includes(q) || a.nik.toLowerCase().includes(q)
        )
    );
  }, [keluargaList, searchKk]);

  const kasSummary = useMemo(() => {
    let masuk = 0;
    let keluar = 0;
    for (const k of kasRtList) {
      if (k.jenis === 'MASUK') masuk += k.nominal;
      else keluar += k.nominal;
    }
    return { masuk, keluar, saldo: masuk - keluar };
  }, [kasRtList]);

  const laporanAktif = laporanList.filter(
    (l) => l.status === 'Menunggu' || l.status === 'Diproses'
  ).length;

  const handleSaveKas = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingKas(true);
    try {
      const res = await saveKeuanganKas({
        unitKas: 'RT',
        wilayahLabel: kasWilayah || scopeLabel,
        tanggal: kasTanggal,
        jenis: kasJenis,
        kategori: kasKategori,
        uraian: kasUraian,
        nominal: Number(kasNominal),
        sumberDana: kasJenis === 'MASUK' ? 'Swadaya / Iuran Warga RT' : 'Kas RT',
      });
      if (!res.success) {
        Swal.fire('Gagal', res.error || 'Gagal menyimpan transaksi Kas RT.', 'error');
        return;
      }
      setShowKasModal(false);
      setKasUraian('');
      setKasNominal('');
      Swal.fire({
        icon: 'success',
        title: 'Transaksi Kas RT Tercatat',
        timer: 1400,
        showConfirmButton: false,
      });
      router.refresh();
    } finally {
      setSavingKas(false);
    }
  };

  const handleDeleteKas = async (id: number) => {
    if (deletingKasId !== null) return;
    const ok = await Swal.fire({
      title: 'Hapus Transaksi Kas RT?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#B8502A',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
    });
    if (!ok.isConfirmed) return;
    setDeletingKasId(id);
    try {
      await deleteKeuanganKas(id);
      router.refresh();
    } finally {
      setDeletingKasId(null);
    }
  };

  const handleSaveTanggapan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLaporan) return;
    setSavingTanggapan(true);
    try {
      const res = await respondLaporanWarga({
        id: selectedLaporan.id,
        status: tanggapanStatus,
        tanggapanAdmin: tanggapanText,
      });
      if (!res.success) {
        Swal.fire('Gagal', res.error || 'Tidak dapat menyimpan tanggapan.', 'error');
        return;
      }
      setSelectedLaporan(null);
      setTanggapanText('');
      Swal.fire({
        icon: 'success',
        title: 'Tanggapan RT/Kasun Disimpan',
        timer: 1400,
        showConfirmButton: false,
      });
      router.refresh();
    } finally {
      setSavingTanggapan(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F2EA] text-[#26201B]">
      {/* Top Navbar */}
      <header className="bg-[#1B4332] text-[#FFFDF8] border-b border-[#275A44] sticky top-0 z-20 shadow-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#C68B2C] text-[#FFFDF8] flex items-center justify-center shrink-0">
              <Sprout size={19} />
            </div>
            <div className="min-w-0">
              <p className="font-serif font-bold text-sm sm:text-base leading-none truncate">
                Workspace RT &amp; Kepala Dusun
              </p>
              <p className="text-[11px] text-[#E8B85C] font-semibold mt-0.5 truncate">
                {userName} · {userRole}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {canAccessAdmin && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-[#FFFDF8] transition-colors"
              >
                <ShieldCheck size={14} />
                Panel Admin
              </Link>
            )}
            <Link
              href="/"
              className="hidden sm:inline-flex px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-[#D8E8DF] transition-colors"
            >
              Web Desa
            </Link>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: '/login?tab=rt' })}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#B8502A] hover:bg-[#9C3F1E] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <LogOut size={14} />
              Keluar
            </button>
          </div>
        </div>
        {/* Mobile quick navigation strip */}
        <div className="sm:hidden border-t border-white/10 px-4 py-2 flex items-center gap-2 bg-[#143326]">
          {canAccessAdmin && (
            <Link
              href="/admin"
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white/10 text-[11px] font-bold text-[#FFFDF8]"
            >
              <ShieldCheck size={13} />
              Panel Admin
            </Link>
          )}
          <Link
            href="/"
            className="flex-1 inline-flex items-center justify-center py-2 px-3 rounded-xl bg-white/10 text-[11px] font-bold text-[#D8E8DF]"
          >
            Web Desa
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-7 space-y-6">
        {/* Wilayah Scope Banner */}
        <section className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#E6F0EA] text-[#1B4332] flex items-center justify-center shrink-0">
              <MapPin size={22} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#2D6A4F]">
                Wilayah Tugas Aktif
              </span>
              <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#26201B]">
                {scopeLabel}
              </h1>
              <p className="text-xs text-[#6B6156] mt-0.5">
                Terintegrasi langsung ke Database Neon Desa Kediren — data Kas RT dan tindak lanjut
                laporan warga otomatis tersinkron ke Balai Desa.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowKasModal(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] text-xs font-bold shadow-sm transition-colors cursor-pointer shrink-0"
          >
            <Plus size={16} />
            Catat Kas RT
          </button>
        </section>

        {/* KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#FFFDF8] p-5 rounded-3xl border border-[#E3DAC8] shadow-sm">
            <div className="flex items-center justify-between text-[#2D6A4F] mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B6156]">
                Total Warga
              </span>
              <Users size={18} />
            </div>
            <p className="text-2xl font-extrabold text-[#26201B]">{totalWarga}</p>
            <p className="text-[11px] text-[#8B7F72] mt-0.5">Jiwa aktif tercatat</p>
          </div>

          <div className="bg-[#FFFDF8] p-5 rounded-3xl border border-[#E3DAC8] shadow-sm">
            <div className="flex items-center justify-between text-[#1B4332] mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B6156]">
                Kepala Keluarga
              </span>
              <Home size={18} />
            </div>
            <p className="text-2xl font-extrabold text-[#26201B]">{keluargaList.length}</p>
            <p className="text-[11px] text-[#8B7F72] mt-0.5">Kartu Keluarga (KK)</p>
          </div>

          <div className="bg-[#FFFDF8] p-4 sm:p-5 rounded-3xl border border-[#E3DAC8] shadow-sm min-w-0">
            <div className="flex items-center justify-between text-[#C68B2C] mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B6156]">
                Saldo Kas RT
              </span>
              <Wallet size={18} className="shrink-0" />
            </div>
            <p className="text-base sm:text-xl lg:text-2xl font-extrabold text-[#1B4332] break-words leading-snug">
              {formatRupiah(kasSummary.saldo)}
            </p>
            <p className="text-[11px] text-[#8B7F72] mt-0.5">{kasRtList.length} transaksi</p>
          </div>

          <div className="bg-[#FFFDF8] p-4 sm:p-5 rounded-3xl border border-[#E3DAC8] shadow-sm min-w-0">
            <div className="flex items-center justify-between text-[#B8502A] mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B6156]">
                Laporan Aktif
              </span>
              <Megaphone size={18} className="shrink-0" />
            </div>
            <p className="text-2xl font-extrabold text-[#B8502A]">{laporanAktif}</p>
            <p className="text-[11px] text-[#8B7F72] mt-0.5">Menunggu / diproses</p>
          </div>
        </section>

        {/* Tabs Navigation */}
        <div className="flex flex-wrap gap-2 p-1.5 bg-[#FFFDF8] rounded-2xl border border-[#E3DAC8] w-full sm:w-fit">
          {[
            { id: 'warga' as const, label: `Warga & KK (${keluargaList.length})`, icon: <Users size={15} /> },
            { id: 'kas' as const, label: `Buku Kas RT (${kasRtList.length})`, icon: <Wallet size={15} /> },
            { id: 'laporan' as const, label: `Laporan & Surat (${laporanList.length})`, icon: <Megaphone size={15} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#1B4332] text-[#FFFDF8] shadow-sm'
                  : 'text-[#6B6156] hover:bg-[#F6F2EA] hover:text-[#1B4332]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* TAB 1: Warga & KK Wilayah */}
        {activeTab === 'warga' && (
          <section className="space-y-4">
            <div className="relative max-w-md">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B7F72]"
              />
              <input
                type="text"
                value={searchKk}
                onChange={(e) => setSearchKk(e.target.value)}
                placeholder="Cari No. KK, nama kepala keluarga, atau NIK..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#E3DAC8] text-xs font-semibold text-[#26201B] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25"
              />
            </div>

            {filteredKeluarga.length === 0 ? (
              <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] p-12 text-center text-sm text-[#6B6156]">
                Belum ada data Kartu Keluarga di cakupan wilayah ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredKeluarga.map((kk) => (
                  <div
                    key={kk.noKk}
                    className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] p-5 shadow-sm hover:border-[#2D6A4F] transition-all space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-mono font-bold text-[#2D6A4F] break-all">{kk.noKk}</p>
                        <h3 className="font-bold text-sm text-[#26201B] mt-0.5 break-words">{kk.kepalaNama}</h3>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#E6F0EA] text-[#1B4332] text-[10px] font-extrabold shrink-0">
                        {kk.jumlahAnggota} Jiwa
                      </span>
                    </div>
                    <p className="text-xs text-[#6B6156]">
                      Dusun {kk.dusun} · RT {kk.rt}/RW {kk.rw}
                    </p>
                    <div className="pt-2 border-t border-[#ECE5D8] flex flex-wrap gap-1">
                      {kk.anggota.slice(0, 4).map((a) => (
                        <span
                          key={a.nik}
                          className="px-2 py-0.5 rounded-md bg-[#F6F2EA] text-[#26201B] text-[10px] font-semibold"
                        >
                          {a.namaLengkap}
                        </span>
                      ))}
                      {kk.anggota.length > 4 && (
                        <span className="px-2 py-0.5 rounded-md bg-[#FBF3E0] text-[#9A6714] text-[10px] font-bold">
                          +{kk.anggota.length - 4} lainnya
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: Buku Kas RT */}
        {activeTab === 'kas' && (
          <section className="space-y-4">
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="bg-[#FFFDF8] rounded-2xl border border-[#E3DAC8] p-4">
                <p className="text-[11px] font-bold uppercase text-[#6B6156]">Total Pemasukan RT</p>
                <p className="text-lg sm:text-xl font-extrabold text-[#1B4332] mt-1 break-words">
                  {formatRupiah(kasSummary.masuk)}
                </p>
              </div>
              <div className="bg-[#FFFDF8] rounded-2xl border border-[#E3DAC8] p-4">
                <p className="text-[11px] font-bold uppercase text-[#6B6156]">
                  Total Pengeluaran RT
                </p>
                <p className="text-lg sm:text-xl font-extrabold text-[#B8502A] mt-1 break-words">
                  {formatRupiah(kasSummary.keluar)}
                </p>
              </div>
              <div className="bg-[#1B4332] rounded-2xl p-4 text-[#FFFDF8]">
                <p className="text-[11px] font-bold uppercase text-[#E8B85C]">Saldo Kas RT Saat Ini</p>
                <p className="text-lg sm:text-xl font-extrabold mt-1 break-words">{formatRupiah(kasSummary.saldo)}</p>
              </div>
            </div>

            {kasRtList.length === 0 ? (
              <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] p-12 text-center space-y-3">
                <p className="text-sm font-bold text-[#26201B]">Belum ada catatan Kas RT</p>
                <button
                  type="button"
                  onClick={() => setShowKasModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold cursor-pointer"
                >
                  <Plus size={14} /> Catat Transaksi Pertama
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {kasRtList.map((k) => (
                  <div
                    key={k.id}
                    className="bg-[#FFFDF8] rounded-2xl border border-[#E3DAC8] p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          k.jenis === 'MASUK'
                            ? 'bg-[#E6F0EA] text-[#1B4332]'
                            : 'bg-[#FAEDE7] text-[#B8502A]'
                        }`}
                      >
                        {k.jenis === 'MASUK' ? (
                          <ArrowDownRight size={18} />
                        ) : (
                          <ArrowUpRight size={18} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#26201B] break-words">{k.uraian}</p>
                        <p className="text-[11px] text-[#6B6156] mt-0.5 break-words">
                          {k.kategori} · {k.wilayahLabel}
                        </p>
                        <p className="text-[10px] text-[#8B7F72] mt-1">
                          {new Date(k.tanggal).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}{' '}
                          · Petugas: {k.petugas}
                        </p>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#ECE5D8] shrink-0">
                      <p
                        className={`text-sm font-extrabold ${
                          k.jenis === 'MASUK' ? 'text-[#1B4332]' : 'text-[#B8502A]'
                        }`}
                      >
                        {k.jenis === 'MASUK' ? '+' : '-'} {formatRupiah(k.nominal)}
                      </p>
                      <button
                        type="button"
                        disabled={deletingKasId === k.id}
                        onClick={() => handleDeleteKas(k.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-[#B8502A] hover:bg-[#FAEDE7] cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 size={13} /> {deletingKasId === k.id ? 'Menghapus...' : 'Hapus'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 3: Laporan Warga & Antrean Surat */}
        {activeTab === 'laporan' && (
          <section className="grid lg:grid-cols-2 gap-6">
            {/* Laporan Warga */}
            <div className="space-y-3">
              <h2 className="font-serif text-lg font-bold text-[#26201B] flex items-center gap-2">
                <Megaphone size={18} className="text-[#B8502A]" />
                Laporan &amp; Aspirasi Warga
              </h2>
              {laporanList.length === 0 ? (
                <div className="bg-[#FFFDF8] p-8 rounded-3xl border border-[#E3DAC8] text-center text-xs text-[#6B6156]">
                  Belum ada laporan warga masuk.
                </div>
              ) : (
                <div className="space-y-3">
                  {laporanList.map((l) => (
                    <div
                      key={l.id}
                      className="bg-[#FFFDF8] p-5 rounded-2xl border border-[#E3DAC8] shadow-sm space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="font-mono text-[10px] font-bold text-[#9A6714] bg-[#FBF3E0] px-2 py-0.5 rounded">
                            {l.kodeTiket}
                          </span>
                          <h3 className="font-bold text-sm text-[#26201B] mt-1 break-words">{l.judul}</h3>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                            l.status === 'Selesai'
                              ? 'bg-[#E6F0EA] text-[#1B4332]'
                              : l.status === 'Diproses'
                                ? 'bg-[#FBF3E0] text-[#9A6714]'
                                : 'bg-[#FAEDE7] text-[#B8502A]'
                          }`}
                        >
                          {l.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#6B6156] leading-relaxed">{l.isiLaporan}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#ECE5D8] text-[11px] text-[#8B7F72]">
                        <span>
                          Pelapor: <strong className="text-[#26201B]">{l.pelaporNama}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLaporan(l);
                            setTanggapanText(l.tanggapanAdmin || '');
                            setTanggapanStatus(l.status === 'Menunggu' ? 'Diproses' : l.status);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#E6F0EA] hover:bg-[#1B4332] text-[#1B4332] hover:text-white font-bold transition-colors cursor-pointer"
                        >
                          <MessageSquare size={12} /> Tanggapi
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Permohonan Surat Warga */}
            <div className="space-y-3">
              <h2 className="font-serif text-lg font-bold text-[#26201B] flex items-center gap-2">
                <FileText size={18} className="text-[#1B4332]" />
                Pengajuan Surat Warga Terbaru
              </h2>
              {permohonanList.length === 0 ? (
                <div className="bg-[#FFFDF8] p-8 rounded-3xl border border-[#E3DAC8] text-center text-xs text-[#6B6156]">
                  Belum ada pengajuan surat mandiri.
                </div>
              ) : (
                <div className="space-y-3">
                  {permohonanList.map((p) => (
                    <div
                      key={p.id}
                      className="bg-[#FFFDF8] p-5 rounded-2xl border border-[#E3DAC8] shadow-sm space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#1B4332]">{p.namaSurat}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FBF3E0] text-[#9A6714] text-[10px] font-bold shrink-0">
                          {p.status}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[#26201B] break-words">
                        {p.pemohonNama}{' '}
                        <span className="font-mono text-[10px] text-[#8B7F72]">
                          ({p.pemohonNik})
                        </span>
                      </p>
                      <p className="text-[11px] text-[#6B6156]">Keperluan: {p.keperluan}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Modal Tambah Kas RT */}
      {showKasModal && (
        <div
          className="fixed inset-0 bg-[#122E22]/55 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowKasModal(false);
          }}
        >
          <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-2xl w-full max-w-md max-h-[90dvh] flex flex-col overflow-hidden">
            <div className="px-5 sm:px-6 py-4 bg-[#1B4332] text-[#FFFDF8] flex items-center justify-between shrink-0">
              <h3 className="font-serif text-base font-bold">Catat Transaksi Kas RT</h3>
              <button
                type="button"
                onClick={() => setShowKasModal(false)}
                aria-label="Tutup form Kas RT"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#D8E8DF] hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveKas} className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setKasJenis('MASUK')}
                  className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    kasJenis === 'MASUK'
                      ? 'bg-[#1B4332] text-white border-[#1B4332]'
                      : 'bg-[#F6F2EA] text-[#6B6156] border-[#E3DAC8]'
                  }`}
                >
                  Pemasukan (+)
                </button>
                <button
                  type="button"
                  onClick={() => setKasJenis('KELUAR')}
                  className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    kasJenis === 'KELUAR'
                      ? 'bg-[#B8502A] text-white border-[#B8502A]'
                      : 'bg-[#F6F2EA] text-[#6B6156] border-[#E3DAC8]'
                  }`}
                >
                  Pengeluaran (-)
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B6156] mb-1">Tanggal</label>
                <input
                  type="date"
                  value={kasTanggal}
                  onChange={(e) => setKasTanggal(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B6156] mb-1">
                  Wilayah RT / Dusun
                </label>
                <input
                  type="text"
                  value={kasWilayah}
                  onChange={(e) => setKasWilayah(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B6156] mb-1">Kategori</label>
                <input
                  type="text"
                  value={kasKategori}
                  onChange={(e) => setKasKategori(e.target.value)}
                  required
                  placeholder="Contoh: Jimpitan, Kerja Bakti, Sosial"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B6156] mb-1">Uraian</label>
                <input
                  type="text"
                  value={kasUraian}
                  onChange={(e) => setKasUraian(e.target.value)}
                  required
                  placeholder="Contoh: Iuran jimpitan warga bulan berjalan"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B6156] mb-1">Nominal (Rp)</label>
                <input
                  type="number"
                  min={1}
                  value={kasNominal}
                  onChange={(e) => setKasNominal(e.target.value)}
                  required
                  placeholder="150000"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-bold"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowKasModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-[#6B6156] hover:bg-[#F6F2EA] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingKas}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  <Check size={14} /> {savingKas ? 'Menyimpan...' : 'Simpan Kas RT'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tanggapan Laporan */}
      {selectedLaporan && (
        <div
          className="fixed inset-0 bg-[#122E22]/55 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedLaporan(null);
          }}
        >
          <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-2xl w-full max-w-md max-h-[90dvh] flex flex-col overflow-hidden">
            <div className="px-5 sm:px-6 py-4 bg-[#1B4332] text-[#FFFDF8] flex items-center justify-between shrink-0">
              <h3 className="font-serif text-base font-bold truncate pr-2">
                Tindak Lanjut {selectedLaporan.kodeTiket}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedLaporan(null)}
                aria-label="Tutup form tanggapan"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#D8E8DF] hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveTanggapan} className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
              <div className="p-3 rounded-xl bg-[#F6F2EA] text-xs">
                <p className="font-bold text-[#26201B]">{selectedLaporan.judul}</p>
                <p className="text-[#6B6156] mt-1">{selectedLaporan.isiLaporan}</p>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B6156] mb-1">Status</label>
                <select
                  value={tanggapanStatus}
                  onChange={(e) => setTanggapanStatus(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-bold"
                >
                  <option value="Menunggu">Menunggu</option>
                  <option value="Diproses">Diproses</option>
                  <option value="Selesai">Selesai</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B6156] mb-1">
                  Tanggapan / Catatan RT atau Kasun
                </label>
                <textarea
                  rows={3}
                  required
                  value={tanggapanText}
                  onChange={(e) => setTanggapanText(e.target.value)}
                  placeholder="Tuliskan hasil pengecekan atau tindak lanjut di lapangan..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedLaporan(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-[#6B6156] hover:bg-[#F6F2EA] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingTanggapan}
                  className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {savingTanggapan ? 'Menyimpan...' : 'Kirim Tanggapan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
