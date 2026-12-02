import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyMobileToken } from '@/lib/mobile-token';

export const dynamic = 'force-dynamic';

const BULAN_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export async function GET(request: Request) {
  const payload = verifyMobileToken(request.headers.get('authorization'));
  if (!payload) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const tahun = new Date().getFullYear();

  const [
    profil,
    totalPenduduk,
    totalLaki,
    totalPerempuan,
    totalKeluarga,
    pendingSurat,
    totalLaporan,
    beritaTerbaru,
    kasRows,
    apbdesRows,
  ] = await Promise.all([
    prisma.profilDesa.findFirst({ where: { id: 1 } }),
    prisma.penduduk.count({ where: { isHidup: true } }),
    prisma.penduduk.count({ where: { isHidup: true, jenisKelamin: 'L' } }),
    prisma.penduduk.count({ where: { isHidup: true, jenisKelamin: 'P' } }),
    prisma.keluarga.count(),
    prisma.permohonanSurat.count({ where: { status: 'Pending' } }),
    prisma.laporanWarga.count({ where: { status: { in: ['Menunggu', 'Diproses'] } } }),
    prisma.berita.findMany({
      where: { isPublished: true },
      orderBy: { tanggal: 'desc' },
      take: 5,
      select: { id: true, judul: true, slug: true, kategori: true, ringkasan: true, tanggal: true },
    }),
    prisma.keuanganKas.findMany({
      select: { jenis: true, nominal: true, unitKas: true, tanggal: true },
      orderBy: { tanggal: 'asc' },
    }),
    prisma.apbdesItem.findMany({
      where: { tahun },
      include: { kategori: { select: { jenis: true } } },
    }),
  ]);

  let kasMasuk = 0;
  let kasKeluar = 0;
  const unitSaldoMap: Record<string, number> = {};
  const now = new Date();
  const monthBuckets: { key: string; label: string; masuk: number; keluar: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthBuckets.push({ key, label: BULAN_SHORT[d.getMonth()], masuk: 0, keluar: 0 });
  }
  const bucketByKey = new Map(monthBuckets.map((b) => [b.key, b]));

  for (const k of kasRows) {
    const nom = Number(k.nominal || 0);
    const unit = k.unitKas || 'DESA';
    if (k.jenis === 'MASUK') {
      kasMasuk += nom;
      unitSaldoMap[unit] = (unitSaldoMap[unit] || 0) + nom;
    } else {
      kasKeluar += nom;
      unitSaldoMap[unit] = (unitSaldoMap[unit] || 0) - nom;
    }
    const dt = k.tanggal;
    if (dt) {
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      const bucket = bucketByKey.get(key);
      if (bucket) {
        if (k.jenis === 'MASUK') bucket.masuk += nom;
        else bucket.keluar += nom;
      }
    }
  }

  let apbdesPendapatan = 0;
  let apbdesBelanja = 0;
  let apbdesRealisasi = 0;
  for (const it of apbdesRows) {
    const ang = Number(it.anggaran || 0);
    const real = Number(it.realisasi || 0);
    if (it.kategori.jenis === 'PENDAPATAN') apbdesPendapatan += ang;
    if (it.kategori.jenis === 'BELANJA') {
      apbdesBelanja += ang;
      apbdesRealisasi += real;
    }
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
      kasMasuk,
      kasKeluar,
    },
    charts: {
      apbdes: {
        tahun,
        pendapatan: apbdesPendapatan,
        belanja: apbdesBelanja,
        realisasi: apbdesRealisasi,
      },
      demografi: {
        lakiLaki: totalLaki,
        perempuan: totalPerempuan,
      },
      kasBulanan: monthBuckets.map(({ label, masuk, keluar }) => ({ label, masuk, keluar })),
      kasPerUnit: Object.entries(unitSaldoMap).map(([unit, saldo]) => ({ unit, saldo })),
    },
    berita: beritaTerbaru.map((b) => ({ ...b, tanggal: b.tanggal.toISOString() })),
  });
}
