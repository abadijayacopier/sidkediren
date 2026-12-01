'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import {
  Bot,
  Send,
  KeyRound,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Smartphone,
  Globe,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { getAdminChatSessions, sendAdminChatReply } from '@/app/actions/chat-ai';
import { getSystemSetting, saveSystemSetting } from '@/app/actions/system-settings';

interface ChatMessageItem {
  id: number;
  sender: string;
  content: string;
  createdAt: string;
}

interface ChatSessionItem {
  id: string;
  sessionCode: string;
  pengirimNama: string;
  pengirimNik: string | null;
  pengirimRole: string;
  channel: string;
  eskalasiAdmin: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessageItem[];
}

export default function AdminChatAiPage() {
  const [sessions, setSessions] = useState<ChatSessionItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [replyText, setReplyText] = useState('');
  const [markDone, setMarkDone] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);

  // Gemini API Key configuration
  const [showConfig, setShowConfig] = useState(false);
  const [geminiKey, setGeminiKey] = useState('');
  const [hasKey, setHasKey] = useState(false);
  const [savingKey, setSavingKey] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [list, cfg] = await Promise.all([
        getAdminChatSessions(),
        getSystemSetting('ai_chat', { geminiApiKey: '' }),
      ]);
      setSessions(list as ChatSessionItem[]);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id);
      }
      if (cfg?.geminiApiKey) {
        setGeminiKey(cfg.geminiApiKey);
        setHasKey(true);
      } else {
        setHasKey(false);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const activeSession = sessions.find((s) => s.id === selectedId) || sessions[0] || null;
  const escalatedCount = sessions.filter((s) => s.eskalasiAdmin).length;

  const handleSaveGeminiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingKey(true);
    try {
      const res = await saveSystemSetting('ai_chat', { geminiApiKey: geminiKey.trim() });
      if (!res.success) {
        Swal.fire('Gagal', res.error || 'Tidak dapat menyimpan API Key.', 'error');
        return;
      }
      setHasKey(Boolean(geminiKey.trim()));
      Swal.fire({
        icon: 'success',
        title: geminiKey.trim() ? 'Gemini AI Diaktifkan!' : 'Kembali ke Mode Smart Desa KB',
        timer: 1400,
        showConfirmButton: false,
      });
      setShowConfig(false);
    } finally {
      setSavingKey(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession || !replyText.trim()) return;
    setSendingReply(true);
    try {
      const res = await sendAdminChatReply(activeSession.id, replyText, markDone);
      if (!res.success) {
        Swal.fire('Gagal', res.error || 'Gagal mengirim balasan.', 'error');
        return;
      }
      setReplyText('');
      setMarkDone(false);
      await loadAll();
    } finally {
      setSendingReply(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <section className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#1B4332] text-[#E8B85C] flex items-center justify-center shrink-0">
            <Bot size={24} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#26201B]">
                Layanan Chat AI &amp; Inbox Admin
              </h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                  hasKey
                    ? 'bg-[#E6F0EA] text-[#1B4332]'
                    : 'bg-[#FBF3E0] text-[#9A6714]'
                }`}
              >
                {hasKey ? 'Hybrid Gemini AI Aktif' : 'Smart Desa KB Aktif'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#6B6156] mt-1">
              Pantau percakapan warga dari Website &amp; Android Flutter, serta balas langsung sesi
              yang dieskalasi ke Admin Desa.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowConfig(!showConfig)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FBF3E0] hover:bg-[#C68B2C] text-[#9A6714] hover:text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <KeyRound size={15} />
            {showConfig ? 'Tutup Konfigurasi AI' : 'Atur Gemini API Key'}
          </button>
          <button
            type="button"
            onClick={loadAll}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E6F0EA] hover:bg-[#1B4332] text-[#1B4332] hover:text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <RefreshCw size={15} /> Segarkan
          </button>
        </div>
      </section>

      {/* Collapsible Gemini API Key Settings */}
      {showConfig && (
        <section className="bg-[#FFFDF8] rounded-3xl border border-[#C68B2C]/40 p-6 shadow-sm space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FBF3E0] text-[#9A6714] flex items-center justify-center shrink-0">
              <Sparkles size={20} />
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold text-[#26201B]">
                Konfigurasi Mode Hybrid AI (Google Gemini 2.0 Flash)
              </h2>
              <p className="text-xs text-[#6B6156] mt-0.5 leading-relaxed">
                Opsional: Masukkan <strong>Gemini API Key</strong> gratis dari Google AI Studio agar
                asisten menjawab percakapan bebas berbasis data Neon Desa Kediren secara dinamis.
                Jika dikosongkan, sistem otomatis memakai <strong>Smart Desa Knowledge Engine</strong>{' '}
                (100% gratis tanpa kuota eksternal).
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveGeminiKey} className="flex flex-col sm:flex-row gap-3">
            <input
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="AIzaSy... (kosongkan untuk mode Smart Desa KB bawaan)"
              className="flex-1 px-4 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-mono font-semibold text-[#26201B]"
            />
            <button
              type="submit"
              disabled={savingKey}
              className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {savingKey ? 'Menyimpan...' : 'Simpan Konfigurasi AI'}
            </button>
          </form>
        </section>
      )}

      {/* Split Inbox View */}
      {loading ? (
        <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] p-16 flex flex-col items-center gap-3 text-[#6B6156]">
          <Loader2 size={28} className="animate-spin text-[#1B4332]" />
          <p className="text-xs font-bold">Memuat percakapan warga...</p>
        </div>
      ) : sessions.length === 0 ? (
        <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] p-14 text-center space-y-2">
          <MessageSquare size={32} className="mx-auto text-[#8B7F72]" />
          <h3 className="font-serif text-lg font-bold text-[#26201B]">
            Belum Ada Percakapan AI Masuk
          </h3>
          <p className="text-xs text-[#6B6156]">
            Percakapan dari widget &ldquo;Tanya AI Desa&rdquo; di web publik maupun aplikasi Flutter
            Android akan muncul di sini secara otomatis.
          </p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-5 min-h-[540px]">
          {/* Session List */}
          <div className="lg:col-span-4 bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] overflow-hidden flex flex-col">
            <div className="px-5 py-4 bg-[#FAF6EE] border-b border-[#ECE5D8] flex items-center justify-between">
              <p className="text-xs font-bold text-[#26201B]">Daftar Sesi ({sessions.length})</p>
              {escalatedCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#FAEDE7] text-[#B8502A] text-[10px] font-extrabold">
                  {escalatedCount} Butuh Admin
                </span>
              )}
            </div>

            <div className="divide-y divide-[#F0E9DC] overflow-y-auto max-h-[520px]">
              {sessions.map((s) => {
                const active = activeSession?.id === s.id;
                const lastMsg = s.messages[s.messages.length - 1];
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedId(s.id)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      active ? 'bg-[#E6F0EA]/80' : 'hover:bg-[#FAF6EE]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#26201B] truncate">
                          {s.pengirimNama}
                        </p>
                        <p className="text-[10px] font-mono text-[#8B7F72]">{s.sessionCode}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F6F2EA] text-[#6B6156] text-[9px] font-bold shrink-0">
                        {s.channel === 'ANDROID' ? <Smartphone size={10} /> : <Globe size={10} />}
                        {s.channel}
                      </span>
                    </div>

                    {lastMsg && (
                      <p className="text-[11px] text-[#6B6156] line-clamp-1 mt-1.5">
                        {lastMsg.content}
                      </p>
                    )}

                    <div className="flex items-center justify-between mt-2">
                      {s.eskalasiAdmin ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#B8502A]">
                          <AlertCircle size={11} /> Eskalasi Admin
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#2D6A4F]">
                          <CheckCircle2 size={11} /> {s.status}
                        </span>
                      )}
                      <span className="text-[10px] text-[#8B7F72]">
                        {new Date(s.updatedAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Conversation Thread */}
          <div className="lg:col-span-8 bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] overflow-hidden flex flex-col">
            {activeSession ? (
              <>
                <div className="px-6 py-4 bg-[#1B4332] text-[#FFFDF8] flex items-center justify-between">
                  <div>
                    <h2 className="font-serif text-base font-bold">{activeSession.pengirimNama}</h2>
                    <p className="text-[11px] text-[#D8E8DF]">
                      {activeSession.pengirimRole} · Channel {activeSession.channel} ·{' '}
                      {activeSession.sessionCode}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                      activeSession.eskalasiAdmin
                        ? 'bg-[#B8502A] text-white'
                        : 'bg-white/15 text-[#E8B85C]'
                    }`}
                  >
                    {activeSession.status}
                  </span>
                </div>

                <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[380px] bg-[#F6F2EA]">
                  {activeSession.messages.map((m) => {
                    const isUser = m.sender === 'USER';
                    const isAdmin = m.sender === 'ADMIN';
                    return (
                      <div key={m.id} className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[82%] px-4 py-3 rounded-2xl text-xs leading-relaxed whitespace-pre-line shadow-sm ${
                            isAdmin
                              ? 'bg-[#1B4332] text-[#FFFDF8] rounded-br-sm'
                              : isUser
                                ? 'bg-[#FFFDF8] text-[#26201B] border border-[#E3DAC8] rounded-bl-sm'
                                : 'bg-[#FBF3E0] text-[#26201B] border border-[#C68B2C]/35 rounded-bl-sm'
                          }`}
                        >
                          <p
                            className={`text-[10px] font-extrabold uppercase tracking-wider mb-1 ${
                              isAdmin
                                ? 'text-[#E8B85C]'
                                : isUser
                                  ? 'text-[#2D6A4F]'
                                  : 'text-[#9A6714]'
                            }`}
                          >
                            {isAdmin ? 'Admin Desa' : isUser ? 'Warga' : 'Asisten AI'}
                          </p>
                          {m.content.replace(/\*\*/g, '')}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleSendReply}
                  className="p-4 bg-[#FFFDF8] border-t border-[#E3DAC8] space-y-2.5"
                >
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Tulis balasan langsung sebagai Admin Desa..."
                      className="flex-1 px-4 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold text-[#26201B]"
                    />
                    <button
                      type="submit"
                      disabled={sendingReply || !replyText.trim()}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      <Send size={14} /> Balas
                    </button>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs text-[#6B6156] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={markDone}
                      onChange={(e) => setMarkDone(e.target.checked)}
                      className="accent-[#1B4332]"
                    />
                    Tandai eskalasi selesai setelah membalas
                  </label>
                </form>
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
