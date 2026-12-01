import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyMobileToken } from '@/lib/mobile-token';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const payload = verifyMobileToken(request.headers.get('authorization'));
  if (!payload) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const rows = await prisma.keuanganKas.findMany({
    orderBy: [{ tanggal: 'desc' }, { id: 'desc' }],
    take: 50,
  });

  let masuk = 0;
  let keluar = 0;
  const items = rows.map((r) => {
    const nominal = Number(r.nominal || 0);
    if (r.jenis === 'MASUK') masuk += nominal;
    else keluar += nominal;
    return {
      id: r.id,
      unitKas: r.unitKas,
      wilayahLabel: r.wilayahLabel,
      kodeRekening: r.kodeRekening,
      tanggal: r.tanggal.toISOString(),
      jenis: r.jenis,
      kategori: r.kategori,
      uraian: r.uraian,
      nominal,
    };
  });

  return NextResponse.json({
    success: true,
    summary: { masuk, keluar, saldo: masuk - keluar },
    items,
  });
}

export async function POST(request: Request) {
  const payload = verifyMobileToken(request.headers.get('authorization'));
  if (!payload || payload.loginType !== 'pengurus') {
    return NextResponse.json(
      { success: false, error: 'Hanya Pengurus/RT/Kaur yang dapat mencatat transaksi kas.' },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const created = await prisma.keuanganKas.create({
      data: {
        unitKas: String(body?.unitKas || 'RT'),
        wilayahLabel: body?.wilayahLabel ? String(body.wilayahLabel) : null,
        kodeRekening: body?.kodeRekening ? String(body.kodeRekening) : null,
        jenis: body?.jenis === 'KELUAR' ? 'KELUAR' : 'MASUK',
        kategori: String(body?.kategori || 'Operasional'),
        uraian: String(body?.uraian || 'Transaksi Kas'),
        nominal: Number(body?.nominal || 0),
        petugas: payload.name,
      },
    });
    return NextResponse.json({ success: true, data: created });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
