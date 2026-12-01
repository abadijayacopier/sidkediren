'use client';

import React, { useEffect, useState } from 'react';
import {
  Printer,
  Settings2,
  CheckCircle2,
  AlertCircle,
  FileText,
  ArrowLeft,
  Save,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';
import { getSystemSetting, saveSystemSetting } from '@/app/actions/system-settings';

interface PrinterConfig {
  defaultPrinterName: string;
  paperSize: 'A4' | 'F4' | 'Legal';
  orientation: 'Portrait' | 'Landscape';
  marginMm: number;
  showKopSurat: boolean;
  showQrVerifikasi: boolean;
}

const DEFAULT_PRINTER: PrinterConfig = {
  defaultPrinterName: 'Printer Default Perangkat (Browser)',
  paperSize: 'F4',
  orientation: 'Portrait',
  marginMm: 20,
  showKopSurat: true,
  showQrVerifikasi: true,
};

export default function PrinterSettings() {
  const [config, setConfig] = useState<PrinterConfig>(DEFAULT_PRINTER);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    getSystemSetting<PrinterConfig>('printer', DEFAULT_PRINTER)
      .then((res) => setConfig(res))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    const res = await saveSystemSetting('printer', config);
    setSaving(false);
    setFeedback(
      res.success
        ? { type: 'success', message: 'Preferensi cetak & standar kertas berhasil disimpan ke Neon.' }
        : { type: 'error', message: res.error || 'Gagal menyimpan preferensi.' }
    );
  };

  if (loading) {
    return (
      <div className="py-16 flex items-center justify-center text-[#6B6156] gap-2 text-sm font-semibold">
        <Loader2 className="animate-spin text-[#1B4332]" size={20} /> Memuat preferensi printer...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/settings"
            className="w-10 h-10 bg-[#FFFDF8] rounded-xl border border-[#E3DAC8] flex items-center justify-center text-[#6B6156] hover:text-[#1B4332] hover:border-[#2D6A4F] transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#26201B] flex items-center gap-3">
              <span className="w-10 h-10 bg-[#FBF3E0] text-[#9A6714] rounded-xl flex items-center justify-center">
                <Printer size={20} />
              </span>
              Preferensi Printer &amp; Cetak Surat
            </h1>
            <p className="text-[#6B6156] text-xs sm:text-sm mt-1">
              Standarisasi kertas F4/A4, margin, dan tampilan kop surat untuk seluruh dokumen desa.
            </p>
          </div>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl border flex items-center gap-2.5 text-xs font-bold ${
            feedback.type === 'success'
              ? 'bg-[#E6F0EA] border-[#2D6A4F]/30 text-[#1B4332]'
              : 'bg-[#FAEDE7] border-[#B8502A]/30 text-[#B8502A]'
          }`}
        >
          {feedback.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="grid md:grid-cols-5 gap-6">
        <div className="md:col-span-3 bg-[#FFFDF8] p-6 rounded-3xl border border-[#E3DAC8] shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 pb-4 border-b border-[#ECE5D8]">
            <Settings2 size={18} className="text-[#2D6A4F]" />
            <h2 className="font-bold text-[#26201B] text-sm">Standar Kertas &amp; Tata Letak</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#6B6156] mb-1.5">
                Label Printer Balai Desa
              </label>
              <input
                type="text"
                value={config.defaultPrinterName}
                onChange={(e) => setConfig({ ...config, defaultPrinterName: e.target.value })}
                placeholder="Contoh: Epson L3210 Loket Pelayanan"
                className="w-full bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl px-3.5 py-2.5 text-xs font-semibold text-[#26201B] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F]"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#6B6156] mb-1.5">Ukuran Kertas</label>
                <select
                  value={config.paperSize}
                  onChange={(e) =>
                    setConfig({ ...config, paperSize: e.target.value as PrinterConfig['paperSize'] })
                  }
                  className="w-full bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl px-3 py-2.5 text-xs font-bold text-[#26201B]"
                >
                  <option value="F4">F4 / Folio</option>
                  <option value="A4">A4</option>
                  <option value="Legal">Legal</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B6156] mb-1.5">Orientasi</label>
                <select
                  value={config.orientation}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      orientation: e.target.value as PrinterConfig['orientation'],
                    })
                  }
                  className="w-full bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl px-3 py-2.5 text-xs font-bold text-[#26201B]"
                >
                  <option value="Portrait">Portrait</option>
                  <option value="Landscape">Landscape</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B6156] mb-1.5">Margin (mm)</label>
                <input
                  type="number"
                  min={5}
                  max={40}
                  value={config.marginMm}
                  onChange={(e) => setConfig({ ...config, marginMm: Number(e.target.value) || 20 })}
                  className="w-full bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl px-3 py-2.5 text-xs font-bold text-[#26201B]"
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              {[
                {
                  key: 'showKopSurat' as const,
                  label: 'Tampilkan Kop Surat Resmi Desa',
                  desc: 'Otomatis menyertakan logo & alamat balai desa di bagian atas surat.',
                },
                {
                  key: 'showQrVerifikasi' as const,
                  label: 'Sertakan QR Code Verifikasi',
                  desc: 'Menampilkan tautan verifikasi keaslian surat pada bagian tanda tangan.',
                },
              ].map((opt) => (
                <div
                  key={opt.key}
                  className="flex items-center justify-between gap-3 p-3.5 bg-[#F6F2EA] rounded-2xl border border-[#E3DAC8]"
                >
                  <div>
                    <p className="text-xs font-bold text-[#26201B]">{opt.label}</p>
                    <p className="text-[11px] text-[#6B6156]">{opt.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfig({ ...config, [opt.key]: !config[opt.key] })}
                    className={`w-11 h-6 rounded-full relative transition-colors shrink-0 cursor-pointer ${
                      config[opt.key] ? 'bg-[#1B4332]' : 'bg-[#D6CBB8]'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 bg-[#FFFDF8] rounded-full absolute top-0.5 shadow-sm transition-all ${
                        config[opt.key] ? 'left-[22px]' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2.5 bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] rounded-xl text-xs font-bold flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            Simpan Preferensi Cetak
          </button>
        </div>

        <div className="md:col-span-2 bg-[#1B4332] text-[#FFFDF8] p-6 rounded-3xl border border-[#275A44] flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="w-11 h-11 rounded-xl bg-[#C68B2C]/25 text-[#E8B85C] flex items-center justify-center">
              <FileText size={22} />
            </div>
            <h3 className="font-serif text-lg font-bold">Uji Cetak Browser</h3>
            <p className="text-xs text-[#D8E8DF]/85 leading-relaxed">
              Karena aplikasi berjalan di cloud Vercel, pencetakan dokumen memanfaatkan dialog cetak sistem operasi agar mendukung semua printer USB maupun jaringan kantor desa.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="w-full py-3 bg-[#FFFDF8] hover:bg-[#FBF3E0] text-[#1B4332] rounded-xl text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Buka Dialog Uji Cetak
          </button>
        </div>
      </div>
    </div>
  );
}
