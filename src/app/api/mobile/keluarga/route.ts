import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, hasModule, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = requireMobileAuth(request);
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const mine = searchParams.get('mine') === '1';
  const q = (searchParams.get('q') || '').trim();

  if (mine || user.loginType === 'warga') {
    if (!user.noKk) {
      return NextResponse.json({ success: true, data: [] });
    }
    const kk = await prisma.keluarga.findUnique({
      where: { noKk: user.noKk },
      include: {
        penduduk: {
          where: { isHidup: true },
          orderBy: { namaLengkap: 'asc' },
          select: {
            nik: true,
            namaLengkap: true,
            jenisKelamin: true,
            tempatLahir: true,
            tanggalLahir: true,
            agama: true,
            pendidikanTerakhir: true,
            pekerjaan: true,
            statusPerkawinan: true,
            statusDalamKeluarga: true,
          },
        },
      },
    });
    return NextResponse.json({ success: true, data: kk ? [kk] : [], keluarga: kk });
  }

  if (!hasModule(user, 'penduduk')) {
    return NextResponse.json({ success: false, error: 'Tidak memiliki izin modul kependudukan.' }, { status: 403 });
  }

  const where: any = {};
  if (q) {
    where.OR = [
      { noKk: { contains: q } },
      { dusun: { contains: q, mode: 'insensitive' } },
      { alamat: { contains: q, mode: 'insensitive' } },
      { penduduk: { some: { namaLengkap: { contains: q, mode: 'insensitive' } } } },
    ];
  }

  const rows = await prisma.keluarga.findMany({
    where,
    include: {
      penduduk: {
        where: { isHidup: true },
        orderBy: { namaLengkap: 'asc' },
        select: {
          nik: true,
          namaLengkap: true,
          jenisKelamin: true,
          tempatLahir: true,
          tanggalLahir: true,
          agama: true,
          pendidikanTerakhir: true,
          pekerjaan: true,
          statusPerkawinan: true,
          statusDalamKeluarga: true,
        },
      },
    },
    orderBy: { noKk: 'asc' },
    take: 60,
  });

  return NextResponse.json({ success: true, data: rows });
}

export async function POST(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'penduduk' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const noKk = String(body?.noKk || '').replace(/\D/g, '').slice(0, 16);
    const kepalaKeluargaNik = String(body?.kepalaKeluargaNik || '').replace(/\D/g, '').slice(0, 16);
    if (noKk.length !== 16 || kepalaKeluargaNik.length !== 16) {
      return NextResponse.json({ success: false, error: 'No KK dan NIK Kepala Keluarga harus 16 digit.' }, { status: 400 });
    }

    const created = await prisma.keluarga.create({
      data: {
        noKk,
        kepalaKeluargaNik,
        alamat: body?.alamat ? String(body.alamat).trim() : 'Desa Kediren',
        dusun: body?.dusun ? String(body.dusun).trim() : 'Kediren',
        rt: body?.rt ? String(body.rt).trim() : '01',
        rw: body?.rw ? String(body.rw).trim() : '01',
        kecamatan: 'Lembeyan',
        kabupaten: 'Magetan',
        provinsi: 'Jawa Timur',
      },
    });
    await logMobileActivity(user, 'PENDUDUK', 'CREATE', `Tambah Kartu Keluarga ${noKk}`);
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
    const noKk = String(body?.noKk || '').trim();
    if (!noKk) return NextResponse.json({ success: false, error: 'No KK wajib diisi.' }, { status: 400 });

    const updated = await prisma.keluarga.update({
      where: { noKk },
      data: {
        ...(body?.alamat !== undefined ? { alamat: body.alamat } : {}),
        ...(body?.dusun !== undefined ? { dusun: body.dusun } : {}),
        ...(body?.rt !== undefined ? { rt: body.rt } : {}),
        ...(body?.rw !== undefined ? { rw: body.rw } : {}),
        ...(body?.kepalaKeluargaNik ? { kepalaKeluargaNik: String(body.kepalaKeluargaNik).trim() } : {}),
      },
    });
    await logMobileActivity(user, 'PENDUDUK', 'UPDATE', `Perbarui Kartu Keluarga ${noKk}`);
    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'penduduk' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const noKk = (searchParams.get('noKk') || '').trim();
  if (!noKk) return NextResponse.json({ success: false, error: 'No KK wajib diisi.' }, { status: 400 });

  try {
    await prisma.keluarga.delete({ where: { noKk } });
    await logMobileActivity(user, 'PENDUDUK', 'DELETE', `Hapus Kartu Keluarga ${noKk}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
