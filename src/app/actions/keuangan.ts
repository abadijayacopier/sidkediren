'use server';

import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { revalidatePath } from 'next/cache';
import { recordActivityLog } from '@/app/actions/activity-log';

export type UnitKasKey = 'DESA' | 'RT' | 'PKK' | 'POSYANDU' | 'KARANG_TARUNA' | 'BUMDES';

export async function getKeuanganKasList(filters?: {
  unitKas?: string;
  tahunAnggaran?: number;
  jenis?: string;
  search?: string;
}) {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');

  const where: any = {};
  if (filters?.unitKas && filters.unitKas !== 'ALL') where.unitKas = filters.unitKas;
  if (filters?.tahunAnggaran) where.tahunAnggaran = filters.tahunAnggaran;
  if (filters?.jenis && filters.jenis !== 'ALL') where.jenis = filters.jenis;
  if (filters?.search?.trim()) {
    const q = filters.search.trim();
    where.OR = [
      { uraian: { contains: q, mode: 'insensitive' } },
      { kategori: { contains: q, mode: 'insensitive' } },
      { kodeRekening: { contains: q, mode: 'insensitive' } },
      { wilayahLabel: { contains: q, mode: 'insensitive' } },
      { buktiRef: { contains: q, mode: 'insensitive' } },
    ];
  }

  const rows = await prisma.keuanganKas.findMany({
    where,
    orderBy: [{ tanggal: 'desc' }, { id: 'desc' }],
  });

  let totalMasuk = 0;
  let totalKeluar = 0;
  const perUnit: Record<string, { masuk: number; keluar: number; saldo: number; count: number }> = {};

  const serialized = rows.map((r) => {
    const nom = Number(r.nominal || 0);
    if (r.jenis === 'MASUK') totalMasuk += nom;
    else totalKeluar += nom;

    if (!perUnit[r.unitKas]) {
      perUnit[r.unitKas] = { masuk: 0, keluar: 0, saldo: 0, count: 0 };
    }
    if (r.jenis === 'MASUK') perUnit[r.unitKas].masuk += nom;
    else perUnit[r.unitKas].keluar += nom;
    perUnit[r.unitKas].saldo = perUnit[r.unitKas].masuk - perUnit[r.unitKas].keluar;
    perUnit[r.unitKas].count += 1;

    return {
      ...r,
      nominal: nom,
      tanggal: r.tanggal.toISOString(),
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    };
  });

  return {
    items: serialized,
    summary: {
      totalMasuk,
      totalKeluar,
      saldoAkhir: totalMasuk - totalKeluar,
      perUnit,
    },
  };
}

export async function saveKeuanganKas(input: {
  id?: number | null;
  unitKas: UnitKasKey;
  wilayahLabel?: string;
  kodeRekening?: string;
  tahunAnggaran?: number;
  tanggal: string;
  jenis: 'MASUK' | 'KELUAR';
  kategori: string;
  uraian: string;
  nominal: number;
  sumberDana?: string;
  buktiRef?: string;
}) {
  const session = await auth();
  if (!session?.user) return { success: false, error: 'Unauthorized' };

  if (!input.uraian?.trim() || !input.nominal || Number(input.nominal) <= 0) {
    return { success: false, error: 'Uraian transaksi dan nominal (> 0) wajib diisi.' };
  }

  const parsedDate = input.tanggal ? new Date(input.tanggal) : new Date();
  const tahun = input.tahunAnggaran || parsedDate.getFullYear();

  const payload = {
    unitKas: input.unitKas,
    wilayahLabel: input.wilayahLabel?.trim() || null,
    kodeRekening: input.kodeRekening?.trim() || null,
    tahunAnggaran: Number(tahun),
    tanggal: parsedDate,
    jenis: input.jenis,
    kategori: input.kategori.trim() || 'Operasional',
    uraian: input.uraian.trim(),
    nominal: Number(input.nominal),
    sumberDana: input.sumberDana?.trim() || null,
    buktiRef: input.buktiRef?.trim() || null,
    petugas: session.user.name || 'Bendahara',
  };

  if (input.id) {
    await prisma.keuanganKas.update({ where: { id: input.id }, data: payload });
  } else {
    await prisma.keuanganKas.create({ data: payload });
  }

  await recordActivityLog({
    module: 'APBDES',
    action: input.id ? 'UPDATE_KAS' : 'CREATE_KAS',
    summary: `Transaksi Kas ${input.unitKas} (${input.jenis}) Rp ${Number(input.nominal).toLocaleString('id-ID')} — ${payload.uraian}.`,
  });

  revalidatePath('/admin/keuangan');
  revalidatePath('/rt');
  return { success: true };
}

export async function deleteKeuanganKas(id: number) {
  const session = await auth();
  if (!session?.user) return { success: false, error: 'Unauthorized' };

  const deleted = await prisma.keuanganKas.delete({ where: { id } });
  await recordActivityLog({
    module: 'APBDES',
    action: 'DELETE_KAS',
    summary: `Menghapus transaksi Kas ${deleted.unitKas}: ${deleted.uraian}.`,
    status: 'WARNING',
  });

  revalidatePath('/admin/keuangan');
  revalidatePath('/rt');
  return { success: true };
}
