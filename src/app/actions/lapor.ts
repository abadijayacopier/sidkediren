'use server';

import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { revalidatePath } from 'next/cache';
import { recordActivityLog } from '@/app/actions/activity-log';

function generateKodeTiket(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `LPR-${year}-${rand}`;
}

export async function createLaporanWarga(input: {
  pelaporNik?: string;
  pelaporNama: string;
  pelaporHp?: string;
  kategori: string;
  judul: string;
  isiLaporan: string;
  lokasi?: string;
  dusun?: string;
  rt?: string;
  prioritas?: string;
  fotoBukti?: string;
}) {
  if (!input.pelaporNama?.trim() || !input.judul?.trim() || !input.isiLaporan?.trim()) {
    return { success: false, error: 'Nama pelapor, judul, dan uraian laporan wajib diisi.' };
  }

  let kodeTiket = generateKodeTiket();
  for (let i = 0; i < 5; i++) {
    const exists = await prisma.laporanWarga.findUnique({ where: { kodeTiket } });
    if (!exists) break;
    kodeTiket = generateKodeTiket();
  }

  const created = await prisma.laporanWarga.create({
    data: {
      kodeTiket,
      pelaporNik: input.pelaporNik?.trim() || null,
      pelaporNama: input.pelaporNama.trim(),
      pelaporHp: input.pelaporHp?.trim() || null,
      kategori: input.kategori || 'Infrastruktur',
      judul: input.judul.trim(),
      isiLaporan: input.isiLaporan.trim(),
      lokasi: input.lokasi?.trim() || null,
      dusun: input.dusun?.trim() || null,
      rt: input.rt?.trim() || null,
      prioritas: input.prioritas || 'Normal',
      fotoBukti: input.fotoBukti || null,
      status: 'Menunggu',
    },
  });

  await recordActivityLog({
    module: 'SISTEM',
    action: 'LAPOR_BARU',
    summary: `Laporan warga masuk [${kodeTiket}]: "${created.judul}" oleh ${created.pelaporNama}.`,
    actor: created.pelaporNama,
    role: 'Warga',
  });

  revalidatePath('/lapor');
  revalidatePath('/admin/lapor');
  revalidatePath('/rt');

  return {
    success: true,
    kodeTiket: created.kodeTiket,
    id: created.id,
  };
}

export async function trackLaporanByKode(kodeTiket: string) {
  const clean = kodeTiket.trim().toUpperCase();
  if (!clean) return null;

  const row = await prisma.laporanWarga.findUnique({ where: { kodeTiket: clean } });
  if (!row) return null;

  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getPublicRecentLaporan(limit = 6) {
  const rows = await prisma.laporanWarga.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit,
    select: {
      id: true,
      kodeTiket: true,
      kategori: true,
      judul: true,
      lokasi: true,
      dusun: true,
      status: true,
      prioritas: true,
      tanggapanAdmin: true,
      createdAt: true,
    },
  });

  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
}

export async function getAdminLaporanList(filters?: { status?: string; kategori?: string; search?: string }) {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');

  const where: any = {};
  if (filters?.status && filters.status !== 'ALL') where.status = filters.status;
  if (filters?.kategori && filters.kategori !== 'ALL') where.kategori = filters.kategori;
  if (filters?.search?.trim()) {
    const q = filters.search.trim();
    where.OR = [
      { kodeTiket: { contains: q, mode: 'insensitive' } },
      { judul: { contains: q, mode: 'insensitive' } },
      { pelaporNama: { contains: q, mode: 'insensitive' } },
      { isiLaporan: { contains: q, mode: 'insensitive' } },
    ];
  }

  const rows = await prisma.laporanWarga.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });

  return rows.map((r) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));
}

export async function respondLaporanWarga(input: {
  id: number;
  status: string;
  prioritas?: string;
  tanggapanAdmin: string;
}) {
  const session = await auth();
  if (!session?.user) return { success: false, error: 'Unauthorized' };

  const updated = await prisma.laporanWarga.update({
    where: { id: input.id },
    data: {
      status: input.status,
      ...(input.prioritas ? { prioritas: input.prioritas } : {}),
      tanggapanAdmin: input.tanggapanAdmin.trim(),
      ditanganiOleh: session.user.name || 'Perangkat Desa',
    },
  });

  await recordActivityLog({
    module: 'SISTEM',
    action: 'LAPOR_TANGGAPAN',
    summary: `Menindaklanjuti laporan [${updated.kodeTiket}] → status: ${updated.status}.`,
  });

  revalidatePath('/admin/lapor');
  revalidatePath('/lapor');
  revalidatePath('/rt');

  return { success: true };
}

export async function deleteLaporanWarga(id: number) {
  const session = await auth();
  if (!session?.user) return { success: false, error: 'Unauthorized' };

  const target = await prisma.laporanWarga.delete({ where: { id } });
  await recordActivityLog({
    module: 'SISTEM',
    action: 'DELETE',
    summary: `Menghapus laporan warga [${target.kodeTiket}]: ${target.judul}.`,
    status: 'WARNING',
  });

  revalidatePath('/admin/lapor');
  revalidatePath('/lapor');
  return { success: true };
}
