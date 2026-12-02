"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { KeyRound, ArrowLeft, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { changeWargaPin } from '@/app/actions/warga';

export default function UbahPinPage() {
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (newPin.length !== 6) {
      setError("PIN baru harus 6 karakter.");
      return;
    }
    if (newPin !== confirmPin) {
      setError("Konfirmasi PIN tidak cocok.");
      return;
    }

    setIsLoading(true);
    try {
      await changeWargaPin(currentPin, newPin);
      setSuccess(true);
      setTimeout(() => {
        router.push('/portal');
        router.refresh();
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Gagal mengubah PIN.");
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#F6F2EA] flex items-center justify-center p-6">
        <div className="bg-[#FFFDF8] p-8 rounded-3xl shadow-sm border border-[#E3DAC8] max-w-sm w-full text-center">
          <div className="w-16 h-16 bg-[#E6F0EA] text-[#1B4332] rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={32} />
          </div>
          <h2 className="font-serif text-xl font-bold text-[#26201B] mb-2">PIN Berhasil Diubah!</h2>
          <p className="text-[#6B6156] text-sm">Mengarahkan kembali ke dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F2EA] text-[#26201B]">
      <div className="max-w-md mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-24">
        <div className="mb-6">
          <Link
            href="/portal"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#6B6156] hover:text-[#1B4332] transition-colors py-1.5"
          >
            <ArrowLeft size={16} /> Kembali ke Dashboard
          </Link>
        </div>

        <div className="bg-[#FFFDF8] rounded-3xl shadow-sm border border-[#E3DAC8] overflow-hidden">
          <div className="p-6 md:p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="w-12 h-12 bg-[#E6F0EA] text-[#1B4332] rounded-2xl flex items-center justify-center">
                <KeyRound size={24} />
              </div>
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                aria-label={showPin ? "Sembunyikan PIN" : "Tampilkan PIN"}
                className="w-10 h-10 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-[#6B6156] hover:text-[#1B4332] flex items-center justify-center transition-colors cursor-pointer"
              >
                {showPin ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <h1 className="font-serif text-2xl font-bold text-[#26201B] tracking-tight mb-2">Ubah PIN Akses</h1>
            <p className="text-[#6B6156] text-sm mb-7">Gunakan PIN yang mudah diingat (6 karakter huruf/angka).</p>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="p-3 bg-[#FAEDE7] text-[#B8502A] rounded-xl text-sm font-semibold border border-[#B8502A]/25">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <label className="block text-xs font-bold text-[#6B6156] uppercase tracking-widest">PIN Saat Ini</label>
                <input
                  type={showPin ? "text" : "password"}
                  maxLength={6}
                  value={currentPin}
                  onChange={(e) => setCurrentPin(e.target.value.toUpperCase())}
                  className="w-full px-4 py-3 bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl focus:ring-2 focus:ring-[#1B4332]/20 focus:border-[#1B4332] outline-none uppercase font-mono tracking-widest"
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-[#6B6156] uppercase tracking-widest">
                    PIN Baru (6 Karakter)
                  </label>
                  <span className={`text-[11px] font-bold ${newPin.length === 6 ? 'text-[#1B4332]' : 'text-[#8C7F70]'}`}>
                    {newPin.length}/6
                  </span>
                </div>
                <input
                  type={showPin ? "text" : "password"}
                  maxLength={6}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.toUpperCase())}
                  className="w-full px-4 py-3 bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl focus:ring-2 focus:ring-[#1B4332]/20 focus:border-[#1B4332] outline-none uppercase font-mono tracking-widest"
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-[#6B6156] uppercase tracking-widest">
                    Konfirmasi PIN Baru
                  </label>
                  <span className={`text-[11px] font-bold ${confirmPin.length === 6 && confirmPin === newPin ? 'text-[#1B4332]' : 'text-[#8C7F70]'}`}>
                    {confirmPin.length}/6
                  </span>
                </div>
                <input
                  type={showPin ? "text" : "password"}
                  maxLength={6}
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.toUpperCase())}
                  className="w-full px-4 py-3 bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl focus:ring-2 focus:ring-[#1B4332]/20 focus:border-[#1B4332] outline-none uppercase font-mono tracking-widest"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || newPin.length !== 6 || confirmPin.length !== 6}
                className="w-full py-3.5 mt-4 bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] rounded-xl font-bold shadow-lg shadow-[#1B4332]/20 transition-all disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? "Menyimpan..." : "Simpan PIN Baru"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
