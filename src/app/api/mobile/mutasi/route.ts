import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'penduduk' });
  if ('error' in auth) return auth.error;

  const rows = await prisma.mutasi.findMany({
    include: { penduduk: { select: { namaLengkap: true, noKk: true } } },
    orderBy: { tanggalMutasi: 'desc' },
    take: 60,
  });

  return NextResponse.json({
    success: true,
    data: rows.map((m) => ({
      id: m.id,
      nik: m.nik,
      namaLengkap: m.penduduk?.namaLengkap || '-',
      noKk: m.penduduk?.noKk || '-',
      jenisMutasi: m.jenisMutasi,
      tanggalMutasi: m.tanggalMutasi.toISOString().slice(0, 10),
      keterangan: m.keterangan,
      petugasInput: m.petugasInput,
    })),
  });
}

export async function POST(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'penduduk' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const nik = String(body?.nik || '').trim();
    const jenisMutasi = String(body?.jenisMutasi || '').trim();
    if (!nik || !jenisMutasi) {
      return NextResponse.json({ success: false, error: 'NIK dan Jenis Mutasi wajib diisi.' }, { status: 400 });
    }

    const created = await prisma.mutasi.create({
      data: {
        nik,
        jenisMutasi,
        tanggalMutasi: body?.tanggalMutasi ? new Date(body.tanggalMutasi) : new Date(),
        keterangan: body?.keterangan ? String(body.keterangan).trim() : null,
        petugasInput: user.name,
      },
    });

    if (jenisMutasi.toUpperCase().includes('KEMATIAN') || jenisMutasi.toUpperCase().includes('MENINGGAL')) {
      await prisma.penduduk.update({
        where: { nik },
        data: { isHidup: false, statusDasar: 'Meninggal' },
      }).catch(() => {});
    } else if (jenisMutasi.toUpperCase().includes('KELUAR')) {
      await prisma.penduduk.update({
        where: { nik },
        data: { isHidup: false, statusDasar: 'Pindah' },
      }).catch(() => {});
    }

    await logMobileActivity(user, 'PENDUDUK', 'CREATE', `Catat mutasi ${jenisMutasi} untuk NIK ${nik}`);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'penduduk' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get('id'));
  if (!id) return NextResponse.json({ success: false, error: 'ID wajib diisi.' }, { status: 400 });

  try {
    await prisma.mutasi.delete({ where: { id } });
    await logMobileActivity(user, 'PENDUDUK', 'DELETE', `Hapus catatan mutasi #${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
