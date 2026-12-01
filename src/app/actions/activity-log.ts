'use server';

import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { revalidatePath } from 'next/cache';

export type LogModule =
  | 'PENDUDUK'
  | 'SURAT'
  | 'APBDES'
  | 'BACKUP'
  | 'PENGATURAN'
  | 'SHEETS'
  | 'PENGGUNA'
  | 'LAPORAN'
  | 'SISTEM';

export async function recordActivityLog(input: {
  module: LogModule;
  action: string;
  summary: string;
  status?: 'SUCCESS' | 'WARNING' | 'ERROR';
  actor?: string;
  role?: string;
}) {
  try {
    let actor = input.actor;
    let role = input.role;

    if (!actor) {
      const session = await auth().catch(() => null);
      actor = session?.user?.name || session?.user?.email || 'Sistem';
      role = (session?.user as any)?.role || 'Admin';
    }

    await prisma.activityLog.create({
      data: {
        actor: actor || 'Admin',
        role: role || 'Admin',
        module: input.module,
        action: input.action.toUpperCase(),
        summary: input.summary,
        status: input.status || 'SUCCESS',
      },
    });
  } catch (err) {
    // Audit log must never break primary user flows
    console.error('[ActivityLog] Failed to record:', err);
  }
}

export async function getActivityLogs(filters?: {
  module?: string;
  search?: string;
  limit?: number;
}) {
  const session = await auth();
  if (!session?.user) {
    return { logs: [], total: 0, moduleCounts: {} as Record<string, number> };
  }

  const where: any = {};
  if (filters?.module && filters.module !== 'ALL') {
    where.module = filters.module;
  }
  if (filters?.search?.trim()) {
    const q = filters.search.trim();
    where.OR = [
      { actor: { contains: q, mode: 'insensitive' } },
      { summary: { contains: q, mode: 'insensitive' } },
      { action: { contains: q, mode: 'insensitive' } },
    ];
  }

  const [logs, total, grouped] = await Promise.all([
    prisma.activityLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: filters?.limit || 100,
    }),
    prisma.activityLog.count({ where }),
    prisma.activityLog.groupBy({
      by: ['module'],
      _count: { id: true },
    }),
  ]);

  const moduleCounts: Record<string, number> = {};
  for (const g of grouped) {
    moduleCounts[g.module] = g._count.id;
  }

  return {
    logs: logs.map((l) => ({
      ...l,
      createdAt: l.createdAt.toISOString(),
    })),
    total,
    moduleCounts,
  };
}

export async function clearActivityLogs() {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: 'Unauthorized' };
  }

  await prisma.activityLog.deleteMany({});
  await recordActivityLog({
    module: 'SISTEM',
    action: 'CLEANUP',
    summary: 'Riwayat log aktivitas dibersihkan oleh administrator.',
    status: 'WARNING',
  });

  revalidatePath('/admin/settings/log-aktivitas');
  return { success: true };
}
