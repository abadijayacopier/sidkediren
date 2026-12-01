'use client';

import React, { useEffect, useState } from 'react';
import {
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
  Package,
  GitBranch,
  Database,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';
import { getSystemHealth } from '@/app/actions/system-settings';

const CHANGELOG = [
  {
    version: 'v3.0.0',
    date: 'Rilis Smart Desa Terpadu',
    current: true,
    changes: [
      'Fitur Lapor Warga bertiket (LPR-YYYY-XXXX) dengan lacak status publik & dashboard admin',
      'Layanan Surat Lengkap: 14 template surat standar nasional Kemendagri siap sinkron 1-klik',
      'Integrasi Multi-Role Login terpadu (Warga → /portal, Ketua RT/Kasun → /rt, Kaur/Kasi/Admin → /admin)',
      'Keuangan Kas Desa (BKU), Kas RT, TP PKK, Posyandu, Karang Taruna & BUMDes (Permendagri 20/2018) + Ekspor Excel & PDF',
      'Portal Berita Smart Desa, Halaman Tentang Aplikasi (Developer Supriyanto — Abadi Jaya 085655620979)',
      'Asisten Chat AI Desa Hybrid (Gemini API + Smart Desa Knowledge Engine) & Inbox Eskalasi Admin',
      'Aplikasi Android Flutter Smart Desa (/mobile_flutter) + Auto-Build APK via GitHub Actions',
    ],
  },
  {
    version: 'v2.2.0',
    date: 'Rilis Cloud Neon',
    current: false,
    changes: [
      'Migrasi penuh database dari MySQL ke Neon PostgreSQL (Serverless Cloud)',
      'Fitur baru Google Sheets Auto-Create & Sync (6 modul laporan desa otomatis)',
      'Migrasi PKK Dasawisma & Custom Layer GIS dari localStorage ke database Neon',
      'Refactor antarmuka Admin bertema modern pedesaan (Hijau Sawah & Krem Hangat)',
      'Perbaikan autentikasi sesi & akses Pusat Pengaturan pada Vercel Edge',
    ],
  },
  {
    version: 'v2.1.0',
    date: 'Mei 2026',
    current: false,
    changes: [
      'Mobile responsive layout dengan Bottom Navigation bar',
      'BPN Cadastral Plotter pada Pemetaan Wilayah GIS',
      'Modul e-KMS Posyandu terintegrasi data kependudukan',
    ],
  },
  {
    version: 'v2.0.0',
    date: 'Rilis Awal',
    current: false,
    changes: [
      'Sistem Informasi Desa Kediren berbasis Next.js App Router',
      'Manajemen Kependudukan, KK, Mutasi, dan Persuratan QR Code',
      'Transparansi APBDes dan Portal Layanan Mandiri Warga',
    ],
  },
];

export default function UpdatePage() {
  const [health, setHealth] = useState<Awaited<ReturnType<typeof getSystemHealth>> | null>(null);
  const [checking, setChecking] = useState(true);

  const check = async () => {
    setChecking(true);
    try {
      setHealth(await getSystemHealth());
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    check();
  }, []);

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
              <RefreshCw size={20} />
            </span>
            Versi &amp; Pembaruan Sistem
          </h1>
          <p className="text-[#6B6156] text-xs sm:text-sm mt-1">
            Pembaruan otomatis terhubung langsung ke GitHub (`main`) dan Vercel CI/CD.
          </p>
        </div>
      </div>

      {/* Live Environment Banner */}
      <div className="bg-[#1B4332] text-[#FFFDF8] p-6 rounded-3xl border border-[#275A44] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Package size={18} className="text-[#E8B85C]" />
            <span className="font-serif font-bold text-lg">SID Desa Kediren v3.0.0 — Smart Desa</span>
          </div>
          <p className="text-xs text-[#D8E8DF]/85 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <GitBranch size={13} /> Branch: main (Auto-Deploy Vercel)
            </span>
            <span className="inline-flex items-center gap-1">
              <Database size={13} /> Neon PostgreSQL:{' '}
              {health?.ok ? `${health.dbSize} (${health.latencyMs} ms)` : 'Memeriksa...'}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={check}
          disabled={checking}
          className="px-4 py-2.5 rounded-xl bg-[#FFFDF8] hover:bg-[#FBF3E0] text-[#1B4332] text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer shrink-0"
        >
          {checking ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
          Cek Status Sistem
        </button>
      </div>

      {/* Changelog List */}
      <div className="space-y-4">
        {CHANGELOG.map((rel) => (
          <div
            key={rel.version}
            className="bg-[#FFFDF8] p-6 rounded-3xl border border-[#E3DAC8] shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-serif font-bold text-base text-[#26201B]">{rel.version}</span>
                {rel.current && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#E6F0EA] text-[#1B4332]">
                    Versi Aktif
                  </span>
                )}
              </div>
              <span className="text-xs text-[#8B7F72] font-semibold">{rel.date}</span>
            </div>
            <ul className="space-y-2">
              {rel.changes.map((c, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs text-[#6B6156]">
                  <CheckCircle2 size={14} className="text-[#2D6A4F] shrink-0 mt-0.5" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
