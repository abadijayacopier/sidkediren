'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  Bot,
  Send,
  X,
  UserCheck,
  Sparkles,
  RefreshCw,
  Loader2,
  PhoneCall,
} from 'lucide-react';

interface ChatMsg {
  id: string | number;
  sender: 'USER' | 'AI' | 'ADMIN';
  content: string;
  createdAt?: string;
}

const QUICK_PROMPTS = [
  'Cara buat surat SKTM / Domisili',
  'Cara kirim Lapor Warga',
  'Info Transparansi APBDes',
  'Jadwal Posyandu Balita',
  'Jam pelayanan Balai Desa',
];

export default function SmartDesaChatWidget() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [sessionCode, setSessionCode] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      sender: 'AI',
      content:
        'Sugeng rawuh! Saya Asisten AI **Smart Desa Kediren**. Ada yang bisa saya bantu terkait surat, Lapor Warga, APBDes, atau layanan Balai Desa?',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [modeLabel, setModeLabel] = useState<'AI HYBRID' | 'GEMINI' | 'SMART_DESA_KB'>('AI HYBRID');
  const [escalated, setEscalated] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Hide floating widget on admin, login, and print routes
  const isHidden =
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/login') ||
    pathname?.startsWith('/print');

  useEffect(() => {
    if (typeof window === 'undefined' || isHidden) return;
    let code = localStorage.getItem('sid_kediren_chat_session');
    if (!code) {
      code = `WEB-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
      localStorage.setItem('sid_kediren_chat_session', code);
    }
    setSessionCode(code);
  }, [isHidden]);

  const syncHistory = async (code: string) => {
    if (!code) return;
    try {
      const res = await fetch(`/api/chat-ai?sessionCode=${encodeURIComponent(code)}`);
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.messages) && data.messages.length > 0) {
        setMessages(data.messages);
        setEscalated(Boolean(data.eskalasiAdmin));
      }
    } catch {}
  };

  useEffect(() => {
    if (isOpen && sessionCode) {
      syncHistory(sessionCode);
    }
  }, [isOpen, sessionCode]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  if (isHidden) return null;

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || sending) return;

    const tempMsg: ChatMsg = { id: `u-${Date.now()}`, sender: 'USER', content: clean };
    setMessages((prev) => [...prev, tempMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/chat-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionCode,
          message: clean,
          channel: 'WEB',
        }),
      });
      const data = await res.json();
      if (data?.reply) {
        if (data.mode === 'GEMINI' || data.mode === 'SMART_DESA_KB') {
          setModeLabel(data.mode);
        }
        setMessages((prev) => [
          ...prev,
          { id: `ai-${Date.now()}`, sender: 'AI', content: data.reply },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            sender: 'AI',
            content: 'Maaf, koneksi sedang sibuk. Silakan coba lagi atau hubungi Admin Desa.',
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'AI',
          content: 'Gagal terhubung ke server AI Desa. Periksa koneksi internet Anda.',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleEscalate = async () => {
    if (sending) return;
    setSending(true);
    try {
      const res = await fetch('/api/chat-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionCode,
          escalate: true,
          channel: 'WEB',
        }),
      });
      const data = await res.json();
      setEscalated(true);
      if (data?.reply) {
        setMessages((prev) => [
          ...prev,
          { id: `esc-${Date.now()}`, sender: 'AI', content: data.reply },
        ]);
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className={`fixed z-[45] print:hidden ${
        isOpen
          ? 'bottom-3 inset-x-3 sm:inset-x-auto sm:bottom-5 sm:right-5'
          : 'bottom-4 right-4 sm:bottom-5 sm:right-5'
      }`}
    >
      {isOpen ? (
        <div className="w-full sm:w-[390px] h-[540px] max-h-[82dvh] bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-[#1B4332] text-[#FFFDF8] px-4 py-3.5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#C68B2C] text-[#FFFDF8] flex items-center justify-center shrink-0">
                <Bot size={19} />
              </div>
              <div className="min-w-0">
                <p className="font-serif font-bold text-sm leading-tight truncate">
                  Asisten AI Desa Kediren
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-[#E8B85C] animate-pulse" />
                  <span className="text-[10px] font-bold text-[#D8E8DF] uppercase tracking-wider">
                    {escalated
                      ? 'Terhubung Admin Desa'
                      : modeLabel === 'GEMINI'
                        ? 'Gemini AI Online'
                        : 'Smart Desa AI Aktif'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => syncHistory(sessionCode)}
                title="Muat balasan terbaru Admin"
                aria-label="Muat balasan terbaru Admin"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#D8E8DF] hover:bg-white/10 cursor-pointer"
              >
                <RefreshCw size={15} />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup chat"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#D8E8DF] hover:bg-white/10 cursor-pointer"
              >
                <X size={17} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F6F2EA]">
            {messages.map((m) => {
              const isUser = m.sender === 'USER';
              const isAdmin = m.sender === 'ADMIN';
              return (
                <div key={m.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[84%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-line shadow-sm ${
                      isUser
                        ? 'bg-[#1B4332] text-[#FFFDF8] rounded-br-sm'
                        : isAdmin
                          ? 'bg-[#FBF3E0] text-[#26201B] border border-[#C68B2C]/40 rounded-bl-sm'
                          : 'bg-[#FFFDF8] text-[#26201B] border border-[#E3DAC8] rounded-bl-sm'
                    }`}
                  >
                    {isAdmin && (
                      <p className="text-[10px] font-extrabold text-[#9A6714] uppercase tracking-wider mb-1">
                        Admin Desa Kediren
                      </p>
                    )}
                    {m.content.replace(/\*\*/g, '')}
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2.5 rounded-2xl bg-[#FFFDF8] border border-[#E3DAC8] text-xs text-[#6B6156] inline-flex items-center gap-2">
                  <Loader2 size={14} className="animate-spin text-[#1B4332]" />
                  Asisten sedang mengetik...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Chips + Escalate */}
          <div className="px-3 py-2 bg-[#FAF6EE] border-t border-[#ECE5D8] space-y-2 shrink-0">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-[#FFFDF8] hover:bg-[#E6F0EA] text-[#1B4332] border border-[#E3DAC8] text-[10px] font-bold transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleEscalate}
                disabled={sending}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-[#FBF3E0] hover:bg-[#C68B2C] text-[#9A6714] hover:text-white text-[11px] font-bold transition-colors cursor-pointer"
              >
                <UserCheck size={13} />
                {escalated ? 'Menunggu Balasan Admin' : 'Hubungkan ke Admin Desa'}
              </button>
              <a
                href="https://wa.me/6285655620979"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 py-1.5 px-2.5 rounded-xl bg-[#E6F0EA] hover:bg-[#1B4332] text-[#1B4332] hover:text-white text-[11px] font-bold transition-colors"
              >
                <PhoneCall size={12} /> WA
              </a>
            </div>
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 bg-[#FFFDF8] border-t border-[#E3DAC8] flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tulis pertanyaan Anda..."
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold text-[#26201B] focus:outline-none focus:border-[#2D6A4F]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Kirim pesan"
              className="w-10 h-10 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] flex items-center justify-center disabled:opacity-50 cursor-pointer shrink-0"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group flex items-center gap-2.5 pl-4 pr-5 py-3.5 rounded-full bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] shadow-xl shadow-[#1B4332]/30 border border-[#C68B2C]/50 transition-all hover:scale-105 cursor-pointer"
        >
          <span className="relative flex items-center justify-center">
            <Sparkles size={19} className="text-[#E8B85C]" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#E8B85C] animate-ping" />
          </span>
          <span className="text-xs font-bold tracking-wide">Tanya AI Desa</span>
        </button>
      )}
    </div>
  );
}
