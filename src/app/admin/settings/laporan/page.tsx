'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';
import {
  ArrowLeft,
  FileSpreadsheet,
  Printer,
  Download,
  Upload,
  Users,
  Home,
  RefreshCcw,
  FileText,
  PieChart,
  HeartPulse,
  Sprout,
  Loader2,
  X,
  CheckCircle2,
} from 'lucide-react';
import {
  getLaporanOverview,
  buildLaporanDataset,
  type LaporanModuleKey,
  type LaporanSheetResult,
} from '@/app/actions/laporan';
import { importPendudukFromExcel } from '@/app/actions/import';

const REPORT_CARDS: {
  key: LaporanModuleKey;
  title: string;
  desc: string;
  icon: React.ReactNode;
  tone: 'forest' | 'leaf' | 'harvest' | 'clay';
}[] = [
  {
    key: 'penduduk',
    title: 'Buku Induk Penduduk',
    desc: 'Daftar warga aktif lengkap dengan NIK, KK, Dusun/RT/RW, pekerjaan & status rekam KTP.',
    icon: <Users size={20} />,
    tone: 'forest',
  },
  {
    key: 'keluarga',
    title: 'Rekap Kartu Keluarga (KK)',
    desc: 'Daftar kepala keluarga, alamat wilayah dusun/RT/RW, dan jumlah anggota tiap KK.',
    icon: <Home size={20} />,
    tone: 'leaf',
  },
  {
    key: 'mutasi',
    title: 'Laporan Mutasi (LAMPID)',
    desc: 'Rekap bulanan peristiwa Lahir, Mati, Pindah, dan Datang siap setor ke Kecamatan.',
    icon: <RefreshCcw size={20} />,
    tone: 'clay',
  },
  {
    key: 'surat',
    title: 'Buku Agenda Persuratan',
    desc: 'Gabungan arsip Surat Keluar dan Surat Masuk beserta nomor surat & status disposisi.',
    icon: <FileText size={20} />,
    tone: 'harvest',
  },
  {
    key: 'apbdes',
    title: 'Realisasi APBDes',
    desc: 'Rincian anggaran vs realisasi per bidang, persentase serapan, dan sumber dana desa.',
    icon: <PieChart size={20} />,
    tone: 'forest',
  },
  {
    key: 'posyandu',
    title: 'Laporan e-KMS & Balita',
    desc: 'Data balita per Posyandu, hasil timbang terakhir, status gizi & pantauan stunting.',
    icon: <HeartPulse size={20} />,
    tone: 'clay',
  },
  {
    key: 'pkk',
    title: 'Laporan PKK & Dasawisma',
    desc: 'Rekap kelompok Dasawisma (sanitasi, kebun gizi) dan log kegiatan Pokja I–IV.',
    icon: <Sprout size={20} />,
    tone: 'leaf',
  },
];

const TONE_CLASSES = {
  forest: 'bg-[#E6F0EA] text-[#1B4332]',
  leaf: 'bg-[#E8F3EC] text-[#2D6A4F]',
  harvest: 'bg-[#FBF3E0] text-[#9A6714]',
  clay: 'bg-[#FAEDE7] text-[#B8502A]',
};

