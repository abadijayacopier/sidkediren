import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, hasModule, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

function toRomanMonth(month: number): string {
  const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  return romans[month - 1] || 'I';
}

export async function GET(request: Request) {
  const auth = requireMobileAuth(request);
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim();

  const where: any = {};
  if (user.loginType === 'warga' && user.nik) {
    where.nikPemohon = user.nik;
  }
  if (q) {
    where.OR = [
      { nomorSurat: { contains: q, mode: 'insensitive' } },
      { penduduk: { namaLengkap: { contains: q, mode: 'insensitive' } } },
      { masterSurat: { namaSurat: { contains: q, mode: 'insensitive' } } },
    ];
  }

  const rows = await prisma.riwayatSurat.findMany({
    where,
    include: {
      masterSurat: { select: { id: true, kodeSurat: true, namaSurat: true } },
      penduduk: { select: { nik: true, namaLengkap: true } },
    },
    orderBy: { tanggalSurat: 'desc' },
    take: 80,
  });

  return NextResponse.json({
    success: true,
    data: rows.map((r) => ({
      id: r.id,
      nikPemohon: r.nikPemohon,
      namaPemohon: r.penduduk.namaLengkap,
      masterSuratId: r.masterSuratId,
      namaSurat: r.masterSurat.namaSurat,
      kodeSurat: r.masterSurat.kodeSurat,
      nomorSurat: r.nomorSurat,
      tanggalSurat: r.tanggalSurat.toISOString(),
      statusSurat: r.statusSurat,
      keterangan: r.keterangan,
      metaData: r.metaData,
      qrCodeData: r.qrCodeData,
    })),
  });
}

export async function POST(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'surat' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const nikPemohon = String(body?.nikPemohon || '').trim();
    const masterSuratId = Number(body?.masterSuratId);
    const keterangan = String(body?.keterangan || body?.keperluan || '').trim();
    const metaData =
      typeof body?.metaData === 'string'
        ? body.metaData
        : JSON.stringify(body?.metaData || { keperluan: keterangan, sumber: 'Flutter Android Pengurus' });

    if (!nikPemohon || !masterSuratId) {
      return NextResponse.json({ success: false, error: 'NIK pemohon dan jenis surat wajib diisi.' }, { status: 400 });
    }

    const [penduduk, master] = await Promise.all([
      prisma.penduduk.findUnique({ where: { nik: nikPemohon } }),
      prisma.masterSurat.findUnique({ where: { id: masterSuratId }, include: { klasifikasi: true } }),
    ]);

    if (!penduduk) return NextResponse.json({ success: false, error: 'Penduduk dengan NIK tersebut tidak ditemukan.' }, { status: 404 });
    if (!master) return NextResponse.json({ success: false, error: 'Template surat tidak ditemukan.' }, { status: 404 });

    const now = new Date();
    const year = now.getFullYear();
    const countYear = await prisma.riwayatSurat.count({
      where: { tanggalSurat: { gte: new Date(year, 0, 1), lt: new Date(year + 1, 0, 1) } },
    });
    const seq = String(countYear + 1).padStart(3, '0');
    const kodeKlas = master.klasifikasi?.kode || master.kodeSurat;
    const nomorSurat = String(body?.nomorSurat || '').trim() ||
      (master.formatNomor || '{KODE}/{NO}/403.05.08/{BLN}/{THN}')
        .replace(/\{KODE\}/g, kodeKlas)
        .replace(/\{NO\}/g, seq)
        .replace(/\{BLN\}/g, toRomanMonth(now.getMonth() + 1))
        .replace(/\{THN\}/g, String(year));

    const created = await prisma.riwayatSurat.create({
      data: {
        nikPemohon,
        masterSuratId,
        nomorSurat,
        tanggalSurat: now,
        statusSurat: 'Selesai',
        keterangan,
        metaData,
      },
    });

    await logMobileActivity(user, 'SURAT', 'CREATE', `Terbitkan surat ${nomorSurat} (${master.namaSurat}) untuk ${penduduk.namaLengkap}`);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
