'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import {
  Wallet,
  Plus,
  Search,
  LayoutGrid,
  Table2,
  Edit2,
  Trash2,
  FileSpreadsheet,
  Printer,
  ArrowDownRight,
  ArrowUpRight,
  X,
  Check,
  Loader2,
  Landmark,
  BookOpen,
} from 'lucide-react';
import {
  getKeuanganKasList,
  saveKeuanganKas,
  deleteKeuanganKas,
  type UnitKasKey,
} from '@/app/actions/keuangan';

const UNIT_TABS: { key: 'ALL' | UnitKasKey; label: string; short: string }[] = [
  { key: 'ALL', label: 'Semua Unit', short: 'Semua' },
  { key: 'DESA', label: 'Kas Desa (BKU)', short: 'Kas Desa' },
  { key: 'RT', label: 'Kas RT / Dusun', short: 'Kas RT' },
  { key: 'PKK', label: 'Kas TP PKK', short: 'PKK' },
  { key: 'POSYANDU', label: 'Kas Posyandu', short: 'Posyandu' },
  { key: 'KARANG_TARUNA', label: 'Karang Taruna', short: 'K. Taruna' },
  { key: 'BUMDES', label: 'Kas BUMDes', short: 'BUMDes' },
];

const PERMENDAGRI_KODE_PRESETS = [
  { kode: '4.1.1', label: '4.1.1 — Pendapatan Asli Desa (PADesa)' },
  { kode: '4.2.1', label: '4.2.1 — Dana Desa (DD)' },
  { kode: '4.2.3', label: '4.2.3 — Alokasi Dana Desa (ADD)' },
  { kode: '4.3.1', label: '4.3.1 — Hibah & Sumbangan Swadaya' },
  { kode: '5.1.1', label: '5.1.1 — Penyelenggaraan Pemerintahan Desa' },
  { kode: '5.2.1', label: '5.2.1 — Pelaksanaan Pembangunan Desa' },
  { kode: '5.3.1', label: '5.3.1 — Pembinaan Kemasyarakatan (RT/PKK/Pemuda)' },
  { kode: '5.4.1', label: '5.4.1 — Pemberdayaan Masyarakat (Posyandu/BUMDes)' },
  { kode: '5.5.1', label: '5.5.1 — Penanggulangan Bencana & Mendesak' },
  { kode: 'KAS-RT', label: 'KAS-RT — Iuran / Jimpitan & Operasional RT' },
  { kode: 'KAS-PKK', label: 'KAS-PKK — Kegiatan Pokja I–IV TP PKK' },
  { kode: 'KAS-POSYANDU', label: 'KAS-POSYANDU — PMT & Operasional Posyandu' },
  { kode: 'KAS-BUMDES', label: 'KAS-BUMDES — Pendapatan & Operasional BUMDes' },
];

const formatRupiah = (n: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n);

interface KasRow {
  id: number;
  unitKas: UnitKasKey;
  wilayahLabel: string | null;
  kodeRekening: string | null;
  tahunAnggaran: number;
  tanggal: string;
  jenis: 'MASUK' | 'KELUAR';
  kategori: string;
  uraian: string;
  nominal: number;
  sumberDana: string | null;
  buktiRef: string | null;
  petugas: string | null;
}

