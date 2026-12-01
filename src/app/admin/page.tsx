import React from 'react';
import prisma from '@/lib/prisma';
import {
  Users,
  Home,
  FileText,
  PieChart,
  TrendingUp,
  ArrowUpRight,
  HeartPulse,
  Map,
  UserPlus,
  FilePlus2,
  RefreshCcw,
  FileSpreadsheet,
  Sprout,
  Clock,
  CheckCircle2,
  AlertCircle,
  Settings,
  Database,
  Landmark,
} from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

function formatRupiah(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `Rp ${(amount / 1_000_000_000).toFixed(2)} M`;
  }
  if (amount >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(1)} Jt`;
  }
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

function getRelativeTime(date: Date): string {
  const diffMs = Date.now() - new Date(date).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Baru saja';
  if (diffMins < 60) return `${diffMins} menit lalu`;
  if (diffHours < 24) return `${diffHours} jam lalu`;
  return `${diffDays} hari lalu`;
}

export default async function AdminDashboard() {
  const [
    profilDesa,
    totalPenduduk,
    totalLaki,
    totalPerempuan,
    totalKeluarga,
    totalDusun,
    totalSurat,
    pendingPermohonanCount,
    pendingPermohonanList,
    apbdesAgg,
    totalProgramKerja,
    totalBalita,
    totalDasawisma,
    recentSurat,
    sheetsConfig,
  ] = await Promise.all([
    prisma.profilDesa.findFirst({ where: { id: 1 } }).catch(() => null),
    prisma.penduduk.count({ where: { isHidup: true } }),
    prisma.penduduk.count({ where: { isHidup: true, jenisKelamin: 'L' } }),
    prisma.penduduk.count({ where: { isHidup: true, jenisKelamin: 'P' } }),
    prisma.keluarga.count(),
    prisma.wilayahDusun.count(),
    prisma.riwayatSurat.count(),
    prisma.permohonanSurat.count({ where: { status: 'Pending' } }),
    prisma.permohonanSurat.findMany({
      where: { status: 'Pending' },
      take: 4,
      orderBy: { tanggalAjuan: 'desc' },
      include: { penduduk: true, masterSurat: true },
    }),
    prisma.apbdesItem.aggregate({
      _sum: { anggaran: true, realisasi: true },
    }),
    prisma.programKerja.count(),
    prisma.balitaKms.count(),
    prisma.dasawismaKelompok.count().catch(() => 0),
    prisma.riwayatSurat.findMany({
      take: 6,
      orderBy: { tanggalSurat: 'desc' },
      include: { penduduk: true, masterSurat: true },
    }),
    prisma.googleSheetsConfig.findUnique({ where: { id: 1 } }).catch(() => null),
  ]);

  const totalAnggaran = Number(apbdesAgg._sum.anggaran || 0);
  const totalRealisasi = Number(apbdesAgg._sum.realisasi || 0);
  const realisasiPercentage =
    totalAnggaran > 0 ? Math.min(100, Math.round((totalRealisasi / totalAnggaran) * 100)) : 0;

  const namaDesa = profilDesa?.namaDesa || 'Desa Kediren';
  const wilayahLabel = [
    profilDesa?.kecamatan ? `Kec. ${profilDesa.kecamatan}` : 'Kec. Lembeyan',
    profilDesa?.kabupaten ? `Kab. ${profilDesa.kabupaten}` : 'Kab. Magetan',
    profilDesa?.provinsi || 'Jawa Timur',
  ].join(' · ');

  const currentYear = new Date().getFullYear();

  return (
    <div className="space-y-6">
      {/* Editorial Village Masthead Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#1B4332] text-[#FFFDF8] border border-[#275A44] shadow-lg shadow-[#1B4332]/10">
        {/* Decorative Rice-Terrace Contour SVG */}
        <svg
          className="pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-[0.08]"
          viewBox="0 0 400 240"
          fill="none"
          preserveAspectRatio="none"
        >
          <path d="M0 220 C110 150, 220 200, 400 90" stroke="#FBF3E0" strokeWidth="2" />
          <path d="M0 175 C130 105, 240 165, 400 50" stroke="#E8B85C" strokeWidth="2" />
          <path d="M0 130 C140 65, 250 125, 400 15" stroke="#FBF3E0" strokeWidth="1.5" />
          <path d="M40 240 C160 190, 270 225, 400 140" stroke="#E8B85C" strokeWidth="1.5" />
        </svg>

        <div className="relative z-10 p-6 sm:p-8 grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-[#FBF3E0]">
              <span className="w-2 h-2 rounded-full bg-[#E8B85C] animate-pulse" />
              <span>Balai Digital · Neon PostgreSQL Aktif</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#FFFDF8] leading-snug">
              Tata Kelola {namaDesa}
            </h2>
            <p className="text-xs sm:text-sm text-[#D8E8DF]/85 max-w-xl leading-relaxed">
              {wilayahLabel}. Pantau kependudukan, pelayanan surat warga, transparansi anggaran APBDes, dan pemberdayaan Posyandu &amp; PKK dalam satu ruang kerja terpadu.
            </p>
          </div>

          {/* Quick Actions 2x2 */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-2.5">
            <QuickActionTile
              href="/admin/penduduk/tambah"
              icon={<UserPlus size={17} />}
              label="Tambah Warga"
              sub="Input NIK & KK"
            />
            <QuickActionTile
              href="/admin/surat/buat"
              icon={<FilePlus2 size={17} />}
              label="Terbitkan Surat"
              sub="Cetak & QR Code"
            />
            <QuickActionTile
              href="/admin/penduduk/mutasi"
              icon={<RefreshCcw size={17} />}
              label="Catat Mutasi"
              sub="LAMPID Warga"
            />
            <QuickActionTile
              href="/admin/settings/sheets"
              icon={<FileSpreadsheet size={17} />}
              label="Sync Sheets"
              sub={sheetsConfig?.spreadsheetUrl ? 'Terhubung' : 'Atur Otomatis'}
              accent
            />
          </div>
        </div>
      </section>

      {/* Primary KPI Metrics Strip (5 Rural-Toned Cards, Zero Purple) */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
        <MetricCard
          href="/admin/penduduk"
          label="Penduduk Aktif"
          value={totalPenduduk.toLocaleString('id-ID')}
          meta={`L: ${totalLaki} · P: ${totalPerempuan}`}
          icon={<Users size={20} />}
          tone="forest"
        />
        <MetricCard
          href="/admin/wilayah"
          label="Kepala Keluarga"
          value={totalKeluarga.toLocaleString('id-ID')}
          meta={`${totalDusun} Dusun terdaftar`}
          icon={<Home size={20} />}
          tone="leaf"
        />
        <MetricCard
          href="/admin/surat"
          label="Arsip Surat"
          value={totalSurat.toLocaleString('id-ID')}
          meta={
            pendingPermohonanCount > 0
              ? `${pendingPermohonanCount} antrean menunggu`
              : 'Tidak ada antrean'
          }
          icon={<FileText size={20} />}
          tone={pendingPermohonanCount > 0 ? 'clay' : 'harvest'}
        />
        <MetricCard
          href="/admin/settings/transparansi"
          label="Serapan APBDes"
          value={`${realisasiPercentage}%`}
          meta={`TA ${currentYear} · ${totalProgramKerja} program`}
          icon={<PieChart size={20} />}
          tone="harvest"
        />
        <MetricCard
          href="/admin/posyandu"
          label="Balita & Dasawisma"
          value={totalBalita.toLocaleString('id-ID')}
          meta={`${totalDasawisma} kelompok Dasawisma`}
          icon={<HeartPulse size={20} />}
          tone="clay"
          className="col-span-2 lg:col-span-1"
        />
      </section>

      {/* Operational Workspace: 8 / 4 Asymmetric Split */}
      <section className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Column (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Pending Citizen Requests Alert Panel */}
          {pendingPermohonanList.length > 0 && (
            <div className="bg-[#FAEDE7] border border-[#B8502A]/25 rounded-3xl p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#B8502A] text-white flex items-center justify-center shrink-0">
                    <AlertCircle size={18} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#26201B]">
                      Antrean Permohonan Surat Warga ({pendingPermohonanCount})
                    </h3>
                    <p className="text-xs text-[#6B6156]">
                      Menunggu verifikasi &amp; penerbitan nomor surat oleh perangkat desa.
                    </p>
                  </div>
                </div>
                <Link
                  href="/admin/surat/antrean"
                  className="px-3.5 py-2 rounded-xl bg-[#B8502A] hover:bg-[#993E1E] text-white text-xs font-bold transition-colors shrink-0"
                >
                  Proses Antrean →
                </Link>
              </div>

              <div className="grid sm:grid-cols-2 gap-2.5">
                {pendingPermohonanList.map((req) => (
                  <Link
                    key={req.id}
                    href="/admin/surat/antrean"
                    className="bg-[#FFFDF8] p-3.5 rounded-2xl border border-[#E3DAC8] hover:border-[#B8502A]/50 transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#26201B] truncate">
                        {req.penduduk.namaLengkap}
                      </p>
                      <p className="text-[11px] text-[#6B6156] truncate">
                        {req.masterSurat.namaSurat}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-[#FBF3E0] text-[#9A6714] shrink-0">
                      Pending
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Recent Letter Activity */}
          <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-sm overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-[#ECE5D8] flex items-center justify-between gap-3">
              <div>
                <h3 className="font-serif font-bold text-[#26201B] text-base">
                  Aktivitas Pelayanan Surat Terbaru
                </h3>
                <p className="text-xs text-[#6B6156] mt-0.5">
                  Riwayat surat yang baru diterbitkan oleh pemerintah desa.
                </p>
              </div>
              <Link
                href="/admin/surat/riwayat"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#1B4332] hover:text-[#2D6A4F] px-3 py-1.5 rounded-xl bg-[#E6F0EA] transition-colors shrink-0"
              >
                Lihat Arsip <ArrowUpRight size={14} />
              </Link>
            </div>

            <div className="divide-y divide-[#F0E9DC]">
              {recentSurat.length > 0 ? (
                recentSurat.map((surat) => {
                  const statusLabel =
                    surat.statusSurat === 'Selesai'
                      ? 'Selesai'
                      : surat.statusSurat === 'Pending'
                        ? 'Diproses'
                        : surat.statusSurat;
                  const initials = surat.penduduk.namaLengkap
                    .split(' ')
                    .slice(0, 2)
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase();

                  return (
                    <div
                      key={surat.id}
                      className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAF6EE] transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#E6F0EA] text-[#1B4332] flex items-center justify-center font-extrabold text-xs shrink-0 border border-[#1B4332]/10">
                          {initials || 'WG'}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-[#26201B] text-sm truncate">
                            {surat.penduduk.namaLengkap}
                          </p>
                          <p className="text-xs text-[#6B6156] truncate">
                            {surat.masterSurat.namaSurat} ·{' '}
                            <span className="font-mono text-[11px]">{surat.nomorSurat}</span>
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[11px] text-[#8B7F72] mb-1 flex items-center justify-end gap-1">
                          <Clock size={11} />
                          {getRelativeTime(surat.tanggalSurat)}
                        </p>
                        <span
                          className={`inline-block text-[10px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full ${
                            statusLabel === 'Selesai'
                              ? 'bg-[#E6F0EA] text-[#1B4332]'
                              : statusLabel === 'Ditolak'
                                ? 'bg-[#FAEDE7] text-[#B8502A]'
                                : 'bg-[#FBF3E0] text-[#9A6714]'
                          }`}
                        >
                          {statusLabel}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="px-6 py-12 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#F6F2EA] border border-[#E3DAC8] text-[#8B7F72] flex items-center justify-center mx-auto">
                    <FileText size={22} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#26201B]">
                      Belum ada riwayat penerbitan surat
                    </p>
                    <p className="text-xs text-[#6B6156] mt-1">
                      Mulai input data warga atau terbitkan surat pertama melalui tombol cepat di atas.
                    </p>
                  </div>
                  <Link
                    href="/admin/surat/buat"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-bold transition-colors"
                  >
                    <FilePlus2 size={14} /> Buat Surat Pertama
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Module Directory Shortcuts */}
          <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif font-bold text-[#26201B] text-base">
                Ruang Kerja Modul Desa
              </h3>
              <span className="text-[11px] font-semibold text-[#6B6156]">6 Modul Inti</span>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <ModuleLinkCard
                href="/admin/penduduk"
                icon={<Users size={18} />}
                title="Kependudukan"
                desc="Daftar warga, KK, cetak & Excel"
              />
              <ModuleLinkCard
                href="/admin/surat"
                icon={<FileText size={18} />}
                title="Persuratan"
                desc="Template, antrean & surat masuk"
              />
              <ModuleLinkCard
                href="/admin/posyandu"
                icon={<HeartPulse size={18} />}
                title="Posyandu e-KMS"
                desc="Kurva WHO & timbang balita"
              />
              <ModuleLinkCard
                href="/admin/pkk"
                icon={<Sprout size={18} />}
                title="PKK & Dasawisma"
                desc="Pokja I–IV & buku Dasawisma"
              />
              <ModuleLinkCard
                href="/admin/gis"
                icon={<Map size={18} />}
                title="Pemetaan GIS"
                desc="Peta dusun, marker & bidang"
              />
              <ModuleLinkCard
                href="/admin/settings"
                icon={<Settings size={18} />}
                title="Pusat Pengaturan"
                desc="Profil, WA, Telegram & Backup"
              />
            </div>
          </div>
        </div>

        {/* Right Summary Column (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* APBDes Transparency Highlight Card */}
          <div className="rounded-3xl bg-gradient-to-br from-[#1B4332] via-[#21513C] to-[#122E22] p-6 text-[#FFFDF8] shadow-md relative overflow-hidden border border-[#2D6A4F]">
            <div className="absolute -right-6 -bottom-6 opacity-10">
              <Landmark size={140} />
            </div>

            <div className="relative z-10 space-y-5">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-lg bg-[#C68B2C]/25 border border-[#E8B85C]/40 text-[#FBF3E0] text-[10px] font-extrabold uppercase tracking-wider">
                  APBDes {currentYear}
                </span>
                <TrendingUp size={18} className="text-[#E8B85C]" />
              </div>

              <div>
                <p className="text-xs text-[#C6DDD0]">Realisasi Serapan Anggaran</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl font-extrabold text-[#FFFDF8]">
                    {realisasiPercentage}%
                  </span>
                  <span className="text-xs text-[#E8B85C] font-bold">
                    dari {formatRupiah(totalAnggaran)}
                  </span>
                </div>
              </div>

              {/* Warm Gold Progress Bar */}
              <div className="space-y-1.5">
                <div className="h-2.5 w-full rounded-full bg-black/25 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#C68B2C] to-[#E8B85C] transition-all"
                    style={{ width: `${Math.max(realisasiPercentage, 4)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-[#C6DDD0]/85 font-medium">
                  <span>Terealisasi: {formatRupiah(totalRealisasi)}</span>
                  <span>{totalProgramKerja} Kegiatan</span>
                </div>
              </div>

              <Link
                href="/admin/settings/transparansi"
                className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-[#FFFDF8] hover:bg-[#FBF3E0] text-[#1B4332] font-bold text-xs transition-colors shadow-sm"
              >
                Kelola Transparansi APBDes <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>

          {/* Cloud & Integration Readiness Card */}
          <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#ECE5D8] pb-3">
              <h3 className="font-serif font-bold text-[#26201B] text-sm">
                Status Sistem &amp; Cloud
              </h3>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#1B4332] bg-[#E6F0EA] px-2.5 py-0.5 rounded-full">
                <CheckCircle2 size={12} /> Online
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-[#F6F2EA] border border-[#E3DAC8]">
                <div className="flex items-center gap-2.5">
                  <Database size={16} className="text-[#1B4332]" />
                  <div>
                    <p className="text-xs font-bold text-[#26201B]">Neon PostgreSQL</p>
                    <p className="text-[10px] text-[#6B6156]">Database utama desa</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-[#1B4332] bg-[#E6F0EA] px-2 py-0.5 rounded-md">
                  Aktif
                </span>
              </div>

              <Link
                href="/admin/settings/sheets"
                className="flex items-center justify-between p-3 rounded-2xl bg-[#F6F2EA] hover:bg-[#E6F0EA]/70 border border-[#E3DAC8] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <FileSpreadsheet size={16} className="text-[#C68B2C]" />
                  <div>
                    <p className="text-xs font-bold text-[#26201B]">Google Sheets Sync</p>
                    <p className="text-[10px] text-[#6B6156]">
                      {sheetsConfig?.lastSyncStatus || 'Siap dihubungkan'}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    sheetsConfig?.spreadsheetUrl
                      ? 'bg-[#E6F0EA] text-[#1B4332]'
                      : 'bg-[#FBF3E0] text-[#9A6714]'
                  }`}
                >
                  {sheetsConfig?.spreadsheetUrl ? 'Tersinkron' : 'Setup'}
                </span>
              </Link>
            </div>

            <Link
              href="/admin/settings"
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-[#E3DAC8] bg-[#FFFDF8] hover:bg-[#F6F2EA] text-[#26201B] text-xs font-bold transition-colors"
            >
              <Settings size={14} className="text-[#2D6A4F]" />
              Buka Pusat Pengaturan
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function QuickActionTile({
  href,
  icon,
  label,
  sub,
  accent = false,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  sub: string;
  accent?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`p-3.5 rounded-2xl border transition-all flex items-center gap-3 group ${
        accent
          ? 'bg-[#C68B2C] hover:bg-[#B27B22] border-[#E8B85C]/40 text-[#FFFDF8]'
          : 'bg-white/10 hover:bg-white/15 border-white/15 text-[#FFFDF8]'
      }`}
    >
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
          accent ? 'bg-black/15 text-[#FFFDF8]' : 'bg-[#FFFDF8]/15 text-[#E8B85C]'
        }`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-extrabold leading-tight truncate">{label}</p>
        <p className={`text-[10px] mt-0.5 truncate ${accent ? 'text-[#FFFDF8]/85' : 'text-[#D8E8DF]/75'}`}>
          {sub}
        </p>
      </div>
    </Link>
  );
}

function MetricCard({
  href,
  label,
  value,
  meta,
  icon,
  tone,
  className = '',
}: {
  href: string;
  label: string;
  value: string;
  meta: string;
  icon: React.ReactNode;
  tone: 'forest' | 'leaf' | 'harvest' | 'clay';
  className?: string;
}) {
  const toneStyles = {
    forest: 'bg-[#E6F0EA] text-[#1B4332]',
    leaf: 'bg-[#E8F3EC] text-[#2D6A4F]',
    harvest: 'bg-[#FBF3E0] text-[#9A6714]',
    clay: 'bg-[#FAEDE7] text-[#B8502A]',
  };

  return (
    <Link
      href={href}
      className={`bg-[#FFFDF8] p-4 sm:p-5 rounded-2xl border border-[#E3DAC8] hover:border-[#2D6A4F]/50 hover:shadow-md transition-all group flex flex-col justify-between ${className}`}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${toneStyles[tone]}`}
        >
          {icon}
        </div>
        <ArrowUpRight
          size={15}
          className="text-[#B8AFA0] group-hover:text-[#1B4332] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
        />
      </div>
      <div>
        <p className="text-[11px] font-bold text-[#6B6156] uppercase tracking-wider">{label}</p>
        <p className="text-xl sm:text-2xl font-extrabold text-[#26201B] mt-0.5 tracking-tight">
          {value}
        </p>
        <p className="text-[11px] text-[#8B7F72] font-medium mt-1 truncate">{meta}</p>
      </div>
    </Link>
  );
}

function ModuleLinkCard({
  href,
  icon,
  title,
  desc,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <Link
      href={href}
      className="p-3.5 rounded-2xl bg-[#F6F2EA] hover:bg-[#E6F0EA] border border-[#E3DAC8] hover:border-[#2D6A4F]/40 transition-all group flex items-start gap-3"
    >
      <div className="w-9 h-9 rounded-xl bg-[#FFFDF8] border border-[#E3DAC8] text-[#1B4332] group-hover:bg-[#1B4332] group-hover:text-[#FFFDF8] flex items-center justify-center shrink-0 transition-colors">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-extrabold text-[#26201B] group-hover:text-[#1B4332] truncate">
          {title}
        </p>
        <p className="text-[11px] text-[#6B6156] mt-0.5 leading-snug">{desc}</p>
      </div>
    </Link>
  );
}
