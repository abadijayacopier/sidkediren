'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import * as XLSX from 'xlsx';
import {
  FileText,
  Search,
  Download,
  Eye,
  Calendar,
  ArrowLeft,
  Edit,
  Plus,
  LayoutGrid,
  Table2,
  User,
} from 'lucide-react';
import DeleteRiwayatSurat from '@/components/surat/DeleteRiwayatSurat';

interface RiwayatItem {
  id: string;
  nomorSurat: string;
  tanggalSurat: string;
  statusSurat: string;
  keterangan?: string | null;
  penduduk: {
    nik: string;
    namaLengkap: string;
  };
  masterSurat: {
    namaSurat: string;
    kodeSurat: string;
  };
}

export default function RiwayatSuratClient({ initialData }: { initialData: RiwayatItem[] }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialData.filter((item) => {
      const matchSearch =
        !q ||
        item.nomorSurat.toLowerCase().includes(q) ||
        item.penduduk.namaLengkap.toLowerCase().includes(q) ||
        item.penduduk.nik.toLowerCase().includes(q) ||
        item.masterSurat.namaSurat.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'ALL' || item.statusSurat === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [initialData, search, statusFilter]);

  const handleExportExcel = () => {
    const rows = filtered.map((s, idx) => ({
      No: idx + 1,
      'Tanggal Terbit': new Date(s.tanggalSurat).toLocaleDateString('id-ID'),
      'Nomor Surat': s.nomorSurat,
      'Jenis Surat': s.masterSurat.namaSurat,
      'Kode Surat': s.masterSurat.kodeSurat,
      'Nama Pemohon': s.penduduk.namaLengkap,
      NIK: s.penduduk.nik,
      Status: s.statusSurat,
      Keterangan: s.keterangan || '-',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Arsip_Surat_Keluar');
    XLSX.writeFile(wb, `Arsip_Surat_Kediren_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Link
            href="/admin/surat"
            className="w-10 h-10 bg-[#FFFDF8] border border-[#E3DAC8] rounded-xl flex items-center justify-center text-[#6B6156] hover:text-[#1B4332] hover:border-[#2D6A4F] transition-colors shrink-0"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#26201B]">Arsip Surat Keluar</h1>
            <p className="text-[#6B6156] text-xs sm:text-sm">
              Total <strong className="text-[#1B4332]">{filtered.length}</strong> surat resmi ditemukan.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#FBF3E0] hover:bg-[#F5E6C3] text-[#9A6714] border border-[#C68B2C]/30 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            <Download size={14} /> Ekspor Excel
          </button>
          <Link
            href="/admin/surat/buat"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] rounded-xl text-xs font-bold shadow-sm transition-colors"
          >
            <Plus size={15} /> Buat Surat Baru
          </Link>
        </div>
      </div>

      {/* Functional Search, Filter & View Switcher */}
      <div className="bg-[#FFFDF8] p-4 sm:p-5 rounded-3xl border border-[#E3DAC8] shadow-sm flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B7F72]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari NIK, nama pemohon, nomor surat, atau jenis surat..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl text-xs font-semibold text-[#26201B] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 justify-between lg:justify-end">
          <div className="flex items-center gap-1.5">
            {['ALL', 'Selesai', 'Pending', 'Ditolak'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#1B4332] text-[#FFFDF8]'
                    : 'bg-[#F6F2EA] text-[#6B6156] hover:bg-[#E6F0EA]'
                }`}
              >
                {st === 'ALL' ? 'Semua' : st}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8]">
            <button
              type="button"
              onClick={() => setViewMode('card')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                viewMode === 'card' ? 'bg-[#1B4332] text-[#FFFDF8]' : 'text-[#6B6156]'
              }`}
            >
              <LayoutGrid size={14} /> Kartu
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                viewMode === 'table' ? 'bg-[#1B4332] text-[#FFFDF8]' : 'text-[#6B6156]'
              }`}
            >
              <Table2 size={14} /> Tabel
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="bg-[#FFFDF8] p-12 rounded-3xl border border-[#E3DAC8] text-center space-y-3">
          <FileText size={36} className="text-[#B8AFA0] mx-auto" />
          <p className="font-serif font-bold text-lg text-[#26201B]">Belum Ada Arsip Surat</p>
          <p className="text-xs text-[#6B6156]">
            Silakan buat surat baru atau ubah kata kunci pencarian Anda.
          </p>
          <Link
            href="/admin/surat/buat"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#1B4332] text-[#FFFDF8] rounded-xl text-xs font-bold hover:bg-[#2D6A4F]"
          >
            <Plus size={14} /> Buat Surat Pertama
          </Link>
        </div>
      ) : viewMode === 'card' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((s) => (
            <div
              key={s.id}
              className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] hover:border-[#2D6A4F]/60 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
            >
              <div className="p-5 space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-[#E6F0EA] text-[#1B4332] text-[10px] font-extrabold uppercase tracking-wider">
                    {s.masterSurat.namaSurat}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      s.statusSurat === 'Selesai'
                        ? 'bg-[#E6F0EA] text-[#1B4332]'
                        : s.statusSurat === 'Ditolak'
                          ? 'bg-[#FAEDE7] text-[#B8502A]'
                          : 'bg-[#FBF3E0] text-[#9A6714]'
                    }`}
                  >
                    {s.statusSurat}
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-[#F6F2EA] border border-[#ECE5D8] space-y-1">
                  <p className="text-[10px] font-bold text-[#8B7F72] uppercase">Nomor Surat Resmi</p>
                  <p className="text-xs font-mono font-extrabold text-[#1B4332] break-all">
                    {s.nomorSurat}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-[#E6F0EA] text-[#1B4332] flex items-center justify-center shrink-0">
                      <User size={15} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-[#26201B] truncate">{s.penduduk.namaLengkap}</p>
                      <p className="text-[10px] font-mono text-[#6B6156]">{s.penduduk.nik}</p>
                    </div>
                  </div>
                  <div className="text-right text-[11px] text-[#6B6156] shrink-0">
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={12} className="text-[#C68B2C]" />
                      {new Date(s.tanggalSurat).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-4 py-3 bg-[#FAF6EE] border-t border-[#ECE5D8] flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/admin/surat/preview/${s.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] text-[11px] font-bold transition-colors"
                  >
                    <Eye size={13} /> Cetak / Lihat
                  </Link>
                  <Link
                    href={`/admin/surat/riwayat/edit/${s.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FFFDF8] hover:bg-[#FBF3E0] text-[#9A6714] border border-[#E3DAC8] text-[11px] font-bold transition-colors"
                  >
                    <Edit size={13} /> Edit
                  </Link>
                </div>
                <DeleteRiwayatSurat id={s.id} nomorSurat={s.nomorSurat} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F6F2EA] border-b border-[#E3DAC8]">
                  <th className="px-5 py-3.5 text-[11px] font-bold text-[#6B6156] uppercase">Tanggal</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-[#6B6156] uppercase">Jenis Surat</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-[#6B6156] uppercase">Pemohon</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-[#6B6156] uppercase">Nomor Surat</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-[#6B6156] uppercase text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E9DC]">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-[#FAF6EE]">
                    <td className="px-5 py-3.5 text-xs font-semibold text-[#26201B]">
                      {new Date(s.tanggalSurat).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="px-2.5 py-1 bg-[#E6F0EA] text-[#1B4332] rounded-lg text-[10px] font-bold uppercase">
                        {s.masterSurat.namaSurat}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-xs font-bold text-[#26201B]">{s.penduduk.namaLengkap}</p>
                      <p className="text-[10px] font-mono text-[#6B6156]">{s.penduduk.nik}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-mono font-bold text-[#1B4332]">
                      {s.nomorSurat}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-center gap-1.5">
                        <Link
                          href={`/admin/surat/preview/${s.id}`}
                          className="p-2 rounded-lg bg-[#E6F0EA] text-[#1B4332] hover:bg-[#1B4332] hover:text-white transition-colors"
                          title="Preview & Cetak"
                        >
                          <Eye size={15} />
                        </Link>
                        <Link
                          href={`/admin/surat/riwayat/edit/${s.id}`}
                          className="p-2 rounded-lg bg-[#FBF3E0] text-[#9A6714] hover:bg-[#C68B2C] hover:text-white transition-colors"
                          title="Edit"
                        >
                          <Edit size={15} />
                        </Link>
                        <DeleteRiwayatSurat id={s.id} nomorSurat={s.nomorSurat} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
