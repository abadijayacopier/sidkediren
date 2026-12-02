'use client';

import React, { useState } from 'react';
import { ArrowLeft, Send, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { submitPermohonanSurat } from '@/app/actions/warga';
import Link from 'next/link';

export default function PortalFormSurat({ master }: { master: any }) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  let formSchema: any[] = [];
  try {
    const parsed = JSON.parse(master.formSchema || '[]');
    if (Array.isArray(parsed)) formSchema = parsed;
  } catch {
    formSchema = [];
  }

  const [formData, setFormData] = useState<Record<string, string>>({});
  const [keperluan, setKeperluan] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const submitData = new FormData();
      submitData.append('masterSuratId', master.id.toString());
      submitData.append('keperluan', keperluan);
      submitData.append('dataJson', JSON.stringify(formData));

      await submitPermohonanSurat(submitData);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat mengajukan surat.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-[#FFFDF8] rounded-3xl p-6 sm:p-10 text-center border border-[#E3DAC8] shadow-xl max-w-xl mx-auto mt-6 sm:mt-10">
        <div className="w-20 h-20 sm:w-24 sm:h-24 bg-[#E6F0EA] text-[#1B4332] rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={44} />
        </div>
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#26201B] tracking-tight mb-2">
          Permohonan Terkirim!
        </h2>
        <p className="text-sm text-[#6B6156] mb-8 leading-relaxed">
          Permohonan surat <strong className="text-[#26201B]">{master.namaSurat}</strong> Anda telah berhasil dikirim dan sedang menunggu verifikasi dari perangkat desa.
        </p>
        <Link
          href="/portal"
          className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-3 bg-[#1B4332] text-[#FFFDF8] rounded-xl font-bold hover:bg-[#2D6A4F] transition-all shadow-md"
        >
          Kembali ke Portal
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pb-8">
      {/* Header */}
      <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 mb-6 sm:mb-8">
        <Link
          href="/portal/surat/buat"
          aria-label="Kembali ke pilihan jenis surat"
          className="w-11 h-11 rounded-full bg-[#FFFDF8] flex items-center justify-center text-[#6B6156] hover:text-[#1B4332] hover:border-[#1B4332] transition-colors shadow-sm border border-[#E3DAC8] shrink-0"
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="min-w-0">
          <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#26201B] leading-snug break-words">
            {master.namaSurat}
          </h1>
          <p className="text-[#6B6156] text-xs sm:text-sm mt-0.5">
            Lengkapi formulir di bawah ini dengan data yang benar.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-sm overflow-hidden">
        <div className="p-5 sm:p-8 space-y-5 sm:space-y-6">
          {error && (
            <div className="bg-[#FAEDE7] text-[#B8502A] border border-[#B8502A]/20 p-4 rounded-xl text-sm flex items-start gap-3">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          {/* Dynamic Form Fields */}
          {formSchema.length === 0 ? (
            <div className="text-center py-6 text-[#6B6156] text-sm">
              Tidak ada field tambahan untuk surat ini.
            </div>
          ) : (
            formSchema.map((field: any, idx: number) => (
              <div key={field.name || idx} className="space-y-2">
                <label className="text-xs font-bold text-[#26201B] uppercase tracking-wide block">
                  {field.label} {field.required && <span className="text-[#B8502A]">*</span>}
                </label>
                {field.type === 'textarea' ? (
                  <textarea
                    required={field.required}
                    className="w-full px-4 py-3 bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332]/25 focus:border-[#1B4332] transition-all text-sm min-h-[100px]"
                    value={formData[field.name] || ''}
                    onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                  />
                ) : (
                  <input
                    type={field.type || 'text'}
                    required={field.required}
                    className="w-full px-4 py-3 bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332]/25 focus:border-[#1B4332] transition-all text-sm"
                    value={formData[field.name] || ''}
                    onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                  />
                )}
              </div>
            ))
          )}

          {/* Keperluan */}
          <div className="space-y-2 pt-4 border-t border-[#ECE5D8]">
            <label className="text-xs font-bold text-[#26201B] uppercase tracking-wide block">
              Keperluan Pengajuan <span className="text-[#B8502A]">*</span>
            </label>
            <textarea
              required
              placeholder="Contoh: Persyaratan melamar kerja di PT Maju Mundur"
              className="w-full px-4 py-3 bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332]/25 focus:border-[#1B4332] transition-all text-sm min-h-[84px]"
              value={keperluan}
              onChange={(e) => setKeperluan(e.target.value)}
            />
          </div>
        </div>

        <div className="p-5 sm:p-6 bg-[#FAF6EE] border-t border-[#ECE5D8] flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] rounded-xl font-bold transition-all disabled:opacity-50 cursor-pointer"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
            Kirim Permohonan
          </button>
        </div>
      </form>
    </div>
  );
}
