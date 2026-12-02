import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, logMobileActivity } from '@/lib/mobile-auth';
import { APP_BUILD, APP_VERSION } from '@/lib/app-version';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'pengaturan' });
  if ('error' in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const section = searchParams.get('section') || 'overview';

  if (section === 'logs') {
    const mod = (searchParams.get('module') || '').trim();
    const logs = await prisma.activityLog.findMany({
      where: mod && mod !== 'SEMUA' ? { module: mod } : {},
      orderBy: { createdAt: 'desc' },
      take: 80,
    });
    return NextResponse.json({
      success: true,
      data: logs.map((l) => ({
        id: l.id,
        actor: l.actor,
        role: l.role,
        module: l.module,
        action: l.action,
        summary: l.summary,
        status: l.status,
        createdAt: l.createdAt.toISOString(),
      })),
    });
  }

  if (section === 'integrations') {
    const [settingsRows, sheets] = await Promise.all([
      prisma.systemSetting.findMany(),
      prisma.googleSheetsConfig.findFirst(),
    ]);
    const map: Record<string, any> = {};
    for (const row of settingsRows) {
      try {
        map[row.key] = JSON.parse(row.value);
      } catch {
        map[row.key] = row.value;
      }
    }
    return NextResponse.json({ success: true, settings: map, sheets });
  }

  if (section === 'laporan') {
    const [
      penduduk,
      keluarga,
      mutasi,
      suratKeluar,
      permohonan,
      lapor,
      kasCount,
      apbdesCount,
      beritaCount,
      posyanduCount,
      pkkCount,
    ] = await Promise.all([
      prisma.penduduk.count({ where: { isHidup: true } }),
      prisma.keluarga.count(),
      prisma.mutasi.count(),
      prisma.riwayatSurat.count(),
      prisma.permohonanSurat.count(),
      prisma.laporanWarga.count(),
      prisma.keuanganKas.count(),
      prisma.apbdesItem.count(),
      prisma.berita.count(),
      prisma.balitaKms.count(),
      prisma.kegiatanPkk.count(),
    ]);
    return NextResponse.json({
      success: true,
      rekap: {
        penduduk,
        keluarga,
        mutasi,
        suratKeluar,
        permohonan,
        lapor,
        kasCount,
        apbdesCount,
        beritaCount,
        posyanduCount,
        pkkCount,
        generatedAt: new Date().toISOString(),
      },
    });
  }

  // Overview / Health
  const started = Date.now();
  const [penduduk, keluarga, pengguna, logsCount] = await Promise.all([
    prisma.penduduk.count({ where: { isHidup: true } }),
    prisma.keluarga.count(),
    prisma.pengguna.count(),
    prisma.activityLog.count(),
  ]);
  const latencyMs = Date.now() - started;

  return NextResponse.json({
    success: true,
    health: {
      status: 'TERHUBUNG',
      database: 'Neon PostgreSQL Cloud',
      latencyMs,
      appVersion: APP_VERSION,
      appBuild: APP_BUILD,
      counts: { penduduk, keluarga, pengguna, logsCount },
    },
  });
}

export async function PUT(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'pengaturan' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const key = String(body?.key || '').trim();
    if (!key) return NextResponse.json({ success: false, error: 'Key pengaturan wajib diisi.' }, { status: 400 });

    if (key === 'google_sheets') {
      const saved = await prisma.googleSheetsConfig.upsert({
        where: { id: 1 },
        create: {
          id: 1,
          webAppUrl: body?.value?.webAppUrl || null,
          spreadsheetUrl: body?.value?.spreadsheetUrl || null,
          spreadsheetName: body?.value?.spreadsheetName || 'SID Desa Kediren - Laporan Otomatis',
        },
        update: {
          webAppUrl: body?.value?.webAppUrl ?? undefined,
          spreadsheetUrl: body?.value?.spreadsheetUrl ?? undefined,
          spreadsheetName: body?.value?.spreadsheetName ?? undefined,
        },
      });
      await logMobileActivity(user, 'SHEETS', 'UPDATE', 'Perbarui konfigurasi Google Sheets Sync');
      return NextResponse.json({ success: true, data: saved });
    }

    const serialized = typeof body?.value === 'string' ? body.value : JSON.stringify(body?.value ?? {});
    await prisma.systemSetting.upsert({
      where: { key },
      create: { key, value: serialized },
      update: { value: serialized },
    });
    await logMobileActivity(user, 'PENGATURAN', 'UPDATE', `Simpan pengaturan sistem: ${key}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = requireMobileAuth(request, { adminOnly: true });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    await prisma.activityLog.deleteMany({});
    await logMobileActivity(user, 'SISTEM', 'DELETE', 'Bersihkan riwayat log aktivitas');
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
