'use client';

import React, { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import {
  Megaphone,
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  Trash2,
  MessageSquareReply,
  Loader2,
  X,
  Phone,
  AlertTriangle,
} from 'lucide-react';
import {
  getAdminLaporanList,
  respondLaporanWarga,
  deleteLaporanWarga,
} from '@/app/actions/lapor';

const STATUS_TABS = ['ALL', 'Menunggu', 'Diproses', 'Selesai', 'Ditolak'];

export default function AdminLaporPage() {
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<any | null>(null);
  const [replyStatus, setReplyStatus] = useState('Diproses');
  const [replyPriority, setReplyPriority] = useState('Normal');
  const [replyText, setReplyText] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async (st = statusFilter, q = search) => {
    setLoading(true);
    try {
      setList(await getAdminLaporanList({ status: st, search: q }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(statusFilter, search);
  }, [statusFilter]);

  const openModal = (item: any) => {
    setSelected(item);
    setReplyStatus(item.status === 'Menunggu' ? 'Diproses' : item.status);
    setReplyPriority(item.prioritas || 'Normal');
    setReplyText(item.tanggapanAdmin || '');
  };

  const handleSaveReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    const res = await respondLaporanWarga({
      id: selected.id,
      status: replyStatus,
      prioritas: replyPriority,
      tanggapanAdmin: replyText,
    });
    setSaving(false);
    if (res.success) {
      setSelected(null);
      await load();
      Swal.fire({ icon: 'success', title: 'Tanggapan Disimpan', timer: 1300, showConfirmButton: false });
    } else {
      Swal.fire('Gagal', res.error || 'Tidak dapat menyimpan tanggapan.', 'error');
    }
  };

  const handleDelete = async (item: any) => {
    const confirm = await Swal.fire({
      title: `Hapus laporan ${item.kodeTiket}?`,
      text: 'Data laporan warga ini akan dihapus permanen.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#B8502A',
      cancelButtonColor: '#6B6156',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
    });
    if (!confirm.isConfirmed) return;
    await deleteLaporanWarga(item.id);
    await load();
  };

  const counts = {
    menunggu: list.filter((i) => i.status === 'Menunggu').length,
    diproses: list.filter((i) => i.status === 'Diproses').length,
    selesai: list.filter((i) => i.status === 'Selesai').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#26201B] flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#FAEDE7] text-[#B8502A] flex items-center justify-center">
              <Megaphone size={20} />
            </span>
            Pusat Tindak Lanjut Lapor Warga
          </h1>
          <p className="text-xs sm:text-sm text-[#6B6156] mt-1">
            Kelola pengaduan, aspirasi, dan tanggapan resmi Pemerintah Desa Kediren.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="px-3 py-1.5 rounded-xl bg-[#FAEDE7] text-[#B8502A]">
            Menunggu: {counts.menunggu}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-[#FBF3E0] text-[#9A6714]">
            Diproses: {counts.diproses}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-[#E6F0EA] text-[#1B4332]">
            Selesai: {counts.selesai}
          </span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-[#FFFDF8] p-4 sm:p-5 rounded-3xl border border-[#E3DAC8] shadow-sm flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B7F72]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load(statusFilter, search)}
            placeholder="Cari kode tiket, nama pelapor, atau judul laporan..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold text-[#26201B]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                statusFilter === st
                  ? 'bg-[#1B4332] text-[#FFFDF8]'
                  : 'bg-[#F6F2EA] text-[#6B6156] hover:bg-[#E6F0EA]'
              }`}
            >
              {st === 'ALL' ? 'Semua' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Card Grid */}
      {loading ? (
        <div className="py-16 flex items-center justify-center text-[#6B6156] gap-2 text-sm">
          <Loader2 className="animate-spin text-[#1B4332]" size={20} /> Memuat laporan warga...
        </div>
      ) : list.length === 0 ? (
        <div className="bg-[#FFFDF8] p-12 rounded-3xl border border-[#E3DAC8] text-center space-y-2">
          <CheckCircle2 size={34} className="text-[#2D6A4F] mx-auto" />
          <p className="font-bold text-sm text-[#26201B]">Belum ada laporan pada filter ini</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {list.map((item) => (
            <div
              key={item.id}
              className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-sm hover:border-[#2D6A4F]/60 transition-all flex flex-col justify-between overflow-hidden"
            >
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-extrabold text-[#1B4332]">
                    {item.kodeTiket}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {item.prioritas === 'Mendesak' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#B8502A] text-white text-[10px] font-bold">
                        <AlertTriangle size={10} /> Mendesak
                      </span>
                    )}
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        item.status === 'Selesai'
                          ? 'bg-[#E6F0EA] text-[#1B4332]'
                          : item.status === 'Diproses'
                            ? 'bg-[#FBF3E0] text-[#9A6714]'
                            : item.status === 'Ditolak'
                              ? 'bg-slate-200 text-slate-600'
                              : 'bg-[#FAEDE7] text-[#B8502A]'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A6714]">
                    {item.kategori}
                  </span>
                  <h3 className="font-bold text-sm text-[#26201B] mt-0.5">{item.judul}</h3>
                  <p className="text-xs text-[#6B6156] mt-1.5 line-clamp-3 leading-relaxed">
                    {item.isiLaporan}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-[#F6F2EA] border border-[#ECE5D8] text-[11px] space-y-1 text-[#6B6156]">
                  <p className="font-bold text-[#26201B]">
                    Pelapor: {item.pelaporNama} {item.pelaporNik ? `(${item.pelaporNik})` : ''}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={11} className="text-[#C68B2C]" />
                      {item.dusun || item.lokasi || 'Desa Kediren'} {item.rt ? `· ${item.rt}` : ''}
                    </span>
                    {item.pelaporHp && (
                      <span className="inline-flex items-center gap-1">
                        <Phone size={11} /> {item.pelaporHp}
                      </span>
                    )}
                  </div>
                  <p className="inline-flex items-center gap-1 text-[10px] text-[#8B7F72]">
                    <Clock size={10} /> {new Date(item.createdAt).toLocaleString('id-ID')}
                  </p>
                </div>

                {item.tanggapanAdmin && (
                  <div className="p-3 rounded-2xl bg-[#E6F0EA] border border-[#2D6A4F]/20 text-xs">
                    <p className="text-[10px] font-extrabold text-[#1B4332]">
                      Tanggapan ({item.ditanganiOleh || 'Admin'}):
                    </p>
                    <p className="text-[#26201B] mt-0.5">{item.tanggapanAdmin}</p>
                  </div>
                )}
              </div>

              <div className="px-4 py-3 bg-[#FAF6EE] border-t border-[#ECE5D8] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => openModal(item)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] text-xs font-bold cursor-pointer"
                >
                  <MessageSquareReply size={14} /> Tindak Lanjuti
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="p-2 rounded-xl text-[#B8502A] hover:bg-[#FAEDE7] cursor-pointer"
                  title="Hapus Laporan"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tanggapan */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-[#122E22]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveReply}
            className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-2xl w-full max-w-lg overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#1B4332] text-[#FFFDF8] flex items-center justify-between">
              <h3 className="font-serif font-bold text-base">
                Tindak Lanjut [{selected.kodeTiket}]
              </h3>
              <button type="button" onClick={() => setSelected(null)} className="cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-3.5 rounded-2xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs space-y-1">
                <p className="font-bold text-[#26201B]">{selected.judul}</p>
                <p className="text-[#6B6156]">{selected.isiLaporan}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#6B6156] mb-1">Status Penanganan</label>
                  <select
                    value={replyStatus}
                    onChange={(e) => setReplyStatus(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-bold text-[#26201B]"
                  >
                    <option value="Menunggu">Menunggu</option>
                    <option value="Diproses">Diproses</option>
                    <option value="Selesai">Selesai</option>
                    <option value="Ditolak">Ditolak</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#6B6156] mb-1">Prioritas</label>
                  <select
                    value={replyPriority}
                    onChange={(e) => setReplyPriority(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-bold text-[#26201B]"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Mendesak">Mendesak</option>
                    <option value="Rendah">Rendah</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B6156] mb-1">
                  Tanggapan Resmi Pemerintah Desa
                </label>
                <textarea
                  required
                  rows={4}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Tuliskan hasil verifikasi lapangan atau jadwal perbaikan..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs text-[#26201B]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-xl bg-[#F6F2EA] text-xs font-bold text-[#6B6156] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  Simpan Tanggapan
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
