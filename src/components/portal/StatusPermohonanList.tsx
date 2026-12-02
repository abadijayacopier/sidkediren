'use client';

import React, { useEffect, useState } from 'react';
import { Eye, Edit2, Trash2, X, AlertCircle, Loader2, Clock, CheckCircle2, XCircle, Info } from 'lucide-react';
import { cancelPermohonanSurat, updatePermohonanSurat } from '@/app/actions/warga';

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function StatusPermohonanList({ permohonan }: { permohonan: any[] }) {
  const [viewing, setViewing] = useState<any>(null);
  const [editing, setEditing] = useState<any>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Edit form states
  const [editFormData, setEditFormData] = useState<Record<string, string>>({});
  const [editKeperluan, setEditKeperluan] = useState('');

  useEffect(() => {
    if (!viewing && !editing) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setViewing(null);
        setEditing(null);
      }
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [viewing, editing]);

  const handleCancel = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin membatalkan permohonan ini?')) return;
    setDeletingId(id);
    try {
      await cancelPermohonanSurat(id);
      alert('Permohonan berhasil dibatalkan.');
    } catch (e: any) {
      alert(e.message || 'Gagal membatalkan permohonan');
    } finally {
      setDeletingId(null);
    }
  };

  const startEdit = (p: any) => {
    const meta = safeParseJson<Record<string, string>>(p.metaData, {});
    setEditFormData(meta);
    setEditKeperluan(p.keperluan || '');
    setEditing(p);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setLoading(true);
    try {
      const data = new FormData();
      data.append('keperluan', editKeperluan);
      data.append('dataJson', JSON.stringify(editFormData));
      await updatePermohonanSurat(editing.id, data);
      alert('Permohonan berhasil diperbarui.');
      setEditing(null);
    } catch (e: any) {
      alert(e.message || 'Gagal memperbarui permohonan');
    } finally {
      setLoading(false);
    }
  };

  if (permohonan.length === 0) {
    return <div className="p-8 text-center text-[#6B6156] text-sm">Belum ada permohonan surat aktif.</div>;
  }

  const viewingMeta = viewing ? safeParseJson<Record<string, any>>(viewing.metaData, {}) : {};
  const editingSchema = editing
    ? safeParseJson<any[]>(editing.masterSurat?.formSchema, [])
    : [];

  return (
    <div className="divide-y divide-[#ECE5D8]">
      {permohonan.map((p) => {
        const isPending = p.status === 'Pending';
        const isApproved = p.status === 'Disetujui';

        return (
          <div key={p.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 hover:bg-[#FAF6EE]/60 transition-colors">
            <div className="flex-1 min-w-0">
              <p className="font-bold text-[#26201B] text-sm break-words">{p.masterSurat.namaSurat}</p>
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                <p className="text-xs text-[#6B6156]">{new Date(p.tanggalAjuan).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                <span className="text-[#C6B8A6]">•</span>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                  isApproved ? 'bg-emerald-100 text-emerald-700' :
                  p.status === 'Ditolak' ? 'bg-rose-100 text-rose-700' :
                  'bg-amber-100 text-amber-700'
                }`}>
                  {isApproved && <CheckCircle2 size={12} />}
                  {p.status === 'Ditolak' && <XCircle size={12} />}
                  {isPending && <Clock size={12} />}
                  {p.status}
                </span>
              </div>
              {p.status === 'Ditolak' && p.keteranganBatal && (
                <p className="text-[11px] text-rose-700 mt-2 bg-rose-50 p-2 rounded-lg inline-block font-medium">Alasan Penolakan: {p.keteranganBatal}</p>
              )}
              {p.status === 'Disetujui' && p.keteranganBatal && (
                <div className="mt-2 inline-flex items-start gap-1.5 bg-emerald-50 border border-emerald-100 p-2 rounded-lg">
                  <Info size={14} className="shrink-0 mt-0.5 text-emerald-600" />
                  <p className="text-[11px] text-emerald-700 font-medium">Catatan Admin: {p.keteranganBatal}</p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setViewing(p)}
                aria-label={`Lihat detail ${p.masterSurat.namaSurat}`}
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#6B6156] hover:text-[#1B4332] hover:bg-[#E6F0EA] rounded-xl transition-colors cursor-pointer"
                title="Lihat Detail"
              >
                <Eye size={18} />
              </button>

              {isPending && (
                <>
                  <button
                    type="button"
                    onClick={() => startEdit(p)}
                    aria-label={`Edit pengajuan ${p.masterSurat.namaSurat}`}
                    className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#6B6156] hover:text-[#2D6A4F] hover:bg-[#E8F3EC] rounded-xl transition-colors cursor-pointer"
                    title="Edit Pengajuan"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCancel(p.id)}
                    disabled={deletingId === p.id}
                    aria-label={`Batalkan pengajuan ${p.masterSurat.namaSurat}`}
                    className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#6B6156] hover:text-[#B8502A] hover:bg-[#FAEDE7] rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                    title="Batalkan Pengajuan"
                  >
                    {deletingId === p.id ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                  </button>
                </>
              )}
            </div>
          </div>
        );
      })}

      {/* VIEW MODAL */}
      {viewing && (
        <div
          className="fixed inset-0 bg-[#1B1713]/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewing(null);
          }}
        >
          <div className="bg-[#FFFDF8] rounded-3xl w-full max-w-lg max-h-[90dvh] flex flex-col shadow-2xl overflow-hidden border border-[#E3DAC8]">
            <div className="p-5 sm:p-6 border-b border-[#ECE5D8] flex items-center justify-between shrink-0">
              <h3 className="font-serif font-bold text-[#26201B] text-lg">Detail Permohonan</h3>
              <button
                type="button"
                onClick={() => setViewing(null)}
                aria-label="Tutup detail permohonan"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-[#6B6156] hover:text-[#26201B] hover:bg-[#F6F2EA] cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
              <div>
                <p className="text-[10px] font-bold text-[#8C7F70] uppercase tracking-widest">Jenis Surat</p>
                <p className="text-sm font-bold text-[#26201B] mt-1">{viewing.masterSurat.namaSurat}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#8C7F70] uppercase tracking-widest">Keperluan</p>
                <p className="text-sm font-medium text-[#26201B] mt-1">{viewing.keperluan}</p>
              </div>
              <div className="pt-4 border-t border-[#ECE5D8]">
                <p className="text-[10px] font-bold text-[#8C7F70] uppercase tracking-widest mb-3">Data Formulir</p>
                {Object.keys(viewingMeta).length > 0 ? (
                  <div className="space-y-3">
                    {Object.entries(viewingMeta).map(([key, val]: any) => (
                      <div key={key} className="bg-[#F6F2EA] p-3 rounded-xl border border-[#E3DAC8]">
                        <p className="text-[10px] font-bold text-[#6B6156] uppercase">{key.replace(/([A-Z])/g, ' $1')}</p>
                        <p className="text-sm font-bold text-[#26201B] mt-1 break-words">{String(val)}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#6B6156]">Tidak ada data tambahan.</p>
                )}
              </div>
            </div>
            <div className="p-4 bg-[#FAF6EE] border-t border-[#ECE5D8] text-right shrink-0">
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="px-6 py-2.5 bg-[#FFFDF8] border border-[#E3DAC8] text-[#26201B] rounded-xl font-bold text-sm hover:bg-[#F6F2EA] transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editing && (
        <div
          className="fixed inset-0 bg-[#1B1713]/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditing(null);
          }}
        >
          <form onSubmit={handleUpdate} className="bg-[#FFFDF8] rounded-3xl w-full max-w-lg max-h-[90dvh] flex flex-col shadow-2xl overflow-hidden border border-[#E3DAC8]">
            <div className="p-5 sm:p-6 border-b border-[#ECE5D8] flex items-center justify-between shrink-0">
              <h3 className="font-serif font-bold text-[#26201B] text-lg">Edit Permohonan</h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Tutup edit permohonan"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-[#6B6156] hover:text-[#26201B] hover:bg-[#F6F2EA] cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
              <div className="bg-[#FBF3E0] text-[#9A6714] border border-[#C68B2C]/30 p-3 rounded-xl flex items-start gap-3 text-xs">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <p>Hanya permohonan dengan status PENDING yang dapat diubah.</p>
              </div>

              {editingSchema.map((field: any, idx: number) => (
                <div key={field.name || idx} className="space-y-2">
                  <label className="text-[10px] font-bold text-[#6B6156] uppercase tracking-wider block">
                    {field.label} {field.required && <span className="text-[#B8502A]">*</span>}
                  </label>
                  {field.type === 'textarea' ? (
                    <textarea
                      required={field.required}
                      className="w-full px-4 py-2.5 bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332]/25 focus:border-[#1B4332] text-sm min-h-[80px]"
                      value={editFormData[field.name] || ''}
                      onChange={(e) => setEditFormData({ ...editFormData, [field.name]: e.target.value })}
                    />
                  ) : (
                    <input
                      type={field.type || 'text'}
                      required={field.required}
                      className="w-full px-4 py-2.5 bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332]/25 focus:border-[#1B4332] text-sm"
                      value={editFormData[field.name] || ''}
                      onChange={(e) => setEditFormData({ ...editFormData, [field.name]: e.target.value })}
                    />
                  )}
                </div>
              ))}

              <div className="space-y-2 pt-4 border-t border-[#ECE5D8]">
                <label className="text-[10px] font-bold text-[#6B6156] uppercase tracking-wider block">
                  Keperluan <span className="text-[#B8502A]">*</span>
                </label>
                <textarea
                  required
                  className="w-full px-4 py-2.5 bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332]/25 focus:border-[#1B4332] text-sm min-h-[80px]"
                  value={editKeperluan}
                  onChange={(e) => setEditKeperluan(e.target.value)}
                />
              </div>
            </div>
            <div className="p-5 sm:p-6 bg-[#FAF6EE] border-t border-[#ECE5D8] flex gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="flex-1 py-3 bg-[#FFFDF8] border border-[#E3DAC8] text-[#6B6156] rounded-xl font-bold text-sm hover:bg-[#F6F2EA] transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 bg-[#1B4332] text-[#FFFDF8] rounded-xl font-bold text-sm hover:bg-[#2D6A4F] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {loading && <Loader2 size={16} className="animate-spin" />}
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
