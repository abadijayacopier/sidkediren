import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { requireMobileAuth, isRtOrKadus, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'penduduk' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim();
  const dusun = (searchParams.get('dusun') || '').trim();
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(50, Math.max(10, Number(searchParams.get('limit') || 30)));

  const where: any = { isHidup: true };
  if (q) {
    where.OR = [
      { nik: { contains: q } },
      { noKk: { contains: q } },
      { namaLengkap: { contains: q, mode: 'insensitive' } },
    ];
  }
  if (dusun) {
    where.keluarga = { dusun: { contains: dusun, mode: 'insensitive' } };
  } else if (isRtOrKadus(user) && user.dusun) {
    where.keluarga = { dusun: { contains: user.dusun, mode: 'insensitive' } };
  }

  const [total, rows] = await Promise.all([
    prisma.penduduk.count({ where }),
    prisma.penduduk.findMany({
      where,
      include: { keluarga: { select: { dusun: true, rt: true, rw: true, alamat: true } } },
      orderBy: { namaLengkap: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return NextResponse.json({
    success: true,
    meta: { total, page, limit },
    data: rows.map((p) => ({
      nik: p.nik,
      noKk: p.noKk,
      namaLengkap: p.namaLengkap,
      tempatLahir: p.tempatLahir,
      tanggalLahir: p.tanggalLahir ? p.tanggalLahir.toISOString().slice(0, 10) : null,
      jenisKelamin: p.jenisKelamin,
      agama: p.agama,
      pendidikanTerakhir: p.pendidikanTerakhir,
      pekerjaan: p.pekerjaan,
      statusPerkawinan: p.statusPerkawinan,
      statusDalamKeluarga: p.statusDalamKeluarga,
      statusRekam: p.statusRekam,
      hasPin: Boolean(p.pinHash),
      dusun: p.keluarga?.dusun || '-',
      rt: p.keluarga?.rt || '-',
      rw: p.keluarga?.rw || '-',
      alamat: p.keluarga?.alamat || '-',
    })),
  });
}

export async function POST(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'penduduk' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const nik = String(body?.nik || '').replace(/\D/g, '').slice(0, 16);
    const noKk = String(body?.noKk || '').replace(/\D/g, '').slice(0, 16);
    const namaLengkap = String(body?.namaLengkap || '').trim();

    if (nik.length !== 16 || noKk.length !== 16 || !namaLengkap) {
      return NextResponse.json(
        { success: false, error: 'NIK (16 digit), No KK (16 digit), dan Nama Lengkap wajib diisi.' },
        { status: 400 }
      );
    }

    // Ensure Keluarga exists
    await prisma.keluarga.upsert({
      where: { noKk },
      create: {
        noKk,
        kepalaKeluargaNik: nik,
        dusun: body?.dusun ? String(body.dusun).trim() : 'Kediren',
        rt: body?.rt ? String(body.rt).trim() : '01',
        rw: body?.rw ? String(body.rw).trim() : '01',
        alamat: body?.alamat ? String(body.alamat).trim() : 'Desa Kediren',
      },
      update: {},
    });

    const created = await prisma.penduduk.create({
      data: {
        nik,
        noKk,
        namaLengkap,
        tempatLahir: body?.tempatLahir ? String(body.tempatLahir).trim() : null,
        tanggalLahir: body?.tanggalLahir ? new Date(body.tanggalLahir) : null,
        jenisKelamin: body?.jenisKelamin === 'P' ? 'P' : 'L',
        agama: body?.agama ? String(body.agama).trim() : 'Islam',
        pendidikanTerakhir: body?.pendidikanTerakhir ? String(body.pendidikanTerakhir).trim() : null,
        pekerjaan: body?.pekerjaan ? String(body.pekerjaan).trim() : null,
        statusPerkawinan: body?.statusPerkawinan ? String(body.statusPerkawinan).trim() : 'Belum Kawin',
        statusDalamKeluarga: body?.statusDalamKeluarga ? String(body.statusDalamKeluarga).trim() : 'Anggota',
        isHidup: true,
        statusDasar: 'Hidup',
      },
    });

    await logMobileActivity(user, 'PENDUDUK', 'CREATE', `Tambah penduduk ${namaLengkap} (${nik})`);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'penduduk' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const nik = String(body?.nik || '').trim();
    if (!nik) return NextResponse.json({ success: false, error: 'NIK wajib diisi.' }, { status: 400 });

    const updated = await prisma.penduduk.update({
      where: { nik },
      data: {
        ...(body?.namaLengkap ? { namaLengkap: String(body.namaLengkap).trim() } : {}),
        ...(body?.tempatLahir !== undefined ? { tempatLahir: body.tempatLahir || null } : {}),
        ...(body?.tanggalLahir ? { tanggalLahir: new Date(body.tanggalLahir) } : {}),
        ...(body?.jenisKelamin ? { jenisKelamin: body.jenisKelamin === 'P' ? 'P' : 'L' } : {}),
        ...(body?.agama !== undefined ? { agama: body.agama || null } : {}),
        ...(body?.pekerjaan !== undefined ? { pekerjaan: body.pekerjaan || null } : {}),
        ...(body?.pendidikanTerakhir !== undefined ? { pendidikanTerakhir: body.pendidikanTerakhir || null } : {}),
        ...(body?.statusPerkawinan !== undefined ? { statusPerkawinan: body.statusPerkawinan || null } : {}),
        ...(body?.statusDalamKeluarga !== undefined ? { statusDalamKeluarga: body.statusDalamKeluarga || null } : {}),
      },
    });

    await logMobileActivity(user, 'PENDUDUK', 'UPDATE', `Perbarui data penduduk ${updated.namaLengkap} (${nik})`);
    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'penduduk' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const nik = String(body?.nik || '').trim();
    if (!nik) return NextResponse.json({ success: false, error: 'NIK wajib diisi.' }, { status: 400 });

    const customPin = String(body?.pin || '').trim();
    const generatedPin =
      customPin.length === 6
        ? customPin.toUpperCase()
        : String(Math.floor(100000 + Math.random() * 900000));

    const pinHash = await bcrypt.hash(generatedPin, 10);
    await prisma.penduduk.update({
      where: { nik },
      data: { pinHash },
    });

    await logMobileActivity(user, 'PENDUDUK', 'UPDATE', `Reset/Generate PIN akses warga NIK ${nik}`);
    return NextResponse.json({ success: true, nik, pin: generatedPin });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'penduduk' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const nik = (searchParams.get('nik') || '').trim();
  if (!nik) return NextResponse.json({ success: false, error: 'NIK wajib diisi.' }, { status: 400 });

  try {
    await prisma.penduduk.delete({ where: { nik } });
    await logMobileActivity(user, 'PENDUDUK', 'DELETE', `Hapus penduduk NIK ${nik}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