export default function KeuanganKasPage() {
  const currentYear = new Date().getFullYear();
  const [unitFilter, setUnitFilter] = useState<'ALL' | UnitKasKey>('ALL');
  const [jenisFilter, setJenisFilter] = useState<'ALL' | 'MASUK' | 'KELUAR'>('ALL');
  const [tahunFilter, setTahunFilter] = useState<number>(currentYear);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');

  const [items, setItems] = useState<KasRow[]>([]);
  const [summary, setSummary] = useState<{
    totalMasuk: number;
    totalKeluar: number;
    saldoAkhir: number;
    perUnit: Record<string, { masuk: number; keluar: number; saldo: number; count: number }>;
  }>({ totalMasuk: 0, totalKeluar: 0, saldoAkhir: 0, perUnit: {} });
  const [loading, setLoading] = useState(true);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<KasRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [formUnit, setFormUnit] = useState<UnitKasKey>('DESA');
  const [formWilayah, setFormWilayah] = useState('');
  const [formKodeRek, setFormKodeRek] = useState('5.1.1');
  const [formTanggal, setFormTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [formJenis, setFormJenis] = useState<'MASUK' | 'KELUAR'>('MASUK');
  const [formKategori, setFormKategori] = useState('Dana Desa / Operasional');
  const [formUraian, setFormUraian] = useState('');
  const [formNominal, setFormNominal] = useState('');
  const [formSumber, setFormSumber] = useState('');
  const [formBukti, setFormBukti] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getKeuanganKasList({
        unitKas: unitFilter,
        tahunAnggaran: tahunFilter,
        jenis: jenisFilter,
        search,
      });
      setItems(res.items as KasRow[]);
      setSummary(res.summary);
    } catch (e: any) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [unitFilter, tahunFilter, jenisFilter, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Running balance for BKU Table (oldest to newest then reversed for display)
  const bkuRows = useMemo(() => {
    const asc = [...items].sort(
      (a, b) => new Date(a.tanggal).getTime() - new Date(b.tanggal).getTime() || a.id - b.id
    );
    let running = 0;
    const withSaldo = asc.map((row) => {
      running += row.jenis === 'MASUK' ? row.nominal : -row.nominal;
      return { ...row, saldoBerjalan: running };
    });
    return withSaldo.reverse();
  }, [items]);

  const openModal = (row?: KasRow) => {
    if (row) {
      setEditing(row);
      setFormUnit(row.unitKas);
      setFormWilayah(row.wilayahLabel || '');
      setFormKodeRek(row.kodeRekening || '');
      setFormTanggal(row.tanggal.slice(0, 10));
      setFormJenis(row.jenis);
      setFormKategori(row.kategori);
      setFormUraian(row.uraian);
      setFormNominal(String(row.nominal));
      setFormSumber(row.sumberDana || '');
      setFormBukti(row.buktiRef || '');
    } else {
      setEditing(null);
      setFormUnit(unitFilter === 'ALL' ? 'DESA' : unitFilter);
      setFormWilayah('');
      setFormKodeRek(unitFilter === 'RT' ? 'KAS-RT' : unitFilter === 'PKK' ? 'KAS-PKK' : '4.2.1');
      setFormTanggal(new Date().toISOString().slice(0, 10));
      setFormJenis('MASUK');
      setFormKategori('');
      setFormUraian('');
      setFormNominal('');
      setFormSumber('');
      setFormBukti('');
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveKeuanganKas({
        id: editing?.id ?? null,
        unitKas: formUnit,
        wilayahLabel: formWilayah,
        kodeRekening: formKodeRek,
        tahunAnggaran: new Date(formTanggal).getFullYear(),
        tanggal: formTanggal,
        jenis: formJenis,
        kategori: formKategori || 'Operasional',
        uraian: formUraian,
        nominal: Number(formNominal),
        sumberDana: formSumber,
        buktiRef: formBukti,
      });

      if (!res.success) {
        Swal.fire('Gagal', res.error || 'Tidak dapat menyimpan transaksi.', 'error');
        return;
      }

      setModalOpen(false);
      await Swal.fire({
        icon: 'success',
        title: editing ? 'Transaksi Diperbarui' : 'Transaksi Kas Tersimpan',
        timer: 1300,
        showConfirmButton: false,
      });
      loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    const ok = await Swal.fire({
      title: 'Hapus Transaksi Kas?',
      text: 'Data transaksi ini akan dihapus dari Buku Kas Umum.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#B8502A',
      cancelButtonColor: '#6B6156',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
    });
    if (!ok.isConfirmed) return;
    await deleteKeuanganKas(id);
    loadData();
  };

  const handleExportExcel = async () => {
    const XLSX = await import('xlsx');
    const rows = [...bkuRows].reverse().map((r, idx) => ({
      No: idx + 1,
      Tanggal: new Date(r.tanggal).toLocaleDateString('id-ID'),
      Unit: r.unitKas,
      Wilayah: r.wilayahLabel || 'Desa Kediren',
      'Kode Rekening': r.kodeRekening || '-',
      Kategori: r.kategori,
      Uraian: r.uraian,
      'No. Bukti': r.buktiRef || '-',
      'Pemasukan (Rp)': r.jenis === 'MASUK' ? r.nominal : 0,
      'Pengeluaran (Rp)': r.jenis === 'KELUAR' ? r.nominal : 0,
      'Saldo Berjalan (Rp)': r.saldoBerjalan,
      Petugas: r.petugas || '-',
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `BKU_${unitFilter}_${tahunFilter}`);
    XLSX.writeFile(wb, `Buku_Kas_${unitFilter}_Desa_Kediren_${tahunFilter}.xlsx`);
  };

  const handlePrintPdf = () => {
    const unitTitle = UNIT_TABS.find((t) => t.key === unitFilter)?.label || 'Semua Unit';
    const sortedAsc = [...bkuRows].reverse();
    const trHtml = sortedAsc
      .map(
        (r, i) => `
      <tr>
        <td style="text-align:center">${i + 1}</td>
        <td>${new Date(r.tanggal).toLocaleDateString('id-ID')}</td>
        <td>${r.kodeRekening || '-'}</td>
        <td><strong>${r.uraian}</strong><br/><span style="font-size:10px;color:#555">${r.unitKas}${r.wilayahLabel ? ' · ' + r.wilayahLabel : ''} · ${r.kategori}</span></td>
        <td>${r.buktiRef || '-'}</td>
        <td style="text-align:right">${r.jenis === 'MASUK' ? r.nominal.toLocaleString('id-ID') : '-'}</td>
        <td style="text-align:right">${r.jenis === 'KELUAR' ? r.nominal.toLocaleString('id-ID') : '-'}</td>
        <td style="text-align:right;font-weight:bold">${r.saldoBerjalan.toLocaleString('id-ID')}</td>
      </tr>`
      )
      .join('');

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Buku Kas Umum — ${unitTitle} (${tahunFilter})</title>
  <style>
    body { font-family: Georgia, serif; color: #111; padding: 28px; font-size: 12px; }
    .kop { text-align: center; border-bottom: 3px double #111; padding-bottom: 10px; margin-bottom: 18px; }
    .kop h2 { margin: 0; font-size: 16px; letter-spacing: 1px; }
    .kop h3 { margin: 2px 0; font-size: 14px; }
    .kop p { margin: 2px 0 0; font-size: 11px; }
    .meta { text-align: center; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    th, td { border: 1px solid #333; padding: 6px 8px; vertical-align: top; }
    th { background: #E6F0EA; font-size: 11px; text-transform: uppercase; }
    .summary { margin-top: 14px; display: flex; justify-content: flex-end; }
    .summary table { width: 320px; }
    .ttd { margin-top: 40px; display: flex; justify-content: space-between; text-align: center; }
    .ttd div { width: 42%; }
    @media print { @page { size: A4 landscape; margin: 12mm; } }
  </style>
</head>
<body>
  <div class="kop">
    <h2>PEMERINTAH KABUPATEN MAGETAN — KECAMATAN LEMBEYAN</h2>
    <h3>PEMERINTAH DESA KEDIREN</h3>
    <p>BUKU KAS UMUM (STANDAR PERMENDAGRI NO. 20 TAHUN 2018)</p>
  </div>
  <div class="meta">
    <strong>UNIT KAS: ${unitTitle.toUpperCase()} &nbsp;|&nbsp; TAHUN ANGGARAN: ${tahunFilter}</strong>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width:32px">No</th>
        <th style="width:85px">Tanggal</th>
        <th style="width:75px">Kode Rek</th>
        <th>Uraian Transaksi</th>
        <th style="width:80px">No. Bukti</th>
        <th style="width:105px">Pemasukan (Rp)</th>
        <th style="width:105px">Pengeluaran (Rp)</th>
        <th style="width:110px">Saldo (Rp)</th>
      </tr>
    </thead>
    <tbody>
      ${trHtml || '<tr><td colspan="8" style="text-align:center;padding:18px">Belum ada transaksi tercatat.</td></tr>'}
    </tbody>
  </table>
  <div class="summary">
    <table>
      <tr><td><strong>Total Pemasukan</strong></td><td style="text-align:right">Rp ${summary.totalMasuk.toLocaleString('id-ID')}</td></tr>
      <tr><td><strong>Total Pengeluaran</strong></td><td style="text-align:right">Rp ${summary.totalKeluar.toLocaleString('id-ID')}</td></tr>
      <tr><td><strong>Saldo Kas Akhir</strong></td><td style="text-align:right"><strong>Rp ${summary.saldoAkhir.toLocaleString('id-ID')}</strong></td></tr>
    </table>
  </div>
  <div class="ttd">
    <div>
      <p>Mengetahui,<br/>Kepala Desa Kediren</p>
      <br/><br/><br/>
      <p><strong>( ________________________ )</strong></p>
    </div>
    <div>
      <p>Kediren, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<br/>Kaur Keuangan / Bendahara</p>
      <br/><br/><br/>
      <p><strong>( ________________________ )</strong></p>
    </div>
  </div>
  <script>window.onload = () => window.print();</script>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=1024,height=720');
    if (win) {
      win.document.write(html);
      win.document.close();
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <section className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] p-6 sm:p-7 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#1B4332] text-[#E8B85C] flex items-center justify-center shrink-0 shadow-sm">
            <Landmark size={24} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#26201B]">
                Keuangan Kas Desa, RT, PKK &amp; BUMDes
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#FBF3E0] text-[#9A6714] border border-[#C68B2C]/30">
                Permendagri 20/2018
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#6B6156] mt-1">
              Buku Kas Umum (BKU) &amp; pembukuan terpadu unit kelembagaan Desa Kediren dengan kode
              rekening standar nasional.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#E6F0EA] hover:bg-[#1B4332] text-[#1B4332] hover:text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <FileSpreadsheet size={15} /> Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#FBF3E0] hover:bg-[#C68B2C] text-[#9A6714] hover:text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <Printer size={15} /> Cetak BKU PDF
          </button>
          <button
            type="button"
            onClick={() => openModal()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <Plus size={16} /> Catat Transaksi
          </button>
        </div>
      </section>

      {/* Unit Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {UNIT_TABS.map((t) => {
          const active = unitFilter === t.key;
          const unitStat = t.key !== 'ALL' ? summary.perUnit[t.key] : null;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setUnitFilter(t.key)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold border transition-all flex items-center gap-2 cursor-pointer ${
                active
                  ? 'bg-[#1B4332] text-[#FFFDF8] border-[#1B4332] shadow-sm'
                  : 'bg-[#FFFDF8] text-[#26201B] border-[#E3DAC8] hover:border-[#2D6A4F]'
              }`}
            >
              <span>{t.label}</span>
              {unitStat && (
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                    active ? 'bg-white/15 text-[#E8B85C]' : 'bg-[#F6F2EA] text-[#6B6156]'
                  }`}
                >
                  {unitStat.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Summary KPI Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#FFFDF8] p-5 rounded-3xl border border-[#E3DAC8] shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B6156]">
              Total Pemasukan
            </p>
            <p className="text-xl sm:text-2xl font-extrabold text-[#1B4332] mt-1">
              {formatRupiah(summary.totalMasuk)}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#E6F0EA] text-[#1B4332] flex items-center justify-center">
            <ArrowDownRight size={22} />
          </div>
        </div>

        <div className="bg-[#FFFDF8] p-5 rounded-3xl border border-[#E3DAC8] shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B6156]">
              Total Pengeluaran
            </p>
            <p className="text-xl sm:text-2xl font-extrabold text-[#B8502A] mt-1">
              {formatRupiah(summary.totalKeluar)}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#FAEDE7] text-[#B8502A] flex items-center justify-center">
            <ArrowUpRight size={22} />
          </div>
        </div>

        <div className="bg-[#1B4332] p-5 rounded-3xl border border-[#275A44] text-[#FFFDF8] shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#E8B85C]">
              Saldo Kas Akhir
            </p>
            <p className="text-xl sm:text-2xl font-extrabold mt-1">
              {formatRupiah(summary.saldoAkhir)}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-white/10 text-[#E8B85C] flex items-center justify-center">
            <Wallet size={22} />
          </div>
        </div>
      </section>

      {/* Toolbar Search, Year, Jenis & View Mode */}
      <section className="bg-[#FFFDF8] p-4 rounded-3xl border border-[#E3DAC8] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B7F72]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari uraian, kode rekening, no bukti..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold text-[#26201B]"
            />
          </div>

          <select
            value={tahunFilter}
            onChange={(e) => setTahunFilter(Number(e.target.value))}
            className="px-3 py-2 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-bold text-[#26201B]"
          >
            {[currentYear - 1, currentYear, currentYear + 1].map((y) => (
              <option key={y} value={y}>
                TA {y}
              </option>
            ))}
          </select>

          <select
            value={jenisFilter}
            onChange={(e) => setJenisFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-bold text-[#26201B]"
          >
            <option value="ALL">Semua Arus Kas</option>
            <option value="MASUK">Pemasukan (+)</option>
            <option value="KELUAR">Pengeluaran (-)</option>
          </select>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] self-end md:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('card')}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              viewMode === 'card' ? 'bg-[#1B4332] text-[#FFFDF8]' : 'text-[#6B6156]'
            }`}
          >
            <LayoutGrid size={14} /> Kartu
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              viewMode === 'table' ? 'bg-[#1B4332] text-[#FFFDF8]' : 'text-[#6B6156]'
            }`}
          >
            <Table2 size={14} /> Tabel BKU
          </button>
        </div>
      </section>

      {/* Content */}
      {loading ? (
        <div className="bg-[#FFFDF8] p-16 rounded-3xl border border-[#E3DAC8] flex flex-col items-center justify-center gap-3 text-[#6B6156]">
          <Loader2 size={28} className="animate-spin text-[#1B4332]" />
          <p className="text-xs font-bold">Memuat pembukuan kas dari Neon...</p>
        </div>
      ) : bkuRows.length === 0 ? (
        <div className="bg-[#FFFDF8] p-14 rounded-3xl border border-[#E3DAC8] text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F6F2EA] text-[#8B7F72] flex items-center justify-center">
            <BookOpen size={26} />
          </div>
          <h3 className="font-serif text-lg font-bold text-[#26201B]">
            Belum Ada Transaksi Kas Tercatat
          </h3>
          <p className="text-xs text-[#6B6156] max-w-md mx-auto">
            Mulai catat pemasukan dan pengeluaran Kas Desa, RT, PKK, Posyandu, Karang Taruna, atau
            BUMDes menggunakan standar Permendagri 20/2018.
          </p>
          <button
            type="button"
            onClick={() => openModal()}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-bold cursor-pointer"
          >
            <Plus size={15} /> Catat Transaksi Pertama
          </button>
        </div>
      ) : viewMode === 'card' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {bkuRows.map((row) => (
            <div
              key={row.id}
              className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] hover:border-[#2D6A4F] shadow-sm transition-all flex flex-col justify-between overflow-hidden"
            >
              <div className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#1B4332] text-[#FBF3E0] text-[10px] font-bold">
                      {row.unitKas}
                    </span>
                    {row.kodeRekening && (
                      <span className="px-2 py-0.5 rounded-lg bg-[#FBF3E0] text-[#9A6714] font-mono text-[10px] font-bold">
                        {row.kodeRekening}
                      </span>
                    )}
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      row.jenis === 'MASUK'
                        ? 'bg-[#E6F0EA] text-[#1B4332]'
                        : 'bg-[#FAEDE7] text-[#B8502A]'
                    }`}
                  >
                    {row.jenis === 'MASUK' ? 'MASUK' : 'KELUAR'}
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-sm text-[#26201B] leading-snug">{row.uraian}</h3>
                  <p className="text-[11px] text-[#6B6156] mt-1">
                    {row.kategori}
                    {row.wilayahLabel ? ` · ${row.wilayahLabel}` : ''}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-[#F6F2EA] border border-[#ECE5D8] flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-[#8B7F72]">Nominal</p>
                    <p
                      className={`text-base font-extrabold ${
                        row.jenis === 'MASUK' ? 'text-[#1B4332]' : 'text-[#B8502A]'
                      }`}
                    >
                      {row.jenis === 'MASUK' ? '+' : '-'} {formatRupiah(row.nominal)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold uppercase text-[#8B7F72]">Saldo BKU</p>
                    <p className="text-xs font-bold text-[#26201B]">
                      {formatRupiah(row.saldoBerjalan)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#8B7F72]">
                  <span>
                    {new Date(row.tanggal).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                  <span>{row.buktiRef ? `Bukti: ${row.buktiRef}` : row.petugas || 'Bendahara'}</span>
                </div>
              </div>

              <div className="px-4 py-3 bg-[#FAF6EE] border-t border-[#ECE5D8] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => openModal(row)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFDF8] hover:bg-[#E6F0EA] text-[#1B4332] border border-[#E3DAC8] text-xs font-bold cursor-pointer"
                >
                  <Edit2 size={13} /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(row.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FAEDE7] hover:bg-[#B8502A] text-[#B8502A] hover:text-white text-xs font-bold cursor-pointer"
                >
                  <Trash2 size={13} /> Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead className="bg-[#F6F2EA] border-b border-[#E3DAC8] text-[#6B6156]">
                <tr>
                  <th className="px-4 py-3.5 font-bold uppercase">Tanggal</th>
                  <th className="px-4 py-3.5 font-bold uppercase">Unit &amp; Kode Rek</th>
                  <th className="px-4 py-3.5 font-bold uppercase">Uraian &amp; Bukti</th>
                  <th className="px-4 py-3.5 font-bold uppercase text-right">Pemasukan</th>
                  <th className="px-4 py-3.5 font-bold uppercase text-right">Pengeluaran</th>
                  <th className="px-4 py-3.5 font-bold uppercase text-right">Saldo BKU</th>
                  <th className="px-4 py-3.5 font-bold uppercase text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E9DC]">
                {bkuRows.map((row) => (
                  <tr key={row.id} className="hover:bg-[#FAF6EE]">
                    <td className="px-4 py-3 font-semibold text-[#6B6156]">
                      {new Date(row.tanggal).toLocaleDateString('id-ID')}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded bg-[#E6F0EA] text-[#1B4332] font-bold mr-1.5">
                        {row.unitKas}
                      </span>
                      <span className="font-mono text-[#9A6714]">{row.kodeRekening || '-'}</span>
                    </td>
                    <td className="px-4 py-3 max-w-xs truncate">
                      <p className="font-bold text-[#26201B] truncate">{row.uraian}</p>
                      <p className="text-[10px] text-[#8B7F72]">
                        {row.kategori} {row.buktiRef ? `· ${row.buktiRef}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-[#1B4332]">
                      {row.jenis === 'MASUK' ? formatRupiah(row.nominal) : '-'}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-[#B8502A]">
                      {row.jenis === 'KELUAR' ? formatRupiah(row.nominal) : '-'}
                    </td>
                    <td className="px-4 py-3 text-right font-extrabold text-[#26201B]">
                      {formatRupiah(row.saldoBerjalan)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          type="button"
                          onClick={() => openModal(row)}
                          className="p-1.5 rounded-lg text-[#1B4332] hover:bg-[#E6F0EA] cursor-pointer"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(row.id)}
                          className="p-1.5 rounded-lg text-[#B8502A] hover:bg-[#FAEDE7] cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Transaksi */}
      {modalOpen && (
        <div className="fixed inset-0 bg-[#122E22]/55 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-[#1B4332] text-[#FFFDF8] flex items-center justify-between shrink-0">
              <h3 className="font-serif text-base font-bold">
                {editing ? 'Edit Transaksi Kas' : 'Catat Transaksi Kas Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#D8E8DF] hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormJenis('MASUK')}
                  className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    formJenis === 'MASUK'
                      ? 'bg-[#1B4332] text-white border-[#1B4332]'
                      : 'bg-[#F6F2EA] text-[#6B6156] border-[#E3DAC8]'
                  }`}
                >
                  Pemasukan (+)
                </button>
                <button
                  type="button"
                  onClick={() => setFormJenis('KELUAR')}
                  className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    formJenis === 'KELUAR'
                      ? 'bg-[#B8502A] text-white border-[#B8502A]'
                      : 'bg-[#F6F2EA] text-[#6B6156] border-[#E3DAC8]'
                  }`}
                >
                  Pengeluaran (-)
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#6B6156] mb-1">Unit Kas</label>
                  <select
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value as UnitKasKey)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-bold"
                  >
                    {UNIT_TABS.filter((u) => u.key !== 'ALL').map((u) => (
                      <option key={u.key} value={u.key}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#6B6156] mb-1">Tanggal</label>
                  <input
                    type="date"
                    value={formTanggal}
                    onChange={(e) => setFormTanggal(e.target.value)}
                    required
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B6156] mb-1">
                  Kode Rekening (Standar Permendagri 20/2018)
                </label>
                <select
                  value={formKodeRek}
                  onChange={(e) => setFormKodeRek(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold"
                >
                  <option value="">-- Pilih Kode Rekening Standar --</option>
                  {PERMENDAGRI_KODE_PRESETS.map((p) => (
                    <option key={p.kode} value={p.kode}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#6B6156] mb-1">
                    Wilayah / RT / Pokja (opsional)
                  </label>
                  <input
                    type="text"
                    value={formWilayah}
                    onChange={(e) => setFormWilayah(e.target.value)}
                    placeholder="Contoh: RT 02 / RW 01 atau Pokja II"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#6B6156] mb-1">Kategori</label>
                  <input
                    type="text"
                    value={formKategori}
                    onChange={(e) => setFormKategori(e.target.value)}
                    required
                    placeholder="Contoh: Pembangunan / Iuran / PMT"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B6156] mb-1">
                  Uraian Transaksi
                </label>
                <input
                  type="text"
                  value={formUraian}
                  onChange={(e) => setFormUraian(e.target.value)}
                  required
                  placeholder="Contoh: Pencairan Dana Desa Tahap I / Pembelian PMT Posyandu"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#6B6156] mb-1">
                    Nominal (Rp)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formNominal}
                    onChange={(e) => setFormNominal(e.target.value)}
                    required
                    placeholder="500000"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#6B6156] mb-1">
                    No. Bukti / Kwitansi
                  </label>
                  <input
                    type="text"
                    value={formBukti}
                    onChange={(e) => setFormBukti(e.target.value)}
                    placeholder="Contoh: KWT-012/2026"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B6156] mb-1">
                  Sumber Dana (DD / ADD / PADesa / Swadaya)
                </label>
                <input
                  type="text"
                  value={formSumber}
                  onChange={(e) => setFormSumber(e.target.value)}
                  placeholder="Contoh: Dana Desa / Swadaya Warga"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8] text-xs font-semibold"
                />
              </div>

              <div className="pt-3 border-t border-[#ECE5D8] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-[#6B6156] hover:bg-[#F6F2EA] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  <Check size={14} /> {saving ? 'Menyimpan...' : 'Simpan Transaksi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
