'use client';

import React, { useEffect, useState } from 'react';
import {
  Shield,
  ArrowLeft,
  Globe,
  CheckCircle2,
  AlertCircle,
  Save,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';
import { getSystemSetting, saveSystemSetting } from '@/app/actions/system-settings';

interface EdgeSecurityConfig {
  domain: string;
  cloudflareZoneId: string;
  forceHttps: boolean;
  botProtection: boolean;
  maintenanceMode: boolean;
}

const DEFAULT_EDGE: EdgeSecurityConfig = {
  domain: 'desa-kediren.vercel.app',
  cloudflareZoneId: '',
  forceHttps: true,
  botProtection: true,
  maintenanceMode: false,
};

export default function CloudflarePage() {
  const [config, setConfig] = useState<EdgeSecurityConfig>(DEFAULT_EDGE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    getSystemSetting<EdgeSecurityConfig>('cloudflare', DEFAULT_EDGE)
      .then((res) => setConfig(res))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    const res = await saveSystemSetting('cloudflare', config);
    setSaving(false);
    setFeedback(
      res.success
        ? { type: 'success', message: 'Konfigurasi domain & keamanan Edge berhasil disimpan.' }
        : { type: 'error', message: res.error || 'Gagal menyimpan konfigurasi.' }
    );
  };

  if (loading) {
    return (
      <div className="py-16 flex items-center justify-center text-[#6B6156] gap-2 text-sm font-semibold">
        <Loader2 className="animate-spin text-[#1B4332]" size={20} /> Memuat pengaturan keamanan...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">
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
              <Shield size={20} />
            </span>
            Domain &amp; Keamanan Edge
          </h1>
          <p className="text-[#6B6156] text-xs sm:text-sm mt-1">
            Pengaturan domain resmi desa, proteksi SSL/HTTPS Vercel Edge, dan Cloudflare DNS.
          </p>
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

      <div className="bg-[#FFFDF8] p-6 rounded-3xl border border-[#E3DAC8] shadow-sm space-y-5">
        <div className="flex items-center gap-2.5 pb-4 border-b border-[#ECE5D8]">
          <Globe size={18} className="text-[#2D6A4F]" />
          <h2 className="font-bold text-[#26201B] text-sm">Domain &amp; Proteksi Akses</h2>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#6B6156] mb-1.5">Domain Aktif</label>
            <input
              type="text"
              value={config.domain}
              onChange={(e) => setConfig({ ...config, domain: e.target.value })}
              placeholder="kediren.desa.id"
              className="w-full bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl px-3.5 py-2.5 text-xs font-semibold text-[#26201B]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#6B6156] mb-1.5">
              Cloudflare Zone ID (Opsional)
            </label>
            <input
              type="text"
              value={config.cloudflareZoneId}
              onChange={(e) => setConfig({ ...config, cloudflareZoneId: e.target.value })}
              placeholder="Kosongkan jika langsung via Vercel DNS"
              className="w-full bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl px-3.5 py-2.5 text-xs font-mono text-[#26201B]"
            />
          </div>
        </div>

        <div className="space-y-2.5">
          {[
            { key: 'forceHttps' as const, label: 'Paksa Koneksi HTTPS / SSL Penuh', desc: 'Mengamankan seluruh data NIK, surat, dan sesi admin.' },
            { key: 'botProtection' as const, label: 'Filter Trafik & Proteksi DDoS Edge', desc: 'Aktif otomatis pada jaringan Edge Vercel / Cloudflare.' },
            { key: 'maintenanceMode' as const, label: 'Penanda Mode Pemeliharaan', desc: 'Tandai status pemeliharaan saat dilakukan migrasi besar.' },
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

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2.5 bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] rounded-xl text-xs font-bold flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          Simpan Pengaturan Keamanan
        </button>
      </div>
    </div>
  );
}
