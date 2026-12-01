import React from 'react';
import prisma from '@/lib/prisma';
import {
  UserPlus,
  Edit,
  Eye,
  Home,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  LayoutGrid,
  Table2,
  MapPin,
  Briefcase,
  CreditCard,
  FolderPlus,
} from 'lucide-react';
import Link from 'next/link';
import DeletePenduduk from '@/components/DeletePenduduk';
import ExportButton from '@/components/ExportButton';
import ImportButton from '@/components/ImportButton';
import MutasiButton from '@/components/MutasiButton';
import PrintBiodata from '@/components/PrintBiodata';
import FilterPenduduk from '@/components/FilterPenduduk';
import GeneratePinButton from '@/components/GeneratePinButton';
import { syncDatabaseStructure } from '@/app/actions/system';

export default async function PendudukDashboard({
  searchParams,
}: {
  searchParams: {
    q?: string;
    kk?: string;
    dusun?: string;
    rt?: string;
    rw?: string;
    page?: string;
    statusRekam?: string;
    onlyKK?: string;
    showAll?: string;
    view?: string;
  };
}) {
  const params = await searchParams;
  const query = params.q || '';
  const kkQuery = params.kk || '';
  const dusunFilter = params.dusun || '';
  const rtFilter = params.rt || '';
  const rwFilter = params.rw || '';
  const statusFilter = params.statusRekam || '';
  const onlyKK = params.onlyKK === 'true';
  const showAll = params.showAll === 'true';
  const viewMode = params.view === 'table' ? 'table' : 'card';
  const currentPage = Math.max(1, Number(params.page) || 1);
  const pageSize = 12;

  const whereFilter: any = {
    AND: [
      query
        ? {
            OR: [
              { namaLengkap: { contains: query, mode: 'insensitive' } },
              { nik: { contains: query, mode: 'insensitive' } },
            ],
          }
        : {},
      kkQuery ? { noKk: { contains: kkQuery, mode: 'insensitive' } } : {},
      dusunFilter ? { keluarga: { dusun: { contains: dusunFilter, mode: 'insensitive' } } } : {},
      rtFilter ? { keluarga: { rt: { contains: rtFilter, mode: 'insensitive' } } } : {},
      rwFilter ? { keluarga: { rw: { contains: rwFilter, mode: 'insensitive' } } } : {},
      statusFilter ? { statusRekam: statusFilter } : {},
      onlyKK ? { statusDalamKeluarga: 'KEPALA KELUARGA' } : {},
      !showAll ? { isHidup: true } : {},
    ],
  };

  const rawDusun = await prisma.wilayahDusun.findMany({
    select: { nama: true },
    orderBy: { nama: 'asc' },
  });
  const availableDusun = rawDusun.map((d: any) => d.nama).filter(Boolean);

  let penduduk: any[] = [];
  let totalItems = 0;

  try {
    const [pData, tData] = await Promise.all([
      prisma.penduduk.findMany({
        where: whereFilter,
        include: {
          keluarga: {
            include: {
              penduduk: {
                where: { statusDalamKeluarga: 'KEPALA KELUARGA' },
                select: { namaLengkap: true, nik: true },
              },
            },
          },
        },
        orderBy: { namaLengkap: 'asc' },
        skip: (currentPage - 1) * pageSize,
        take: pageSize,
      }),
      prisma.penduduk.count({ where: whereFilter }),
    ]);
    penduduk = pData;
    totalItems = tData;
  } catch (error: any) {
    if (error.message?.includes('is_hidup')) {
      await syncDatabaseStructure();
      const [pData, tData] = await Promise.all([
        prisma.penduduk.findMany({
          where: whereFilter,
          include: {
            keluarga: {
              include: {
                penduduk: {
                  where: { statusDalamKeluarga: 'KEPALA KELUARGA' },
                  select: { namaLengkap: true, nik: true },
                },
              },
            },
          },
          orderBy: { namaLengkap: 'asc' },
          skip: (currentPage - 1) * pageSize,
          take: pageSize,
        }) as any,
        prisma.penduduk.count({ where: whereFilter }),
      ]);
      penduduk = pData;
      totalItems = tData;
    } else {
      throw error;
    }
  }

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  const calculateAge = (birthDate?: Date | string | null) => {
    if (!birthDate) return '-';
    const d = new Date(birthDate);
    if (Number.isNaN(d.getTime())) return '-';
    const diff = Date.now() - d.getTime();
    return `${Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25)))} Th`;
  };

  const getAvatarUrl = (w: any) => {
    if (w.foto) return w.foto;
    return w.jenisKelamin === 'L' ? '/avatars/male.svg' : '/avatars/female.svg';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#26201B] tracking-tight">
            Kependudukan Desa Kediren
          </h1>
          <p className="text-[#6B6156] text-sm mt-0.5">
            Total <span className="font-extrabold text-[#1B4332]">{totalItems.toLocaleString('id-ID')}</span> jiwa terdaftar · Tampilan {viewMode === 'card' ? 'Kartu Interaktif' : 'Tabel Ringkas'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ImportButton />
          <ExportButton />
          <Link
            href="/admin/keluarga/tambah"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-[#FBF3E0] hover:bg-[#F5E6C3] text-[#9A6714] border border-[#C68B2C]/30 rounded-xl font-bold text-xs transition-colors"
          >
            <FolderPlus size={15} /> Tambah KK
          </Link>
          <Link
            href="/admin/penduduk/tambah"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1B4332] text-[#FFFDF8] rounded-xl hover:bg-[#2D6A4F] transition-colors font-bold text-xs shadow-sm"
          >
            <UserPlus size={16} /> Tambah Warga
          </Link>
        </div>
      </div>

      {/* Filter & View Switch Bar */}
      <div className="bg-[#FFFDF8] p-5 rounded-3xl shadow-sm border border-[#E3DAC8] space-y-4">
        <FilterPenduduk
          initialQuery={query}
          initialKk={kkQuery}
          initialDusun={dusunFilter}
          initialRt={rtFilter}
          availableDusun={availableDusun as string[]}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F0E9DC]">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={buildUrl(params, { onlyKK: onlyKK ? 'false' : 'true', page: '1' })}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all border ${
                onlyKK
                  ? 'bg-[#C68B2C] text-white border-[#C68B2C]'
                  : 'bg-[#F6F2EA] text-[#6B6156] border-[#E3DAC8] hover:border-[#2D6A4F]'
              }`}
            >
              <ShieldCheck size={13} /> Hanya Kepala Keluarga
            </Link>
            <FilterChip
              label="Belum Rekam"
              active={statusFilter === 'BELUM REKAM'}
              href={buildUrl(params, {
                statusRekam: statusFilter === 'BELUM REKAM' ? '' : 'BELUM REKAM',
                page: '1',
              })}
            />
            <FilterChip
              label="Sudah Rekam"
              active={statusFilter === 'SUDAH REKAM'}
              href={buildUrl(params, {
                statusRekam: statusFilter === 'SUDAH REKAM' ? '' : 'SUDAH REKAM',
                page: '1',
              })}
            />
            <FilterChip
              label="KTP Jadi"
              active={statusFilter === 'KTP SUDAH JADI'}
              href={buildUrl(params, {
                statusRekam: statusFilter === 'KTP SUDAH JADI' ? '' : 'KTP SUDAH JADI',
                page: '1',
              })}
            />
          </div>

          {/* Toggle Kartu vs Tabel */}
          <div className="inline-flex items-center p-1 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8]">
            <Link
              href={buildUrl(params, { view: 'card' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                viewMode === 'card'
                  ? 'bg-[#1B4332] text-[#FFFDF8] shadow-sm'
                  : 'text-[#6B6156] hover:text-[#26201B]'
              }`}
            >
              <LayoutGrid size={14} /> Kartu
            </Link>
            <Link
              href={buildUrl(params, { view: 'table' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                viewMode === 'table'
                  ? 'bg-[#1B4332] text-[#FFFDF8] shadow-sm'
                  : 'text-[#6B6156] hover:text-[#26201B]'
              }`}
            >
              <Table2 size={14} /> Tabel
            </Link>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {penduduk.length === 0 ? (
        <div className="bg-[#FFFDF8] p-12 text-center rounded-3xl border border-[#E3DAC8] space-y-3">
          <p className="font-serif font-bold text-lg text-[#26201B]">Belum ada data warga ditemukan</p>
          <p className="text-xs text-[#6B6156] max-w-md mx-auto">
            Tambahkan warga baru secara manual atau gunakan fitur Impor Excel untuk memasukkan data kependudukan Desa Kediren.
          </p>
          <div className="pt-2 flex justify-center gap-2.5">
            <Link
              href="/admin/penduduk/tambah"
              className="px-5 py-2.5 rounded-xl bg-[#1B4332] text-[#FFFDF8] text-xs font-bold hover:bg-[#2D6A4F]"
            >
              + Tambah Warga Pertama
            </Link>
          </div>
        </div>
      ) : viewMode === 'card' ? (
        /* MODERN RURAL CARD GRID VIEW (DEFAULT ON ALL SCREENS) */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {penduduk.map((warga: any) => {
            const isKk = warga.statusDalamKeluarga === 'KEPALA KELUARGA';
            return (
              <div
                key={warga.nik}
                className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] hover:border-[#2D6A4F]/60 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
              >
                <div className="p-5 space-y-4">
                  {/* Top Profile Row */}
                  <div className="flex items-start gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-[#F6F2EA] border border-[#E3DAC8] overflow-hidden shrink-0">
                      <img
                        src={getAvatarUrl(warga)}
                        alt={`Foto ${warga.namaLengkap}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/admin/penduduk/view/${warga.nik}`}
                          className="font-bold text-sm text-[#26201B] hover:text-[#1B4332] leading-snug truncate"
                        >
                          {warga.namaLengkap}
                        </Link>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase shrink-0 ${
                            warga.isHidup
                              ? 'bg-[#E6F0EA] text-[#1B4332]'
                              : 'bg-[#FAEDE7] text-[#B8502A]'
                          }`}
                        >
                          {warga.isHidup ? 'Hidup' : warga.statusDasar || 'Nonaktif'}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-[#6B6156] mt-0.5">{warga.nik}</p>
                      <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            isKk
                              ? 'bg-[#1B4332] text-[#FFFDF8]'
                              : 'bg-[#F6F2EA] text-[#6B6156] border border-[#E3DAC8]'
                          }`}
                        >
                          {warga.statusDalamKeluarga || 'ANGGOTA'}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#FBF3E0] text-[#9A6714] text-[10px] font-bold">
                          {warga.jenisKelamin === 'P' ? 'Perempuan' : 'Laki-laki'} · {calculateAge(warga.tanggalLahir)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Detail Metadata Grid */}
                  <div className="grid grid-cols-2 gap-2.5 p-3.5 rounded-2xl bg-[#F6F2EA] border border-[#ECE5D8] text-xs">
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-[10px] font-bold text-[#8B7F72] uppercase">Kartu Keluarga</p>
                      <Link
                        href={`/admin/keluarga/${warga.noKk}`}
                        className="flex items-center gap-1 font-mono text-[11px] font-bold text-[#1B4332] hover:underline truncate"
                      >
                        <Home size={12} className="shrink-0" />
                        <span className="truncate">{warga.noKk}</span>
                      </Link>
                      <p className="text-[10px] text-[#6B6156] truncate">
                        KK: {warga.keluarga?.penduduk?.[0]?.namaLengkap || '-'}
                      </p>
                    </div>

                    <div className="space-y-0.5 min-w-0">
                      <p className="text-[10px] font-bold text-[#8B7F72] uppercase">Wilayah</p>
                      <p className="flex items-center gap-1 text-xs font-bold text-[#26201B] truncate uppercase">
                        <MapPin size={12} className="text-[#C68B2C] shrink-0" />
                        <span className="truncate">{warga.keluarga?.dusun || '-'}</span>
                      </p>
                      <p className="text-[10px] font-mono text-[#6B6156]">
                        RT {warga.keluarga?.rt || '00'} / RW {warga.keluarga?.rw || '00'}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-[#6B6156] truncate">
                      <Briefcase size={12} className="text-[#8B7F72] shrink-0" />
                      <span className="truncate">{warga.pekerjaan || 'Belum diisi'}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-[#6B6156] truncate">
                      <CreditCard size={12} className="text-[#8B7F72] shrink-0" />
                      <span className="truncate">{warga.statusRekam || 'BELUM REKAM'}</span>
                    </div>
                  </div>
                </div>

                {/* Full CRUD Action Bar */}
                <div className="px-4 py-3 bg-[#FAF6EE] border-t border-[#ECE5D8] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/admin/penduduk/view/${warga.nik}`}
                      title="Detail Warga"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFFDF8] hover:bg-[#E6F0EA] text-[#1B4332] border border-[#E3DAC8] text-[11px] font-bold transition-colors"
                    >
                      <Eye size={13} /> Detail
                    </Link>
                    <Link
                      href={`/admin/penduduk/edit/${warga.nik}`}
                      title="Edit Data Warga"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFFDF8] hover:bg-[#FBF3E0] text-[#9A6714] border border-[#E3DAC8] text-[11px] font-bold transition-colors"
                    >
                      <Edit size={13} /> Edit
                    </Link>
                  </div>

                  <div className="flex items-center gap-1">
                    <PrintBiodata warga={warga} iconOnly={true} />
                    <GeneratePinButton nik={warga.nik} nama={warga.namaLengkap} hasPin={!!warga.pinHash} />
                    <MutasiButton warga={warga} />
                    <DeletePenduduk nik={warga.nik} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* OPTIONAL COMPACT TABLE VIEW */
        <div className="bg-[#FFFDF8] rounded-3xl shadow-sm border border-[#E3DAC8] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F6F2EA] border-b border-[#E3DAC8]">
                  <th className="px-5 py-3.5 text-[11px] font-bold text-[#6B6156] uppercase tracking-wider">Data Warga</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-[#6B6156] uppercase tracking-wider">Kartu Keluarga</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-[#6B6156] uppercase tracking-wider text-center">Umur</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-[#6B6156] uppercase tracking-wider text-center">Status</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-[#6B6156] uppercase tracking-wider text-center">Lokasi</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-[#6B6156] uppercase tracking-wider text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E9DC]">
                {penduduk.map((warga: any) => (
                  <tr key={warga.nik} className="hover:bg-[#FAF6EE] transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={getAvatarUrl(warga)}
                          alt={warga.namaLengkap}
                          className="w-9 h-9 rounded-xl border border-[#E3DAC8] object-cover shrink-0"
                        />
                        <div>
                          <p className="text-xs font-bold text-[#26201B]">{warga.namaLengkap}</p>
                          <p className="text-[11px] font-mono text-[#6B6156]">{warga.nik}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <Link href={`/admin/keluarga/${warga.noKk}`} className="text-xs font-bold text-[#1B4332] hover:underline">
                        {warga.keluarga?.penduduk?.[0]?.namaLengkap || warga.noKk}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-center text-xs font-bold text-[#26201B]">
                      {calculateAge(warga.tanggalLahir)}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className="px-2 py-0.5 bg-[#E6F0EA] text-[#1B4332] rounded text-[10px] font-bold uppercase">
                        {warga.statusDalamKeluarga || 'WARGA'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <p className="text-xs font-bold text-[#26201B] uppercase">{warga.keluarga?.dusun || '-'}</p>
                      <p className="text-[11px] font-mono text-[#6B6156]">RT {warga.keluarga?.rt}/{warga.keluarga?.rw}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-center gap-1">
                        <Link href={`/admin/penduduk/view/${warga.nik}`} title="Preview" className="p-2 text-[#1B4332] hover:bg-[#E6F0EA] rounded-lg"><Eye size={16} /></Link>
                        <PrintBiodata warga={warga} iconOnly={true} />
                        <Link href={`/admin/penduduk/edit/${warga.nik}`} title="Edit" className="p-2 text-[#9A6714] hover:bg-[#FBF3E0] rounded-lg"><Edit size={16} /></Link>
                        <GeneratePinButton nik={warga.nik} nama={warga.namaLengkap} hasPin={!!warga.pinHash} />
                        <MutasiButton warga={warga} />
                        <DeletePenduduk nik={warga.nik} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Unified Pagination */}
      {totalPages > 1 && (
        <div className="px-5 py-4 bg-[#FFFDF8] border border-[#E3DAC8] rounded-2xl flex items-center justify-between">
          <p className="text-xs text-[#6B6156] font-bold">
            Halaman {currentPage} dari {totalPages} ({totalItems.toLocaleString('id-ID')} warga)
          </p>
          <div className="flex gap-2">
            <Link
              href={buildUrl(params, { page: Math.max(1, currentPage - 1).toString() })}
              className={`inline-flex items-center gap-1 px-3 py-1.5 border border-[#E3DAC8] rounded-xl text-xs font-bold ${
                currentPage === 1
                  ? 'pointer-events-none opacity-40 bg-[#F6F2EA]'
                  : 'bg-[#FFFDF8] hover:bg-[#E6F0EA] text-[#1B4332]'
              }`}
            >
              <ChevronLeft size={15} /> Sebelumnya
            </Link>
            <Link
              href={buildUrl(params, { page: Math.min(totalPages, currentPage + 1).toString() })}
              className={`inline-flex items-center gap-1 px-3 py-1.5 border border-[#E3DAC8] rounded-xl text-xs font-bold ${
                currentPage === totalPages
                  ? 'pointer-events-none opacity-40 bg-[#F6F2EA]'
                  : 'bg-[#FFFDF8] hover:bg-[#E6F0EA] text-[#1B4332]'
              }`}
            >
              Berikutnya <ChevronRight size={15} />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterChip({ label, href, active }: { label: string; href: string; active: boolean }) {
  return (
    <Link
      href={href}
      className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all border ${
        active
          ? 'bg-[#1B4332] text-[#FFFDF8] border-[#1B4332]'
          : 'bg-[#F6F2EA] text-[#6B6156] border-[#E3DAC8] hover:border-[#2D6A4F]'
      }`}
    >
      {label}
    </Link>
  );
}

function buildUrl(currentParams: any, newParams: any) {
  const params = new URLSearchParams();
  Object.entries({ ...currentParams, ...newParams }).forEach(([key, value]) => {
    if (value && value !== 'false') params.set(key, value as string);
  });
  return `/admin/penduduk?${params.toString()}`;
}
