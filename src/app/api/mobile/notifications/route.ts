import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyMobileToken } from '@/lib/mobile-token';
import { APP_BUILD, APP_VERSION } from '@/lib/app-version';

export const dynamic = 'force-dynamic';

interface MobileNotifItem {
  id: string;
  type: 'UPDATE' | 'SURAT' | 'LAPOR' | 'BERITA';
  title: string;
  body: string;
  badge: string;
  createdAt: string;
}

export async function GET(request: Request) {
  const payload = verifyMobileToken(request.headers.get('authorization'));
  if (!payload) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const clientBuild = Number(searchParams.get('buildNumber') || 0);
  const isWarga = payload.loginType === 'warga';

  const [releaseRow, permohonanRows, laporanRows, beritaRows] = await Promise.all([
    prisma.systemSetting.findUnique({ where: { key: 'android_release' } }).catch(() => null),
    prisma.permohonanSurat
      .findMany({
        where: isWarga && payload.nik ? { nikPemohon: payload.nik } : {},
        include: {
          masterSurat: { select: { namaSurat: true } },
          penduduk: { select: { namaLengkap: true } },
        },
        orderBy: { tanggalAjuan: 'desc' },
        take: 6,
      })
      .catch(() => []),
    prisma.laporanWarga
      .findMany({
        where: isWarga && payload.nik ? { pelaporNik: payload.nik } : {},
        orderBy: { updatedAt: 'desc' },
        take: 6,
      })
      .catch(() => []),
    prisma.berita
      .findMany({
        where: { isPublished: true },
        orderBy: { tanggal: 'desc' },
        take: 5,
        select: { id: true, judul: true, kategori: true, ringkasan: true, tanggal: true },
      })
      .catch(() => []),
  ]);

  const items: MobileNotifItem[] = [];

  // 1. App Update notification (top priority if newer build exists)
  let serverBuild = APP_BUILD;
  let serverVersion = APP_VERSION;
  if (releaseRow?.value) {
    try {
      const cfg = JSON.parse(releaseRow.value);
      if (cfg.buildNumber && Number(cfg.buildNumber) >= serverBuild) {
        serverBuild = Number(cfg.buildNumber);
        if (cfg.latestVersion) serverVersion = String(cfg.latestVersion);
      }
    } catch {}
  }

  if (clientBuild > 0 && serverBuild > clientBuild) {
    items.push({
      id: `update-v${serverVersion}-${serverBuild}`,
      type: 'UPDATE',
      title: `Pembaruan Smart Desa v${serverVersion} Tersedia!`,
      body: 'Ketuk untuk melihat apa yang terbaru dan unduh pembaruan langsung di aplikasi.',
      badge: 'Pembaruan',
      createdAt: new Date().toISOString(),
    });
  }

  // 2. Surat notifications
  for (const p of permohonanRows) {
    items.push({
      id: `surat-${p.id}-${p.status}`,
      type: 'SURAT',
      title: isWarga
        ? `Surat ${p.masterSurat.namaSurat}`
        : `Pengajuan Surat: ${p.penduduk.namaLengkap}`,
      body: isWarga
        ? `Status permohonan Anda saat ini: ${p.status}. Keperluan: ${p.keperluan}`
        : `Mengajukan ${p.masterSurat.namaSurat} (${p.status}) — ${p.keperluan}`,
      badge: p.status,
      createdAt: p.tanggalAjuan.toISOString(),
    });
  }

  // 3. Lapor Warga notifications
  for (const l of laporanRows) {
    items.push({
      id: `lapor-${l.id}-${l.status}`,
      type: 'LAPOR',
      title: `[${l.kodeTiket}] ${l.judul}`,
      body: l.tanggapanAdmin
        ? `Tanggapan Desa: ${l.tanggapanAdmin}`
        : `Status laporan (${l.kategori}): ${l.status} · Pelapor: ${l.pelaporNama}`,
      badge: l.status,
      createdAt: l.updatedAt.toISOString(),
    });
  }

  // 4. Berita / Pengumuman Desa notifications
  for (const b of beritaRows) {
    items.push({
      id: `berita-${b.id}`,
      type: 'BERITA',
      title: b.judul,
      body: b.ringkasan || `Kabar terbaru kategori ${b.kategori || 'Desa Kediren'}.`,
      badge: b.kategori || 'Berita',
      createdAt: b.tanggal.toISOString(),
    });
  }

  // Keep UPDATE notifications pinned at the very top; sort the rest newest-first
  const updateNotifs = items.filter((i) => i.type === 'UPDATE');
  const otherNotifs = items
    .filter((i) => i.type !== 'UPDATE')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const combined = [...updateNotifs, ...otherNotifs].slice(0, 20);

  return NextResponse.json({
    success: true,
    total: combined.length,
    hasUpdate: updateNotifs.length > 0,
    items: combined,
  });
}
