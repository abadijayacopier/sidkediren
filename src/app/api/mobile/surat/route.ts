import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, hasModule, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = requireMobileAuth(request);
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const isStaff = user.loginType === 'pengurus';

  const [templates, permohonan, klasifikasiList] = await Promise.all([
    prisma.masterSurat.findMany({
      where: isStaff ? {} : { isActive: true },
      include: { klasifikasi: { select: { id: true, kode: true, nama: true } } },
      orderBy: { namaSurat: 'asc' },
    }),
    prisma.permohonanSurat.findMany({
      where: user.loginType === 'warga' && user.nik ? { nikPemohon: user.nik } : {},
      include: {
        masterSurat: { select: { id: true, namaSurat: true, kodeSurat: true } },
        penduduk: { select: { namaLengkap: true, nik: true } },
      },
      orderBy: { tanggalAjuan: 'desc' },
      take: 80,
    }),
    prisma.klasifikasiSurat.findMany({
      orderBy: { kode: 'asc' },
    }),
  ]);

  return NextResponse.json({
    success: true,
    templates: templates.map((t) => ({
      id: t.id,
      kodeSurat: t.kodeSurat,
      namaSurat: t.namaSurat,
      klasifikasiId: t.klasifikasiId,
      klasifikasiNama: t.klasifikasi?.nama || '-',
      klasifikasiKode: t.klasifikasi?.kode || '-',
      formatNomor: t.formatNomor,
      formSchema: t.formSchema,
      templateContent: t.templateContent,
      isActive: t.isActive,
    })),
    klasifikasiList,
    permohonan: permohonan.map((p) => ({
      id: p.id,
      nikPemohon: p.nikPemohon,
      masterSuratId: p.masterSuratId,
      status: p.status,
      keperluan: p.keperluan,
      metaData: p.metaData,
      keteranganBatal: p.keteranganBatal,
      tanggalAjuan: p.tanggalAjuan.toISOString(),
      namaSurat: p.masterSurat.namaSurat,
      kodeSurat: p.masterSurat.kodeSurat,
      pemohon: p.penduduk.namaLengkap,
    })),
  });
}

export async function POST(request: Request) {
  const auth = requireMobileAuth(request);
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const masterSuratId = Number(body?.masterSuratId);
    const keperluan = String(body?.keperluan || '').trim();
    const rawMeta = body?.metaData;

    let nikPemohon = user.nik || '';
    if (user.loginType === 'pengurus') {
      if (!hasModule(user, 'surat')) {
        return NextResponse.json({ success: false, error: 'Tidak memiliki izin modul surat.' }, { status: 403 });
      }
      nikPemohon = String(body?.nikPemohon || '').trim();
    }

    if (!nikPemohon || !masterSuratId || !keperluan) {
      return NextResponse.json(
        { success: false, error: 'NIK pemohon, jenis surat, dan keperluan wajib diisi.' },
        { status: 400 }
      );
    }

    const penduduk = await prisma.penduduk.findUnique({ where: { nik: nikPemohon } });
    if (!penduduk) {
      return NextResponse.json({ success: false, error: 'NIK pemohon tidak ditemukan di data penduduk.' }, { status: 404 });
    }

    const metaObj =
      typeof rawMeta === 'object' && rawMeta !== null
        ? { ...rawMeta, keperluan, sumber: 'Flutter Android' }
        : { keperluan, sumber: 'Flutter Android' };

    const created = await prisma.permohonanSurat.create({
      data: {
        nikPemohon,
        masterSuratId,
        keperluan,
        metaData: JSON.stringify(metaObj),
        status: 'Pending',
      },
    });

    await logMobileActivity(user, 'SURAT', 'CREATE', `Pengajuan surat baru oleh ${penduduk.namaLengkap} (${keperluan})`);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
