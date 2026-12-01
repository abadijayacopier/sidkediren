import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyMobileToken } from '@/lib/mobile-token';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const payload = verifyMobileToken(request.headers.get('authorization'));
  if (!payload) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const [
    profil,
    totalPenduduk,
    totalKeluarga,
    pendingSurat,
    totalLaporan,
    beritaTerbaru,
    kasRows,
  ] = await Promise.all([
    prisma.profilDesa.findFirst({ where: { id: 1 } }),
    prisma.penduduk.count({ where: { isHidup: true } }),
    prisma.keluarga.count(),
    prisma.permohonanSurat.count({ where: { status: 'Pending' } }),
    prisma.laporanWarga.count({ where: { status: { in: ['Menunggu', 'Diproses'] } } }),
    prisma.berita.findMany({
      where: { isPublished: true },
      orderBy: { tanggal: 'desc' },
      take: 5,
      select: { id: true, judul: true, slug: true, kategori: true, ringkasan: true, tanggal: true },
    }),
    prisma.keuanganKas.findMany({ select: { jenis: true, nominal: true } }),
  ]);

  let kasMasuk = 0;
  let kasKeluar = 0;
  for (const k of kasRows) {
    if (k.jenis === 'MASUK') kasMasuk += Number(k.nominal || 0);
    else kasKeluar += Number(k.nominal || 0);
  }

  return NextResponse.json({
    success: true,
    user: payload,
    desa: {
      namaDesa: profil?.namaDesa || 'Desa Kediren',
      kecamatan: profil?.kecamatan || 'Lembeyan',
      kabupaten: profil?.kabupaten || 'Magetan',
      telepon: profil?.telepon || '085655620979',
    },
    stats: {
      totalPenduduk,
      totalKeluarga,
      pendingSurat,
      laporanAktif: totalLaporan,
      saldoKas: kasMasuk - kasKeluar,
    },
    berita: beritaTerbaru.map((b) => ({ ...b, tanggal: b.tanggal.toISOString() })),
  });
}
