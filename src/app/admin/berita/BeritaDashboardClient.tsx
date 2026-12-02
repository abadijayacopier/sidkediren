'use client';

import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Calendar,
  User,
  Newspaper,
  ArrowLeft,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Swal from 'sweetalert2';
import { deleteBerita } from '@/app/actions/berita';

export interface AdminBeritaRow {
  id: number;
  judul: string;
  slug: string;
  gambar: string | null;
  kategori: string | null;
  penulis: string | null;
  tanggal: string;
  isPublished: boolean;
}

export default function BeritaDashboardClient({
  initialBerita,
}: {
  initialBerita: AdminBeritaRow[];
}) {
  const router = useRouter();
  const [items, setItems] = useState<AdminBeritaRow[]>(initialBerita);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PUBLISHED' | 'DRAFT'>('ALL');
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchQ =
        !q ||
        item.judul.toLowerCase().includes(q) ||
        (item.kategori || '').toLowerCase().includes(q) ||
        (item.penulis || '').toLowerCase().includes(q);
      const matchStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'PUBLISHED' && item.isPublished) ||
        (statusFilter === 'DRAFT' && !item.isPublished);
      return matchQ && matchStatus;
    });
  }, [items, search, statusFilter]);

  const publishedCount = items.filter((b) => b.isPublished).length;
  const draftCount = items.length - publishedCount;

  const handleDelete = async (item: AdminBeritaRow) => {
    if (deletingId !== null) return;
    const confirm = await Swal.fire({
      title: 'Hapus Berita?',
      text: `Artikel "${item.judul}" akan dihapus permanen.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#B8502A',
      cancelButtonColor: '#6B6156',
    });

    if (!confirm.isConfirmed) return;

    setDeletingId(item.id);
    try {
      const res = await deleteBerita(item.id);
      if (res && 'success' in res && res.success) {
        setItems((prev) => prev.filter((b) => b.id !== item.id));
        router.refresh();
        Swal.fire({
          icon: 'success',
          title: 'Berita Dihapus',
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Gagal Menghapus',
          text: (res as { error?: string })?.error || 'Terjadi kesalahan.',
          confirmButtonColor: '#B8502A',
        });
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <Link
            href="/admin/settings"
            aria-label="Kembali ke Pengaturan"
            className="w-10 h-10 flex items-center justify-center hover:bg-[#ECE5D8] rounded-xl transition-all text-[#6B6156] shrink-0"
          >
            <ArrowLeft size={20} />
          </Link>
          <div className="min-w-0">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#26201B] tracking-tight">
              Manajemen Berita
            </h1>
            <p className="text-xs sm:text-sm text-[#6B6156] mt-0.5 font-medium">
              Publikasikan kegiatan dan informasi terbaru desa.
            </p>
          </div>
        </div>
        <Link
          href="/admin/berita/tambah"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] rounded-2xl text-xs sm:text-sm font-bold transition-all shadow-sm w-full sm:w-auto shrink-0"
        >
          <Plus size={18} /> Tambah Berita
        </Link>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#FFFDF8] p-5 rounded-3xl border border-[#E3DAC8] shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-[#E6F0EA] text-[#1B4332] rounded-2xl flex items-center justify-center shrink-0">
            <Newspaper size={22} />
          </div>
          <div>
            <div className="text-2xl font-black text-[#26201B]">{items.length}</div>
            <div className="text-[11px] font-bold text-[#6B6156] uppercase tracking-wider">Total Berita</div>
          </div>
        </div>
        <div className="bg-[#FFFDF8] p-5 rounded-3xl border border-[#E3DAC8] shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-2xl flex items-center justify-center shrink-0">
            <ExternalLink size={20} />
          </div>
          <div>
            <div className="text-2xl font-black text-[#1B4332]">{publishedCount}</div>
            <div className="text-[11px] font-bold text-[#6B6156] uppercase tracking-wider">Dipublikasikan</div>
          </div>
        </div>
        <div className="bg-[#FFFDF8] p-5 rounded-3xl border border-[#E3DAC8] shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-[#FBF3E0] text-[#9A6714] rounded-2xl flex items-center justify-center shrink-0">
            <Edit size={20} />
          </div>
          <div>
            <div className="text-2xl font-black text-[#9A6714]">{draftCount}</div>
            <div className="text-[11px] font-bold text-[#6B6156] uppercase tracking-wider">Draft</div>
          </div>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="bg-[#FFFDF8] p-4 rounded-3xl border border-[#E3DAC8] shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8B7F72]" size={18} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul, kategori, atau penulis..."
            aria-label="Cari berita"
            className="w-full pl-11 pr-4 py-2.5 bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl focus:ring-2 focus:ring-[#2D6A4F]/30 outline-none font-medium text-sm text-[#26201B]"
          />
        </div>
        <div className="grid grid-cols-3 sm:flex gap-2 shrink-0">
          {(['ALL', 'PUBLISHED', 'DRAFT'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-2.5 rounded-xl font-bold text-xs border transition-all cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#1B4332] text-[#FFFDF8] border-[#1B4332]'
                  : 'bg-[#F6F2EA] text-[#6B6156] border-[#E3DAC8] hover:border-[#2D6A4F]'
              }`}
            >
              {st === 'ALL' ? 'Semua' : st === 'PUBLISHED' ? 'Terbit' : 'Draft'}
            </button>
          ))}
        </div>
      </div>

      {/* Table with Horizontal Scroll Container */}
      <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF6EE] border-b border-[#ECE5D8]">
                <th className="px-5 sm:px-6 py-4 text-[10px] font-black text-[#8B7F72] uppercase tracking-widest">
                  Berita
                </th>
                <th className="px-4 py-4 text-[10px] font-black text-[#8B7F72] uppercase tracking-widest">
                  Kategori
                </th>
                <th className="px-4 py-4 text-[10px] font-black text-[#8B7F72] uppercase tracking-widest">
                  Status
                </th>
                <th className="px-5 sm:px-6 py-4 text-[10px] font-black text-[#8B7F72] uppercase tracking-widest text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE5D8]">
              {filtered.map((item) => (
                <tr key={item.id} className="group hover:bg-[#FAF6EE]/60 transition-all">
                  <td className="px-5 sm:px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-[#E6F0EA] overflow-hidden shrink-0 border border-[#E3DAC8]">
                        {item.gambar ? (
                          <img src={item.gambar} alt={item.judul} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#1B4332]/30">
                            <Newspaper size={22} />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm text-[#26201B] leading-snug group-hover:text-[#1B4332] transition-colors line-clamp-2">
                          {item.judul}
                        </h3>
                        <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[10px] font-bold text-[#8B7F72] uppercase tracking-tight">
                          <span className="flex items-center gap-1">
                            <Calendar size={12} /> {new Date(item.tanggal).toLocaleDateString('id-ID')}
                          </span>
                          <span className="flex items-center gap-1">
                            <User size={12} /> {item.penulis || 'Admin Desa'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className="px-3 py-1 bg-[#F6F2EA] text-[#6B6156] rounded-lg text-[10px] font-black uppercase tracking-wider border border-[#E3DAC8]">
                      {item.kategori || 'Umum'}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    {item.isPublished ? (
                      <span className="px-3 py-1 bg-[#E6F0EA] text-[#1B4332] rounded-lg text-[10px] font-black uppercase tracking-wider">
                        Published
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-[#FBF3E0] text-[#9A6714] rounded-lg text-[10px] font-black uppercase tracking-wider">
                        Draft
                      </span>
                    )}
                  </td>
                  <td className="px-5 sm:px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      {item.isPublished && (
                        <Link
                          href={`/berita/${item.slug}`}
                          target="_blank"
                          aria-label={`Lihat ${item.judul}`}
                          className="w-9 h-9 flex items-center justify-center bg-[#F6F2EA] text-[#6B6156] rounded-xl hover:bg-[#E6F0EA] hover:text-[#1B4332] transition-all border border-[#E3DAC8]"
                        >
                          <ExternalLink size={15} />
                        </Link>
                      )}
                      <Link
                        href={`/admin/berita/${item.id}/edit`}
                        aria-label={`Edit ${item.judul}`}
                        className="w-9 h-9 flex items-center justify-center bg-[#F6F2EA] text-[#6B6156] rounded-xl hover:bg-[#E6F0EA] hover:text-[#1B4332] transition-all border border-[#E3DAC8]"
                      >
                        <Edit size={15} />
                      </Link>
                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => handleDelete(item)}
                        aria-label={`Hapus ${item.judul}`}
                        className="w-9 h-9 flex items-center justify-center bg-[#F6F2EA] text-[#6B6156] rounded-xl hover:bg-[#FAEDE7] hover:text-[#B8502A] transition-all border border-[#E3DAC8] disabled:opacity-50 cursor-pointer"
                      >
                        {deletingId === item.id ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Trash2 size={15} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 bg-[#F6F2EA] rounded-full flex items-center justify-center text-[#B8AFA0]">
                        <Newspaper size={32} />
                      </div>
                      <div>
                        <p className="font-bold text-[#6B6156] uppercase tracking-wider text-xs">
                          {items.length === 0 ? 'Belum ada berita' : 'Tidak ada berita yang cocok'}
                        </p>
                        <p className="text-xs text-[#8B7F72] mt-1">
                          {items.length === 0
                            ? 'Mulai buat berita pertama Anda hari ini.'
                            : 'Ubah kata kunci pencarian atau filter status.'}
                        </p>
                      </div>
                      {items.length === 0 && (
                        <Link
                          href="/admin/berita/tambah"
                          className="mt-2 px-5 py-2.5 bg-[#1B4332] text-[#FFFDF8] rounded-xl text-xs font-bold hover:bg-[#2D6A4F] transition-all"
                        >
                          Buat Berita
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
