import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyMobileToken } from '@/lib/mobile-token';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const payload = verifyMobileToken(request.headers.get('authorization'));
  if (!payload) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const where =
    payload.loginType === 'warga' && payload.nik ? { pelaporNik: payload.nik } : {};

  const rows = await prisma.laporanWarga.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 40,
  });

  return NextResponse.json({
    success: true,
    data: rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
  });
}

export async function POST(request: Request) {
  const payload = verifyMobileToken(request.headers.get('authorization'));
  if (!payload) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const judul = String(body?.judul || '').trim();
    const isiLaporan = String(body?.isiLaporan || '').trim();
    if (!judul || !isiLaporan) {
      return NextResponse.json(
        { success: false, error: 'Judul dan uraian laporan wajib diisi.' },
        { status: 400 }
      );
    }

    const kodeTiket = `LPR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const created = await prisma.laporanWarga.create({
      data: {
        kodeTiket,
        pelaporNik: payload.nik || null,
        pelaporNama: String(body?.pelaporNama || payload.name),
        pelaporHp: body?.pelaporHp ? String(body.pelaporHp) : null,
        kategori: String(body?.kategori || 'Infrastruktur'),
        judul,
        isiLaporan,
        lokasi: body?.lokasi ? String(body.lokasi) : null,
        prioritas: String(body?.prioritas || 'Normal'),
        status: 'Menunggu',
      },
    });

    return NextResponse.json({ success: true, data: created });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
