'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Swal from 'sweetalert2';
import {
  ArrowLeft,
  History,
  Search,
  RefreshCw,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Loader2,
  User,
  Clock,
} from 'lucide-react';
import { getActivityLogs, clearActivityLogs } from '@/app/actions/activity-log';

const MODULES = [
  'ALL',
  'PENDUDUK',
  'SURAT',
  'APBDES',
  'BACKUP',
  'LAPORAN',
  'SHEETS',
  'PENGATURAN',
  'PENGGUNA',
  'SISTEM',
];

export default function LogAktivitasPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [selectedModule, setSelectedModule] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadLogs = async (mod = selectedModule, q = search) => {
    setLoading(true);
    try {
      const res = await getActivityLogs({ module: mod, search: q, limit: 120 });
      setLogs(res.logs);
      setTotal(res.total);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs(selectedModule, search);
  }, [selectedModule]);

  const handleClearLogs = async () => {
    const confirm = await Swal.fire({
      title: 'Bersihkan Log Aktivitas?',
      text: 'Seluruh catatan riwayat lama akan dihapus dan diganti 1 catatan pembersihan.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#B8502A',
      cancelButtonColor: '#6B6156',
      confirmButtonText: 'Ya, Bersihkan',
      cancelButtonText: 'Batal',
    });

    if (!confirm.isConfirmed) return;
    await clearActivityLogs();
    await loadLogs('ALL', '');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/settings"
            className="w-10 h-10 bg-[#FFFDF8] rounded-xl border border-[#E3DAC8] flex items-center justify-center text-[#6B6156] hover:text-[#1B4332] hover:border-[#2D6A4F] transition-colors shrink-0"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#26201B] flex items-center gap-3">
              <span className="w-10 h-10 bg-[#E6F0EA] text-[#1B4332] rounded-xl flex items-center justify-center">
                <History size={20} />
              </span>
              Log Aktivitas &amp; Jejak Audit
            </h1>
            <p className="text-[#6B6156] text-xs sm:text-sm mt-1">
              Pantau setiap perubahan konfigurasi, ekspor laporan, backup/restore, dan sinkronisasi data desa.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadLogs(selectedModule, search)}
            className="px-3.5 py-2.5 rounded-xl bg-[#FFFDF8] hover:bg-[#E6F0EA] border border-[#E3DAC8] text-[#1B4332] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Muat Ulang
          </button>
          <button
            type="button"
            onClick={handleClearLogs}
            className="px-3.5 py-2.5 rounded-xl bg-[#FAEDE7] hover:bg-[#B8502A] text-[#B8502A] hover:text-white border border-[#B8502A]/25 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 size={14} /> Bersihkan
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-[#FFFDF8] p-5 rounded-3xl border border-[#E3DAC8] shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B7F72]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') loadLogs(selectedModule, search);
              }}
              placeholder="Cari nama petugas, aksi, atau deskripsi aktivitas..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold text-[#26201B] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F]"
            />
          </div>
          <button
            type="button"
            onClick={() => loadLogs(selectedModule, search)}
            className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] text-xs font-bold cursor-pointer"
          >
            Cari Log
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {MODULES.map((mod) => (
            <button
              key={mod}
              type="button"
              onClick={() => setSelectedModule(mod)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                selectedModule === mod
                  ? 'bg-[#1B4332] text-[#FFFDF8]'
                  : 'bg-[#F6F2EA] text-[#6B6156] hover:bg-[#E6F0EA] hover:text-[#1B4332]'
              }`}
            >
              {mod === 'ALL' ? `Semua (${total})` : mod}
            </button>
          ))}
        </div>
      </div>

      {/* Card Timeline Feed */}
      {loading ? (
        <div className="py-16 flex items-center justify-center text-[#6B6156] gap-2 text-sm font-semibold">
          <Loader2 className="animate-spin text-[#1B4332]" size={20} /> Memuat riwayat aktivitas...
        </div>
      ) : logs.length === 0 ? (
        <div className="bg-[#FFFDF8] p-12 rounded-3xl border border-[#E3DAC8] text-center space-y-2">
          <History size={32} className="text-[#B8AFA0] mx-auto" />
          <p className="font-bold text-sm text-[#26201B]">Belum ada catatan aktivitas</p>
          <p className="text-xs text-[#6B6156]">
            Aktivitas ekspor laporan, backup/restore, sinkronisasi Google Sheets, dan perubahan pengaturan akan otomatis muncul di sini.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3.5">
          {logs.map((log) => {
            const isError = log.status === 'ERROR';
            const isWarn = log.status === 'WARNING';
            return (
              <div
                key={log.id}
                className="bg-[#FFFDF8] p-4 rounded-2xl border border-[#E3DAC8] shadow-sm flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#E6F0EA] text-[#1B4332] text-[10px] font-extrabold uppercase tracking-wider">
                      {log.module}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-[#F6F2EA] text-[#6B6156] text-[10px] font-bold font-mono">
                      {log.action}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      isError
                        ? 'bg-[#FAEDE7] text-[#B8502A]'
                        : isWarn
                          ? 'bg-[#FBF3E0] text-[#9A6714]'
                          : 'bg-[#E6F0EA] text-[#1B4332]'
                    }`}
                  >
                    {isError ? (
                      <XCircle size={11} />
                    ) : isWarn ? (
                      <AlertTriangle size={11} />
                    ) : (
                      <CheckCircle2 size={11} />
                    )}
                    {log.status}
                  </span>
                </div>

                <p className="text-xs font-semibold text-[#26201B] leading-relaxed">{log.summary}</p>

                <div className="pt-2 border-t border-[#F0E9DC] flex items-center justify-between text-[11px] text-[#8B7F72]">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#6B6156]">
                    <User size={12} /> {log.actor} ({log.role})
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock size={12} />
                    {new Intl.DateTimeFormat('id-ID', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    }).format(new Date(log.createdAt))}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
