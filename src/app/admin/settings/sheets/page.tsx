'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileSpreadsheet,
  KeyRound,
  Loader2,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  Check,
  Code2,
} from 'lucide-react';
import {
  getSheetsConfig,
  saveSheetsConfig,
  syncToGoogleSheets,
  type SheetModuleKey,
} from '@/app/actions/sheets';

const MODULE_OPTIONS: {
  key: SheetModuleKey;
  title: string;
  sheetName: string;
  desc: string;
}[] = [
  {
    key: 'posyandu_ekms',
    title: 'Posyandu & e-KMS Balita',
    sheetName: 'Posyandu_eKMS',
    desc: 'Rekap balita, timbang terakhir, status gizi & deteksi stunting (NIK disamarkan).',
  },
  {
    key: 'mutasi_lampid',
    title: 'Mutasi Warga (LAMPID)',
    sheetName: 'Mutasi_LAMPID',
    desc: 'Laporan Lahir, Mati, Pindah, dan Datang untuk setor rutin ke Kecamatan.',
  },
  {
    key: 'agenda_surat',
    title: 'Buku Agenda Persuratan',
    sheetName: 'Agenda_Surat',
    desc: 'Log gabungan Surat Masuk & Riwayat Surat Keluar beserta statusnya.',
  },
  {
    key: 'apbdes',
    title: 'Realisasi APBDes & Program Kerja',
    sheetName: 'APBDes_Realisasi & Program_Kerja',
    desc: 'Anggaran vs realisasi per bidang, persentase capaian, dan daftar kegiatan.',
  },
  {
    key: 'statistik_penduduk',
    title: 'Statistik Kependudukan Wilayah',
    sheetName: 'Statistik_Wilayah',
    desc: 'Rekap agregat KK, Jiwa, L/P, Balita, dan Lansia per Dusun/RT (tanpa NIK).',
  },
  {
    key: 'pkk',
    title: 'Rekap Kegiatan TP PKK',
    sheetName: 'PKK_Kegiatan',
    desc: 'Log kegiatan Pokja I–IV, Dasawisma, lokasi, peserta, dan sumber dana.',
  },
];

function buildAppsScriptCode(secretToken: string) {
  const tokenValue = secretToken.trim() || 'GANTI_DENGAN_TOKEN_RAHASIA_ANDA';
  return `// ==========================================================
// SID DESA KEDIREN - AUTO-CREATE & SYNC GOOGLE SHEETS BRIDGE
// Tempel kode ini di https://script.google.com -> Deploy Web App
// ==========================================================

const SECRET_TOKEN = '${tokenValue}';

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);

    if (SECRET_TOKEN && payload.token !== SECRET_TOKEN) {
      return jsonResponse({ success: false, error: 'Token keamanan tidak valid.' });
    }

    let ss;
    if (payload.spreadsheetId) {
      try {
        ss = SpreadsheetApp.openById(payload.spreadsheetId);
      } catch (err) {
        ss = SpreadsheetApp.create(payload.spreadsheetName || 'SID Desa Kediren - Laporan Otomatis');
      }
    } else {
      ss = SpreadsheetApp.create(payload.spreadsheetName || 'SID Desa Kediren - Laporan Otomatis');
    }

    const sheets = payload.sheets || [];
    sheets.forEach(function (item) {
      let sheet = ss.getSheetByName(item.sheetName);
      if (!sheet) {
        sheet = ss.insertSheet(item.sheetName);
      } else {
        sheet.clear();
      }

      const headers = item.headers || [];
      const rows = item.rows || [];

      if (headers.length > 0) {
        sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
        const headerRange = sheet.getRange(1, 1, 1, headers.length);
        headerRange.setBackground('#047857');
        headerRange.setFontColor('#FFFFFF');
        headerRange.setFontWeight('bold');
        sheet.setFrozenRows(1);
      }

      if (rows.length > 0 && headers.length > 0) {
        sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
      }

      if (headers.length > 0) {
        sheet.autoResizeColumns(1, headers.length);
      }
    });

    // Hapus tab default "Sheet1" jika sudah ada tab laporan lain
    const defaultSheet = ss.getSheetByName('Sheet1');
    if (defaultSheet && ss.getSheets().length > 1) {
      ss.deleteSheet(defaultSheet);
    }

    return jsonResponse({
      success: true,
      spreadsheetId: ss.getId(),
      spreadsheetUrl: ss.getUrl(),
      syncedAt: new Date().toISOString(),
    });
  } catch (error) {
    return jsonResponse({ success: false, error: error.toString() });
  }
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}`;
}

