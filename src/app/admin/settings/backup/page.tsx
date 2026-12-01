'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Database,
  Download,
  Upload,
  Clock,
  HardDrive,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Shield,
  FileJson,
  Loader2,
  FileSpreadsheet,
} from 'lucide-react';
import Link from 'next/link';
import Swal from 'sweetalert2';
import { getDatabaseSize } from '@/app/actions/backupStats';

export default function BackupPage() {
  const [isExporting, setIsExporting] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [lastBackup, setLastBackup] = useState('Belum Pernah');
  const [dbSize, setDbSize] = useState('Menghitung...');
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    payload: any;
    summary: { key: string; count: number }[];
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getDatabaseSize().then((size) => setDbSize(size));
    const history = localStorage.getItem('last_db_backup');
    if (history) setLastBackup(history);
  }, []);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const response = await fetch('/api/backup');
      if (!response.ok) throw new Error('Backup gagal dibuat oleh server.');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;

      const safeDate = new Date().toISOString().split('T')[0];
      a.download = `Backup_Desa_Kediren_${safeDate}.json`;

      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      const formattedDate =
        new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeStyle: 'short' }).format(
          new Date()
        ) + ' WIB';
      localStorage.setItem('last_db_backup', formattedDate);
      setLastBackup(formattedDate);

      Swal.fire({
        icon: 'success',
        title: 'Backup Berhasil Diunduh!',
        text: `File Backup_Desa_Kediren_${safeDate}.json tersimpan aman di perangkat Anda.`,
        confirmButtonColor: '#1B4332',
      });
    } catch (error: any) {
      Swal.fire({
        icon: 'error',
        title: 'Backup Gagal',
        text: error.message || 'Gagal mengekspor database Neon.',
        confirmButtonColor: '#B8502A',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleSelectRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed?.data || typeof parsed.data !== 'object') {
        throw new Error('Struktur file JSON tidak dikenali sebagai backup SID Kediren.');
      }

      const summary = Object.entries(parsed.data)
        .filter(([, val]) => Array.isArray(val) && val.length > 0)
        .map(([key, val]) => ({ key, count: (val as any[]).length }));

      setSelectedFile({ name: file.name, payload: parsed, summary });
    } catch (err: any) {
      Swal.fire({
        icon: 'error',
        title: 'File Tidak Valid',
        text: err.message || 'Pastikan memilih file .json hasil ekspor SID Desa Kediren.',
        confirmButtonColor: '#B8502A',
      });
      setSelectedFile(null);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmRestore = async () => {
    if (!selectedFile) return;

    const confirm = await Swal.fire({
      title: 'Pulihkan Data ke Neon?',
      text: `Data dari "${selectedFile.name}" akan disinkronkan (upsert aman tanpa menghapus data lain yang tidak ada di file).`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#1B4332',
      cancelButtonColor: '#6B6156',
      confirmButtonText: 'Ya, Pulihkan Sekarang',
      cancelButtonText: 'Batal',
    });

    if (!confirm.isConfirmed) return;

    setIsRestoring(true);
    try {
      const res = await fetch('/api/backup/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(selectedFile.payload),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || 'Gagal memulihkan backup.');
      }

      setSelectedFile(null);
      getDatabaseSize().then((size) => setDbSize(size));

      Swal.fire({
        icon: 'success',
        title: 'Pemulihan Berhasil!',
        text: `${result.totalRestored} entri data berhasil dipulihkan ke Neon PostgreSQL.`,
        confirmButtonColor: '#1B4332',
      });
    } catch (err: any) {
      Swal.fire({
        icon: 'error',
        title: 'Restore Gagal',
        text: err.message || 'Terjadi kesalahan saat restore database.',
        confirmButtonColor: '#B8502A',
      });
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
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
                <Database size={20} />
              </span>
              Backup &amp; Restore Database Neon
            </h1>
            <p className="text-[#6B6156] text-xs sm:text-sm mt-1">
              Cadangkan seluruh data desa secara aman dalam format JSON atau pulihkan kembali ke Neon PostgreSQL.
            </p>
          </div>
        </div>

        <Link
          href="/admin/settings/laporan"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FBF3E0] hover:bg-[#F5E6C3] text-[#9A6714] border border-[#C68B2C]/30 text-xs font-bold transition-colors"
        >
          <FileSpreadsheet size={15} />
          Ekspor PDF / Excel
        </Link>
      </div>

      {/* Status Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-[#FFFDF8] p-5 rounded-2xl border border-[#E3DAC8] shadow-sm">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 bg-[#E6F0EA] rounded-xl flex items-center justify-center text-[#1B4332]">
              <CheckCircle2 size={18} />
            </div>
            <span className="text-[10px] font-extrabold text-[#1B4332] uppercase tracking-wider">
              Backup Terakhir
            </span>
          </div>
          <p className="text-sm font-bold text-[#26201B]">{lastBackup}</p>
        </div>

        <div className="bg-[#FFFDF8] p-5 rounded-2xl border border-[#E3DAC8] shadow-sm">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 bg-[#FBF3E0] rounded-xl flex items-center justify-center text-[#9A6714]">
              <HardDrive size={18} />
            </div>
            <span className="text-[10px] font-extrabold text-[#9A6714] uppercase tracking-wider">
              Ukuran Neon DB
            </span>
          </div>
          <p className="text-sm font-bold text-[#26201B]">{dbSize}</p>
        </div>

        <div className="bg-[#FFFDF8] p-5 rounded-2xl border border-[#E3DAC8] shadow-sm">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 bg-[#FAEDE7] rounded-xl flex items-center justify-center text-[#B8502A]">
              <Clock size={18} />
            </div>
            <span className="text-[10px] font-extrabold text-[#B8502A] uppercase tracking-wider">
              Proteksi Cloud
            </span>
          </div>
          <p className="text-sm font-bold text-[#26201B]">Neon Point-in-Time Recovery</p>
        </div>
      </div>

      {/* Action Cards: Backup & Restore */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Backup JSON */}
        <div className="bg-[#FFFDF8] p-6 rounded-3xl border border-[#E3DAC8] shadow-sm flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#1B4332] text-[#FFFDF8] flex items-center justify-center">
              <Download size={22} />
            </div>
            <h2 className="font-serif text-lg font-bold text-[#26201B]">
              Unduh Cadangan Penuh (.JSON)
            </h2>
            <p className="text-xs text-[#6B6156] leading-relaxed">
              Mengekspor seluruh 28+ tabel aktif (Wilayah, Keluarga, Penduduk, Mutasi, Surat, APBDes, Berita, Potensi, Posyandu e-KMS, PKK) tanpa menyertakan PIN/password sensitif.
            </p>
          </div>

          <button
            type="button"
            onClick={handleExport}
            disabled={isExporting}
            className="w-full py-3 px-5 bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {isExporting ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
            {isExporting ? 'Menyiapkan Backup JSON...' : 'Unduh Backup Database Sekarang'}
          </button>
        </div>

        {/* Restore JSON */}
        <div className="bg-[#FFFDF8] p-6 rounded-3xl border border-[#E3DAC8] shadow-sm flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#FBF3E0] text-[#9A6714] border border-[#C68B2C]/30 flex items-center justify-center">
              <Upload size={22} />
            </div>
            <h2 className="font-serif text-lg font-bold text-[#26201B]">
              Pulihkan Data dari File Backup
            </h2>
            <p className="text-xs text-[#6B6156] leading-relaxed">
              Unggah file <code>.json</code> hasil backup SID Kediren untuk memulihkan Profil Desa, Wilayah, Keluarga, Penduduk, dan Berita secara aman (*upsert*).
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleSelectRestoreFile}
              className="hidden"
            />

            {selectedFile && (
              <div className="p-3.5 rounded-2xl bg-[#E6F0EA] border border-[#2D6A4F]/30 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#1B4332]">
                  <FileJson size={15} />
                  <span className="truncate">{selectedFile.name}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedFile.summary.map((s) => (
                    <span
                      key={s.key}
                      className="px-2 py-0.5 rounded-md bg-[#FFFDF8] text-[10px] font-bold text-[#26201B] border border-[#E3DAC8]"
                    >
                      {s.key}: {s.count}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isRestoring}
              className="flex-1 py-3 px-4 bg-[#F6F2EA] hover:bg-[#ECE5D8] text-[#26201B] border border-[#E3DAC8] rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Upload size={15} />
              Pilih File .JSON
            </button>

            {selectedFile && (
              <button
                type="button"
                onClick={handleConfirmRestore}
                disabled={isRestoring}
                className="flex-1 py-3 px-4 bg-[#C68B2C] hover:bg-[#B27B22] text-[#FFFDF8] rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {isRestoring ? <Loader2 size={15} className="animate-spin" /> : <Shield size={15} />}
                {isRestoring ? 'Memulihkan...' : 'Mulai Restore'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Security Reminder */}
      <div className="p-4 rounded-2xl bg-[#FBF3E0] border border-[#C68B2C]/30 flex items-start gap-3">
        <AlertTriangle size={18} className="text-[#9A6714] shrink-0 mt-0.5" />
        <p className="text-xs text-[#6B6156] leading-relaxed">
          <strong className="text-[#26201B]">Rekomendasi Keamanan:</strong> Simpan file backup JSON di Google Drive resmi desa atau flashdisk kantor setiap akhir pekan. Seluruh aktivitas unduh &amp; restore otomatis tercatat di{' '}
          <Link href="/admin/settings/log-aktivitas" className="font-bold text-[#1B4332] underline">
            Log Aktivitas Sistem
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