export default function LaporanPusatPage() {
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [overview, setOverview] = useState<Awaited<ReturnType<typeof getLaporanOverview>> | null>(
    null
  );
  const [pdfPreview, setPdfPreview] = useState<{
    profil: Awaited<ReturnType<typeof getLaporanOverview>>['profil'];
    dataset: LaporanSheetResult;
    generatedAt: string;
  } | null>(null);

  const loadOverview = async () => {
    setLoading(true);
    try {
      setOverview(await getLaporanOverview());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleExportExcel = async (modules: LaporanModuleKey[], filePrefix: string) => {
    setBusyKey(`excel-${filePrefix}`);
    try {
      const res = await buildLaporanDataset(modules, 'EXCEL');
      const wb = XLSX.utils.book_new();

      for (const ds of res.datasets) {
        const aoa = [ds.columns, ...ds.rows];
        const ws = XLSX.utils.aoa_to_sheet(aoa);
        ws['!cols'] = ds.columns.map((c) => ({ wch: Math.max(c.length + 4, 14) }));
        XLSX.utils.book_append_sheet(wb, ws, ds.sheetName.slice(0, 31));
      }

      const dateStr = new Date().toISOString().split('T')[0];
      XLSX.writeFile(wb, `${filePrefix}_Desa_Kediren_${dateStr}.xlsx`);
    } catch (err: any) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Ekspor Excel',
        text: err.message || 'Terjadi kesalahan saat menyusun file Excel.',
        confirmButtonColor: '#B8502A',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleOpenPdfPreview = async (mod: LaporanModuleKey) => {
    setBusyKey(`pdf-${mod}`);
    try {
      const res = await buildLaporanDataset([mod], 'PDF');
      if (res.datasets[0]) {
        setPdfPreview({
          profil: res.profil,
          dataset: res.datasets[0],
          generatedAt: res.generatedAt,
        });
      }
    } catch (err: any) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Memuat Pratinjau PDF',
        text: err.message || 'Terjadi kesalahan saat memuat laporan.',
        confirmButtonColor: '#B8502A',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleDownloadTemplatePenduduk = () => {
    const sample = [
      [
        'NIK',
        'NO KK',
        'NAMA LENGKAP',
        'TEMPAT LAHIR',
        'TANGGAL LAHIR (YYYY-MM-DD)',
        'JENIS KELAMIN (L/P)',
        'HUBUNGAN KELUARGA',
        'AGAMA',
        'PEKERJAAN',
        'STATUS REKAM KTP',
        'NAMA IBU KANDUNG',
        'DUSUN',
        'RT',
        'RW',
        'ALAMAT',
        'PIN (Opsional)',
      ],
      [
        '3520040101900001',
        '3520040101150001',
        'BUDI SANTOSO',
        'MAGETAN',
        '1990-01-01',
        'L',
        'KEPALA KELUARGA',
        'ISLAM',
        'PETANI',
        'KTP SUDAH JADI',
        'SITI AMINAH',
        'KRAJAN',
        '001',
        '001',
        'RT 001 RW 001 DUSUN KRAJAN',
        '123456',
      ],
    ];
    const ws = XLSX.utils.aoa_to_sheet(sample);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template_Penduduk');
    XLSX.writeFile(wb, 'Template_Import_Penduduk_Desa_Kediren.xlsx');
  };

  const handleImportPendudukFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await importPendudukFromExcel(formData);
      if (res.success) {
        await loadOverview();
        Swal.fire({
          icon: 'success',
          title: 'Impor Penduduk Selesai!',
          text: `${res.imported} data warga berhasil masuk ke Neon (${res.failed} baris dilewati).`,
          confirmButtonColor: '#1B4332',
        });
      } else {
        throw new Error(res.message || res.error || 'Gagal mengimpor file Excel.');
      }
    } catch (err: any) {
      Swal.fire({
        icon: 'error',
        title: 'Impor Gagal',
        text: err.message || 'Pastikan format kolom sesuai template.',
        confirmButtonColor: '#B8502A',
      });
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex items-center justify-center text-[#6B6156] gap-2 text-sm font-semibold">
        <Loader2 className="animate-spin text-[#1B4332]" size={20} /> Menyiapkan Pusat Laporan Desa...
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 print:hidden">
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
                <FileSpreadsheet size={20} />
              </span>
              Pusat Laporan PDF &amp; Excel
            </h1>
            <p className="text-[#6B6156] text-xs sm:text-sm mt-1">
              Ekspor laporan resmi ber-Kop Surat (PDF), unduh spreadsheet Excel (.xlsx), dan impor data massal.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            handleExportExcel(
              ['penduduk', 'keluarga', 'mutasi', 'surat', 'apbdes', 'posyandu', 'pkk'],
              'Laporan_Lengkap'
            )
          }
          disabled={busyKey !== null}
          className="px-5 py-3 bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
        >
          {busyKey === 'excel-Laporan_Lengkap' ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Download size={15} />
          )}
          Unduh Semua Laporan (1 File Excel Multi-Sheet)
        </button>
      </div>

      {/* Impor Excel Massal Banner */}
      <section className="bg-[#FFFDF8] p-5 sm:p-6 rounded-3xl border border-[#E3DAC8] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#FBF3E0] text-[#9A6714] border border-[#C68B2C]/30 flex items-center justify-center shrink-0">
            <Upload size={20} />
          </div>
          <div>
            <h2 className="font-serif text-base font-bold text-[#26201B]">
              Impor Massal Data Penduduk (.xlsx)
            </h2>
            <p className="text-xs text-[#6B6156] mt-0.5 max-w-xl">
              Unggah file Excel kependudukan untuk menambah atau memperbarui KK dan warga secara otomatis ke Neon PostgreSQL (termasuk enkripsi PIN warga).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleDownloadTemplatePenduduk}
            className="px-4 py-2.5 rounded-xl bg-[#F6F2EA] hover:bg-[#ECE5D8] border border-[#E3DAC8] text-[#26201B] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download size={14} /> Template Excel
          </button>

          <label className="px-4 py-2.5 rounded-xl bg-[#C68B2C] hover:bg-[#B27B22] text-[#FFFDF8] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer">
            {importing ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            {importing ? 'Mengimpor...' : 'Upload Excel Warga'}
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleImportPendudukFile}
              disabled={importing}
              className="hidden"
            />
          </label>
        </div>
      </section>

      {/* Report Cards Grid */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 print:hidden">
        {REPORT_CARDS.map((card) => {
          const count = overview?.counts[card.key] ?? 0;
          const isExcelBusy = busyKey === `excel-${card.key}`;
          const isPdfBusy = busyKey === `pdf-${card.key}`;

          return (
            <div
              key={card.key}
              className="bg-[#FFFDF8] p-5 rounded-3xl border border-[#E3DAC8] shadow-sm flex flex-col justify-between gap-4 hover:border-[#2D6A4F]/50 transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center ${TONE_CLASSES[card.tone]}`}
                  >
                    {card.icon}
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#F6F2EA] border border-[#E3DAC8] text-[11px] font-bold text-[#26201B]">
                    {count.toLocaleString('id-ID')} data
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-[#26201B] text-base">{card.title}</h3>
                  <p className="text-xs text-[#6B6156] mt-1 leading-relaxed">{card.desc}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#F0E9DC]">
                <button
                  type="button"
                  onClick={() => handleExportExcel([card.key], card.key)}
                  disabled={busyKey !== null}
                  className="py-2.5 px-3 rounded-xl bg-[#E6F0EA] hover:bg-[#1B4332] text-[#1B4332] hover:text-[#FFFDF8] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isExcelBusy ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <FileSpreadsheet size={14} />
                  )}
                  Excel
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenPdfPreview(card.key)}
                  disabled={busyKey !== null}
                  className="py-2.5 px-3 rounded-xl bg-[#FBF3E0] hover:bg-[#C68B2C] text-[#9A6714] hover:text-[#FFFDF8] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isPdfBusy ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Printer size={14} />
                  )}
                  PDF / Cetak
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Official PDF Print Preview Modal */}
      {pdfPreview && (
        <div className="fixed inset-0 z-50 bg-[#122E22]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 print:static print:bg-white print:p-0">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden print:max-h-none print:shadow-none print:rounded-none">
            {/* Modal Toolbar */}
            <div className="px-6 py-4 bg-[#1B4332] text-[#FFFDF8] flex items-center justify-between gap-3 print:hidden">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 size={18} className="text-[#E8B85C]" />
                <span className="font-bold text-sm">
                  Pratinjau Laporan PDF — {pdfPreview.dataset.title}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-[#C68B2C] hover:bg-[#B27B22] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer size={14} /> Cetak / Simpan PDF
                </button>
                <button
                  type="button"
                  onClick={() => setPdfPreview(null)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Printable Report Body */}
            <div className="p-6 sm:p-10 overflow-y-auto space-y-6 text-slate-900 bg-white">
              {/* Kop Surat */}
              <div className="text-center border-b-4 border-double border-slate-800 pb-4 space-y-1">
                <p className="text-xs font-bold uppercase tracking-widest">
                  PEMERINTAH KABUPATEN {pdfPreview.profil.kabupaten.toUpperCase()}
                </p>
                <p className="text-sm font-extrabold uppercase tracking-wider">
                  KECAMATAN {pdfPreview.profil.kecamatan.toUpperCase()} · {pdfPreview.profil.namaDesa.toUpperCase()}
                </p>
                <p className="text-[11px] text-slate-600">{pdfPreview.profil.alamat}</p>
              </div>

              <div className="text-center space-y-1">
                <h2 className="text-base font-extrabold uppercase underline">
                  {pdfPreview.dataset.title}
                </h2>
                <p className="text-xs text-slate-500">
                  Dicetak pada{' '}
                  {new Intl.DateTimeFormat('id-ID', {
                    dateStyle: 'full',
                    timeStyle: 'short',
                  }).format(new Date(pdfPreview.generatedAt))}
                </p>
              </div>

              {/* Summary Strip */}
              <div className="flex flex-wrap gap-3 justify-center">
                {pdfPreview.dataset.summary.map((s) => (
                  <div
                    key={s.label}
                    className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-center"
                  >
                    <p className="text-[10px] uppercase font-bold text-slate-500">{s.label}</p>
                    <p className="text-sm font-extrabold text-slate-900">{s.value}</p>
                  </div>
                ))}
              </div>

              {/* Data Table for Official Print */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100">
                      {pdfPreview.dataset.columns.map((col) => (
                        <th key={col} className="border border-slate-300 px-2.5 py-2 font-bold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pdfPreview.dataset.rows.length > 0 ? (
                      pdfPreview.dataset.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="border border-slate-300 px-2.5 py-1.5">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={pdfPreview.dataset.columns.length}
                          className="border border-slate-300 px-4 py-6 text-center text-slate-500"
                        >
                          Belum ada data pada modul ini.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Signature Block */}
              <div className="flex justify-end pt-6">
                <div className="text-center text-xs space-y-16 min-w-[200px]">
                  <div>
                    <p>
                      {pdfPreview.profil.namaDesa},{' '}
                      {new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(new Date())}
                    </p>
                    <p className="font-bold mt-1">Kepala {pdfPreview.profil.namaDesa}</p>
                  </div>
                  <div>
                    <p className="font-extrabold underline">{pdfPreview.profil.namaKepalaDesa}</p>
                    {pdfPreview.profil.nipKepalaDesa && pdfPreview.profil.nipKepalaDesa !== '-' && (
                      <p className="text-[11px] text-slate-600">
                        NIP. {pdfPreview.profil.nipKepalaDesa}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