export default function GoogleSheetsSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  const [webAppUrl, setWebAppUrl] = useState('');
  const [secretToken, setSecretToken] = useState('');
  const [spreadsheetName, setSpreadsheetName] = useState('SID Desa Kediren - Laporan Otomatis');
  const [spreadsheetId, setSpreadsheetId] = useState('');
  const [spreadsheetUrl, setSpreadsheetUrl] = useState('');
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const [lastSyncStatus, setLastSyncStatus] = useState<string | null>(null);
  const [enabledModules, setEnabledModules] = useState<SheetModuleKey[]>([
    'posyandu_ekms',
    'mutasi_lampid',
    'agenda_surat',
    'apbdes',
    'statistik_penduduk',
    'pkk',
  ]);
  const [counts, setCounts] = useState<Record<SheetModuleKey, number>>({
    posyandu_ekms: 0,
    mutasi_lampid: 0,
    agenda_surat: 0,
    apbdes: 0,
    statistik_penduduk: 0,
    pkk: 0,
  });

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    details?: { sheetName: string; rowCount: number }[];
  } | null>(null);

  useEffect(() => {
    getSheetsConfig()
      .then((res) => {
        setWebAppUrl(res.config.webAppUrl);
        setSecretToken(res.config.secretToken);
        setSpreadsheetName(res.config.spreadsheetName);
        setSpreadsheetId(res.config.spreadsheetId);
        setSpreadsheetUrl(res.config.spreadsheetUrl);
        setLastSyncAt(res.config.lastSyncAt);
        setLastSyncStatus(res.config.lastSyncStatus);
        setEnabledModules(res.config.enabledModules);
        setCounts(res.counts);
      })
      .catch((err) => {
        setFeedback({ type: 'error', message: err.message || 'Gagal memuat konfigurasi.' });
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleModule = (key: SheetModuleKey) => {
    setEnabledModules((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handleGenerateToken = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    let token = 'sid_kediren_';
    for (let i = 0; i < 20; i++) {
      token += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setSecretToken(token);
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    const res = await saveSheetsConfig({
      webAppUrl,
      secretToken,
      spreadsheetName,
      spreadsheetId,
      enabledModules,
    });
    setSaving(false);

    if (res.success) {
      setFeedback({ type: 'success', message: 'Konfigurasi Google Sheets berhasil disimpan ke Neon.' });
    } else {
      setFeedback({ type: 'error', message: res.error || 'Gagal menyimpan konfigurasi.' });
    }
  };

  const handleSync = async () => {
    if (!webAppUrl.trim()) {
      setFeedback({
        type: 'error',
        message: 'Isi dan simpan URL Google Apps Script Web App terlebih dahulu.',
      });
      return;
    }
    if (enabledModules.length === 0) {
      setFeedback({ type: 'error', message: 'Pilih minimal 1 modul laporan untuk disinkronkan.' });
      return;
    }

    setSyncing(true);
    setFeedback(null);

    // Pastikan konfigurasi terbaru tersimpan sebelum sync
    const saveRes = await saveSheetsConfig({
      webAppUrl,
      secretToken,
      spreadsheetName,
      spreadsheetId,
      enabledModules,
    });

    if (!saveRes.success) {
      setSyncing(false);
      setFeedback({ type: 'error', message: saveRes.error || 'Konfigurasi tidak valid.' });
      return;
    }

    const res = await syncToGoogleSheets(enabledModules);
    setSyncing(false);

    if (res.success) {
      if (res.spreadsheetId) setSpreadsheetId(res.spreadsheetId);
      if (res.spreadsheetUrl) setSpreadsheetUrl(res.spreadsheetUrl);
      setLastSyncAt(new Date().toISOString());
      setLastSyncStatus(`Sukses (${res.sheetCount} sheet, ${res.totalRows} baris)`);
      setFeedback({
        type: 'success',
        message: `Berhasil membuat & menyinkronkan ${res.sheetCount} sheet (${res.totalRows} baris data) ke Google Sheets!`,
        details: res.summary,
      });
    } else {
      setFeedback({ type: 'error', message: res.error || 'Sinkronisasi gagal.' });
    }
  };

  const handleCopyScript = async () => {
    await navigator.clipboard.writeText(buildAppsScriptCode(secretToken));
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2500);
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-16 flex flex-col items-center justify-center text-slate-400 gap-3">
        <Loader2 className="animate-spin text-emerald-600" size={28} />
        <p className="text-sm font-semibold">Memuat konfigurasi Google Sheets...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/settings"
            className="w-10 h-10 bg-white rounded-xl border border-slate-200 flex items-center justify-center text-slate-400 hover:text-emerald-600 hover:border-emerald-200 transition-all shrink-0"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                <FileSpreadsheet size={22} />
              </div>
              Google Sheets Auto-Sync
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Otomatis membuat Spreadsheet &amp; tab laporan desa di Google Drive langsung dari Neon PostgreSQL.
            </p>
          </div>
        </div>

        {spreadsheetUrl && (
          <a
            href={spreadsheetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            <ExternalLink size={15} />
            Buka Google Sheet
          </a>
        )}
      </div>

      {/* Feedback Alert */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl border flex items-start gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="text-emerald-600 shrink-0 mt-0.5" size={18} />
          ) : (
            <AlertCircle className="text-rose-600 shrink-0 mt-0.5" size={18} />
          )}
          <div className="text-sm space-y-2 flex-1">
            <p className="font-bold">{feedback.message}</p>
            {feedback.details && feedback.details.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {feedback.details.map((d) => (
                  <span
                    key={d.sheetName}
                    className="px-2.5 py-1 bg-white/80 border border-emerald-200 rounded-lg text-xs font-semibold text-emerald-800"
                  >
                    {d.sheetName}: {d.rowCount} baris
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Status Bar */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status Koneksi</p>
          <p className="text-sm font-bold text-slate-800 mt-1.5 flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                webAppUrl ? 'bg-emerald-500' : 'bg-amber-400'
              }`}
            />
            {webAppUrl ? 'Web App URL Terpasang' : 'Belum Dikonfigurasi'}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sinkronisasi Terakhir</p>
          <p className="text-sm font-bold text-slate-800 mt-1.5">
            {lastSyncAt
              ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(
                  new Date(lastSyncAt)
                )
              : 'Belum Pernah'}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hasil Terakhir</p>
          <p className="text-sm font-bold text-slate-800 mt-1.5 truncate" title={lastSyncStatus || ''}>
            {lastSyncStatus || 'Menunggu sinkronisasi pertama'}
          </p>
        </div>
      </div>

      {/* Main Config & Modules */}
      <div className="grid lg:grid-cols-5 gap-6">
        {/* Left: Config Form */}
        <div className="lg:col-span-3 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <ShieldCheck className="text-emerald-600" size={20} />
            <h2 className="font-black text-slate-800 text-base">Konfigurasi Koneksi Apps Script</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                URL Google Apps Script Web App <span className="text-rose-500">*</span>
              </label>
              <input
                type="url"
                value={webAppUrl}
                onChange={(e) => setWebAppUrl(e.target.value)}
                placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Token Keamanan (Secret Token)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={secretToken}
                  onChange={(e) => setSecretToken(e.target.value)}
                  placeholder="sid_kediren_..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleGenerateToken}
                  className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <KeyRound size={14} />
                  Generate
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Token ini otomatis masuk ke kode Apps Script di panel kanan agar hanya SID Kediren yang bisa menulis ke Sheet Anda.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Nama File Spreadsheet
                </label>
                <input
                  type="text"
                  value={spreadsheetName}
                  onChange={(e) => setSpreadsheetName(e.target.value)}
                  placeholder="SID Desa Kediren - Laporan Otomatis"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Spreadsheet ID (Opsional — Otomatis Terisi)
                </label>
                <input
                  type="text"
                  value={spreadsheetId}
                  onChange={(e) => setSpreadsheetId(e.target.value)}
                  placeholder="Kosongkan agar otomatis buat baru"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Module Selector */}
          <div className="pt-2 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider">
                Pilih Modul Laporan ({enabledModules.length}/6)
              </h3>
              <button
                type="button"
                onClick={() =>
                  setEnabledModules(
                    enabledModules.length === MODULE_OPTIONS.length
                      ? []
                      : MODULE_OPTIONS.map((m) => m.key)
                  )
                }
                className="text-xs font-bold text-emerald-600 hover:underline cursor-pointer"
              >
                {enabledModules.length === MODULE_OPTIONS.length ? 'Batalkan Semua' : 'Pilih Semua'}
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {MODULE_OPTIONS.map((mod) => {
                const checked = enabledModules.includes(mod.key);
                return (
                  <button
                    key={mod.key}
                    type="button"
                    onClick={() => toggleModule(mod.key)}
                    className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      checked
                        ? 'bg-emerald-50/70 border-emerald-300 shadow-sm'
                        : 'bg-slate-50/50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-xs text-slate-800">{mod.title}</span>
                      <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-bold text-slate-600 shrink-0">
                        {counts[mod.key]} data
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{mod.desc}</p>
                    <p className="text-[10px] font-mono text-emerald-700 mt-1.5">
                      Tab: {mod.sheetName}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || syncing}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              Simpan Konfigurasi
            </button>

            <button
              type="button"
              onClick={handleSync}
              disabled={syncing || saving}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all disabled:opacity-50 cursor-pointer"
            >
              {syncing ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <RefreshCw size={15} />
              )}
              {spreadsheetId ? 'Sinkronkan Sekarang' : 'Buat Sheet & Sinkronkan Sekarang'}
            </button>
          </div>
        </div>

        {/* Right: 4-Step Setup & Copyable Apps Script */}
        <div className="lg:col-span-2 bg-slate-900 text-slate-100 p-6 rounded-3xl shadow-sm flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400">
                <Sparkles size={16} />
              </div>
              <div>
                <h2 className="font-black text-sm text-white">Panduan Setup 2 Menit</h2>
                <p className="text-[11px] text-slate-400">Tanpa Google Cloud Console &amp; 100% Gratis</p>
              </div>
            </div>

            <ol className="space-y-2.5 text-xs text-slate-300 leading-relaxed list-decimal list-inside">
              <li>
                Klik tombol <strong className="text-white">Generate</strong> token di sebelah kiri (opsional), lalu klik{' '}
                <strong className="text-emerald-400">Salin Kode Script</strong> di bawah.
              </li>
              <li>
                Buka{' '}
                <a
                  href="https://script.google.com/home/start"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 underline font-semibold"
                >
                  script.google.com
                </a>{' '}
                → klik <strong className="text-white">New Project</strong> → hapus kode lama &amp; tempel kode yang disalin.
              </li>
              <li>
                Klik <strong className="text-white">Deploy → New deployment → Web app</strong>. Pilih{' '}
                <em>Execute as: Me</em> dan <em>Who has access: Anyone</em> → klik <strong className="text-white">Deploy</strong>.
              </li>
              <li>
                Salin <strong className="text-white">Web app URL</strong> (berakhiran <code className="text-emerald-300">/exec</code>), tempel ke form di kiri, lalu klik{' '}
                <strong className="text-emerald-400">Buat Sheet &amp; Sinkronkan</strong>!
              </li>
            </ol>

            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1.5">
                  <Code2 size={13} />
                  Kode Google Apps Script (Code.gs)
                </span>
                <button
                  type="button"
                  onClick={handleCopyScript}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedScript ? <Check size={13} /> : <Copy size={13} />}
                  {copiedScript ? 'Tersalin!' : 'Salin Kode Script'}
                </button>
              </div>

              <pre className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 text-[10px] font-mono text-emerald-200/90 overflow-x-auto max-h-72 leading-relaxed">
                {buildAppsScriptCode(secretToken)}
              </pre>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 border-t border-slate-800 pt-3">
            🔒 Privasi aman: password admin, PIN warga, dan NIK penuh tidak pernah dikirim ke Google Sheets.
          </p>
        </div>
      </div>
    </div>
  );
}
