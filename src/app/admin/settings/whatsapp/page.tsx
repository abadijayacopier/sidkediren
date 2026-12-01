'use client';

import React, { useEffect, useState } from 'react';
import {
  MessageCircle,
  ArrowLeft,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Eye,
  EyeOff,
} from 'lucide-react';
import Link from 'next/link';
import { getSystemSetting, saveSystemSetting } from '@/app/actions/system-settings';

interface WhatsAppConfig {
  provider: 'fonnte' | 'wablas' | 'waha' | 'custom';
  apiUrl: string;
  apiKey: string;
  senderNumber: string;
  templateSuratSelesai: string;
  enabled: boolean;
}

const DEFAULT_WA: WhatsAppConfig = {
  provider: 'fonnte',
  apiUrl: 'https://api.fonnte.com/send',
  apiKey: '',
  senderNumber: '',
  templateSuratSelesai:
    'Yth. Bapak/Ibu {nama}, pengajuan {jenis_surat} Anda di Desa Kediren telah SELESAI dan siap diambil di Balai Desa.',
  enabled: false,
};

export default function WhatsAppSettings() {
  const [config, setConfig] = useState<WhatsAppConfig>(DEFAULT_WA);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    getSystemSetting<WhatsAppConfig>('whatsapp', DEFAULT_WA)
      .then((res) => setConfig(res))
      .finally(() => setLoading(false));
  }, []);

  const handleProviderChange = (provider: WhatsAppConfig['provider']) => {
    const presetUrls: Record<WhatsAppConfig['provider'], string> = {
      fonnte: 'https://api.fonnte.com/send',
      wablas: 'https://pati.wablas.com/api/send-message',
      waha: 'https://your-waha-server/api/sendText',
      custom: config.apiUrl,
    };
    setConfig({ ...config, provider, apiUrl: presetUrls[provider] });
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    const res = await saveSystemSetting('whatsapp', config);
    setSaving(false);
    setFeedback(
      res.success
        ? { type: 'success', message: 'Konfigurasi WhatsApp Gateway berhasil disimpan ke Neon.' }
        : { type: 'error', message: res.error || 'Gagal menyimpan konfigurasi.' }
    );
  };

  if (loading) {
    return (
      <div className="py-16 flex items-center justify-center text-[#6B6156] gap-2 text-sm font-semibold">
        <Loader2 className="animate-spin text-[#1B4332]" size={20} /> Memuat konfigurasi WhatsApp...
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
              <span className="w-10 h-10 bg-[#E6F0EA] text-[#1B4332] rounded-xl flex items-center justify-center">
                <MessageCircle size={20} />
              </span>
              WhatsApp Gateway Desa
            </h1>
            <p className="text-[#6B6156] text-xs sm:text-sm mt-1">
              Konfigurasi provider API WhatsApp untuk notifikasi status surat &amp; jadwal Posyandu warga.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setConfig({ ...config, enabled: !config.enabled })}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
            config.enabled
              ? 'bg-[#E6F0EA] border-[#2D6A4F]/30 text-[#1B4332]'
              : 'bg-[#FBF3E0] border-[#C68B2C]/30 text-[#9A6714]'
          }`}
        >
          {config.enabled ? 'Status: Aktif' : 'Status: Nonaktif'}
        </button>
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

      <div className="bg-[#FFFDF8] p-6 rounded-3xl border border-[#E3DAC8] shadow-sm space-y-5">
        <div className="flex items-center gap-2.5 pb-4 border-b border-[#ECE5D8]">
          <ShieldCheck size={18} className="text-[#2D6A4F]" />
          <h2 className="font-bold text-[#26201B] text-sm">Provider &amp; Kredensial API</h2>
        </div>

        <div className="grid sm:grid-cols-4 gap-2.5">
          {(['fonnte', 'wablas', 'waha', 'custom'] as const).map((prov) => (
            <button
              key={prov}
              type="button"
              onClick={() => handleProviderChange(prov)}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                config.provider === prov
                  ? 'bg-[#1B4332] text-[#FFFDF8] border-[#1B4332]'
                  : 'bg-[#F6F2EA] text-[#6B6156] border-[#E3DAC8] hover:border-[#2D6A4F]'
              }`}
            >
              {prov}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#6B6156] mb-1.5">Endpoint API URL</label>
            <input
              type="url"
              value={config.apiUrl}
              onChange={(e) => setConfig({ ...config, apiUrl: e.target.value })}
              placeholder="https://api.fonnte.com/send"
              className="w-full bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl px-3.5 py-2.5 text-xs font-mono text-[#26201B] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6B6156] mb-1.5">Nomor WhatsApp Resmi Desa</label>
            <input
              type="text"
              value={config.senderNumber}
              onChange={(e) => setConfig({ ...config, senderNumber: e.target.value })}
              placeholder="6285655620979"
              className="w-full bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl px-3.5 py-2.5 text-xs font-mono text-[#26201B] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#6B6156] mb-1.5">API Key / Token Gateway</label>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={config.apiKey}
              onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
              placeholder="Masukkan token API dari dashboard provider"
              className="w-full bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl px-3.5 py-2.5 text-xs font-mono text-[#26201B] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F] pr-12"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#6B6156] hover:text-[#1B4332] cursor-pointer"
            >
              {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#6B6156] mb-1.5">
            Template Pesan Surat Selesai
          </label>
          <textarea
            rows={3}
            value={config.templateSuratSelesai}
            onChange={(e) => setConfig({ ...config, templateSuratSelesai: e.target.value })}
            className="w-full bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl px-3.5 py-2.5 text-xs text-[#26201B] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F]"
          />
          <p className="text-[11px] text-[#8B7F72] mt-1">
            Variabel tersedia: <code>{'{nama}'}</code>, <code>{'{jenis_surat}'}</code>, <code>{'{nomor_surat}'}</code>.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2.5 bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] rounded-xl text-xs font-bold flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          Simpan Konfigurasi WhatsApp
        </button>
      </div>
    </div>
  );
}
