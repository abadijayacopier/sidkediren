'use client';

import React, { useEffect, useState } from 'react';
import {
  Lock,
  ArrowLeft,
  ShieldCheck,
  AlertTriangle,
  KeyRound,
  Copy,
  Check,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import Link from 'next/link';
import { getSystemSetting, saveSystemSetting } from '@/app/actions/system-settings';

interface TwoFactorConfig {
  enabled: boolean;
  secretKey: string;
  enforceForAdmin: boolean;
  updatedAt?: string;
}

const DEFAULT_2FA: TwoFactorConfig = {
  enabled: false,
  secretKey: '',
  enforceForAdmin: true,
};

function generateBase32Secret(): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let result = '';
  for (let i = 0; i < 16; i++) {
    result += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
  }
  return result;
}

export default function TwoFactorPage() {
  const [config, setConfig] = useState<TwoFactorConfig>(DEFAULT_2FA);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    getSystemSetting<TwoFactorConfig>('2fa', DEFAULT_2FA)
      .then((res) => {
        if (!res.secretKey) {
          setConfig({ ...res, secretKey: generateBase32Secret() });
        } else {
          setConfig(res);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleToggleEnable = async (nextEnabled: boolean) => {
    setSaving(true);
    const updated: TwoFactorConfig = {
      ...config,
      enabled: nextEnabled,
      secretKey: config.secretKey || generateBase32Secret(),
      updatedAt: new Date().toISOString(),
    };
    const res = await saveSystemSetting('2fa', updated);
    if (res.success) {
      setConfig(updated);
    }
    setSaving(false);
  };

  const handleRegenerateSecret = async () => {
    const updated = { ...config, secretKey: generateBase32Secret(), updatedAt: new Date().toISOString() };
    setConfig(updated);
    await saveSystemSetting('2fa', updated);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(config.secretKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="py-16 flex items-center justify-center text-[#6B6156] gap-2 text-sm font-semibold">
        <Loader2 className="animate-spin text-[#1B4332]" size={20} /> Memuat status keamanan 2FA...
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/settings"
          className="w-10 h-10 bg-[#FFFDF8] rounded-xl border border-[#E3DAC8] flex items-center justify-center text-[#6B6156] hover:text-[#1B4332] hover:border-[#2D6A4F] transition-colors"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#26201B] flex items-center gap-3">
            <span className="w-10 h-10 bg-[#FAEDE7] text-[#B8502A] rounded-xl flex items-center justify-center">
              <Lock size={20} />
            </span>
            Keamanan 2FA Admin
          </h1>
          <p className="text-[#6B6156] text-xs sm:text-sm mt-1">
            Pengaturan kebijakan autentikasi dua faktor yang tersimpan aman di database Neon.
          </p>
        </div>
      </div>

      {/* Status Banner */}
      <div
        className={`rounded-3xl p-5 border flex items-center gap-4 ${
          config.enabled
            ? 'bg-[#E6F0EA] border-[#2D6A4F]/30'
            : 'bg-[#FAEDE7] border-[#B8502A]/30'
        }`}
      >
        <div
          className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
            config.enabled ? 'bg-[#1B4332] text-[#FFFDF8]' : 'bg-[#B8502A] text-[#FFFDF8]'
          }`}
        >
          {config.enabled ? <ShieldCheck size={24} /> : <AlertTriangle size={24} />}
        </div>
        <div className="flex-1">
          <p className={`text-sm font-extrabold ${config.enabled ? 'text-[#1B4332]' : 'text-[#993E1E]'}`}>
            {config.enabled ? 'Kebijakan 2FA Aktif' : 'Kebijakan 2FA Belum Aktif'}
          </p>
          <p className="text-xs text-[#6B6156] mt-0.5">
            {config.enabled
              ? 'Kunci rahasia Authenticator tersimpan di Neon dan siap dipakai untuk verifikasi perangkat.'
              : 'Aktifkan 2FA dan simpan kunci rahasia ke Google / Microsoft Authenticator.'}
          </p>
        </div>
      </div>

      {/* Secret Key & Controls */}
      <div className="bg-[#FFFDF8] p-6 rounded-3xl border border-[#E3DAC8] shadow-sm space-y-5">
        <div className="flex items-center gap-2.5 pb-4 border-b border-[#ECE5D8]">
          <KeyRound size={18} className="text-[#C68B2C]" />
          <h2 className="font-bold text-[#26201B] text-sm">Kunci Authenticator (TOTP Base32)</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <code className="flex-1 bg-[#F6F2EA] border border-[#E3DAC8] px-4 py-3 rounded-xl font-mono text-sm font-extrabold tracking-[0.2em] text-[#1B4332]">
            {config.secretKey}
          </code>
          <button
            type="button"
            onClick={handleCopy}
            className="px-4 py-3 rounded-xl bg-[#F6F2EA] hover:bg-[#E6F0EA] border border-[#E3DAC8] text-xs font-bold text-[#26201B] flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check size={14} className="text-[#1B4332]" /> : <Copy size={14} />}
            {copied ? 'Tersalin' : 'Salin'}
          </button>
          <button
            type="button"
            onClick={handleRegenerateSecret}
            className="px-4 py-3 rounded-xl bg-[#FBF3E0] hover:bg-[#F5E6C3] border border-[#C68B2C]/30 text-xs font-bold text-[#9A6714] flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw size={14} />
            Acak Ulang
          </button>
        </div>

        <div className="pt-2 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => handleToggleEnable(!config.enabled)}
            disabled={saving}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer ${
              config.enabled
                ? 'bg-[#B8502A] hover:bg-[#993E1E] text-white'
                : 'bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8]'
            }`}
          >
            {saving && <Loader2 size={14} className="animate-spin" />}
            {config.enabled ? 'Nonaktifkan Kebijakan 2FA' : 'Simpan & Aktifkan 2FA'}
          </button>
        </div>
      </div>
    </div>
  );
}
