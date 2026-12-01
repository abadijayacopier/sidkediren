'use client';

import React, { useEffect, useState } from 'react';
import {
  Send,
  ArrowLeft,
  Bot,
  Bell,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Save,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';
import {
  getSystemSetting,
  saveSystemSetting,
  testTelegramBot,
} from '@/app/actions/system-settings';

interface TelegramConfig {
  botToken: string;
  chatId: string;
  notifySurat: boolean;
  notifyMutasi: boolean;
  notifyBackup: boolean;
  notifyLogin: boolean;
}

const DEFAULT_CONFIG: TelegramConfig = {
  botToken: '',
  chatId: '',
  notifySurat: true,
  notifyMutasi: true,
  notifyBackup: false,
  notifyLogin: true,
};

export default function TelegramPage() {
  const [config, setConfig] = useState<TelegramConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [showToken, setShowToken] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    getSystemSetting<TelegramConfig>('telegram', DEFAULT_CONFIG)
      .then((res) => setConfig(res))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    const res = await saveSystemSetting('telegram', config);
    setSaving(false);
    setFeedback(
      res.success
        ? { type: 'success', message: 'Konfigurasi Bot Telegram berhasil disimpan ke Neon.' }
        : { type: 'error', message: res.error || 'Gagal menyimpan konfigurasi.' }
    );
  };

  const handleTest = async () => {
    setTesting(true);
    setFeedback(null);
    const res = await testTelegramBot(config.botToken, config.chatId);
    setTesting(false);
    setFeedback(
      res.success
        ? { type: 'success', message: res.message || 'Pesan tes berhasil terkirim!' }
        : { type: 'error', message: res.error || 'Gagal mengirim pesan tes.' }
    );
  };

  const toggles: { key: keyof TelegramConfig; label: string; desc: string }[] = [
    { key: 'notifySurat', label: 'Permohonan Surat Baru', desc: 'Kirim notifikasi saat warga mengajukan surat melalui Portal Mandiri.' },
    { key: 'notifyMutasi', label: 'Pencatatan Mutasi Warga', desc: 'Kirim laporan otomatis saat ada catatan lahir, mati, pindah, atau datang.' },
    { key: 'notifyBackup', label: 'Konfirmasi Backup Data', desc: 'Beritahu admin setiap kali backup database selesai diunduh.' },
    { key: 'notifyLogin', label: 'Aktivitas Login Admin', desc: 'Peringatan keamanan saat akun admin baru saja masuk.' },
  ];

  if (loading) {
    return (
      <div className="py-16 flex items-center justify-center text-[#6B6156] gap-2 text-sm font-semibold">
        <Loader2 className="animate-spin text-[#1B4332]" size={20} /> Memuat konfigurasi Telegram...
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
            <span className="w-10 h-10 bg-[#E6F0EA] text-[#1B4332] rounded-xl flex items-center justify-center">
              <Send size={20} />
            </span>
            Bot Telegram Desa
          </h1>
          <p className="text-[#6B6156] text-xs sm:text-sm mt-1">
            Hubungkan Bot Telegram resmi untuk notifikasi perangkat desa secara real-time.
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
          <Bot size={18} className="text-[#2D6A4F]" />
          <h2 className="font-bold text-[#26201B] text-sm">Kredensial Bot (@BotFather)</h2>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#6B6156] mb-1.5">Bot Token</label>
            <div className="relative">
              <input
                type={showToken ? 'text' : 'password'}
                value={config.botToken}
                onChange={(e) => setConfig({ ...config, botToken: e.target.value })}
                placeholder="123456789:ABCdefGHIjklMNOpqrSTUvwxYZ"
                className="w-full bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl px-3.5 py-2.5 text-xs font-mono text-[#26201B] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F] pr-12"
              />
              <button
                type="button"
                onClick={() => setShowToken(!showToken)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#6B6156] hover:text-[#1B4332] cursor-pointer"
              >
                {showToken ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6B6156] mb-1.5">
              Chat ID Grup / Channel Perangkat Desa
            </label>
            <input
              type="text"
              value={config.chatId}
              onChange={(e) => setConfig({ ...config, chatId: e.target.value })}
              placeholder="-1001234567890"
              className="w-full bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl px-3.5 py-2.5 text-xs font-mono text-[#26201B] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || testing}
            className="px-5 py-2.5 bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] rounded-xl text-xs font-bold flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            Simpan ke Neon
          </button>
          <button
            type="button"
            onClick={handleTest}
            disabled={testing || saving}
            className="px-5 py-2.5 bg-[#FBF3E0] hover:bg-[#F5E6C3] text-[#9A6714] border border-[#C68B2C]/30 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {testing ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            Kirim Pesan Tes Nyata
          </button>
        </div>
      </div>

      <div className="bg-[#FFFDF8] p-6 rounded-3xl border border-[#E3DAC8] shadow-sm space-y-4">
        <div className="flex items-center gap-2.5 pb-4 border-b border-[#ECE5D8]">
          <Bell size={18} className="text-[#C68B2C]" />
          <h2 className="font-bold text-[#26201B] text-sm">Preferensi Notifikasi Otomatis</h2>
        </div>

        <div className="space-y-2.5">
          {toggles.map((item) => {
            const enabled = Boolean(config[item.key]);
            return (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 p-3.5 bg-[#F6F2EA] rounded-2xl border border-[#E3DAC8]"
              >
                <div>
                  <p className="text-sm font-bold text-[#26201B]">{item.label}</p>
                  <p className="text-xs text-[#6B6156]">{item.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfig({ ...config, [item.key]: !enabled })}
                  className={`w-11 h-6 rounded-full relative transition-colors shrink-0 cursor-pointer ${
                    enabled ? 'bg-[#1B4332]' : 'bg-[#D6CBB8]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 bg-[#FFFDF8] rounded-full absolute top-0.5 shadow-sm transition-all ${
                      enabled ? 'left-[22px]' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
