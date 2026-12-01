import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyMobileToken } from '@/lib/mobile-token';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const payload = verifyMobileToken(request.headers.get('authorization'));
  if (!payload) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const [templates, permohonan] = await Promise.all([
    prisma.masterSurat.findMany({
      where: { isActive: true },
      select: { id: true, kodeSurat: true, namaSurat: true },
      orderBy: { namaSurat: 'asc' },
    }),
    prisma.permohonanSurat.findMany({
      where: payload.loginType === 'warga' && payload.nik ? { nikPemohon: payload.nik } : {},
      include: {
        masterSurat: { select: { namaSurat: true, kodeSurat: true } },
        penduduk: { select: { namaLengkap: true, nik: true } },
      },
      orderBy: { tanggalAjuan: 'desc' },
      take: 40,
    }),
  ]);

  return NextResponse.json({
    success: true,
    templates,
    permohonan: permohonan.map((p) => ({
      id: p.id,
      status: p.status,
      keperluan: p.keperluan,
      tanggalAjuan: p.tanggalAjuan.toISOString(),
      namaSurat: p.masterSurat.namaSurat,
      pemohon: p.penduduk.namaLengkap,
    })),
  });
}

export async function POST(request: Request) {
  const payload = verifyMobileToken(request.headers.get('authorization'));
  if (!payload || !payload.nik) {
    return NextResponse.json(
      { success: false, error: 'Pengajuan surat mandiri khusus akun Warga.' },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const masterSuratId = Number(body?.masterSuratId);
    const keperluan = String(body?.keperluan || '').trim();
    if (!masterSuratId || !keperluan) {
      return NextResponse.json(
        { success: false, error: 'Pilih jenis surat dan isi keperluan.' },
        { status: 400 }
      );
    }

    const created = await prisma.permohonanSurat.create({
      data: {
        nikPemohon: payload.nik,
        masterSuratId,
        keperluan,
        metaData: JSON.stringify({ keperluan, sumber: 'Flutter Android' }),
        status: 'Pending',
      },
    });

    return NextResponse.json({ success: true, data: created });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
