import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = requireMobileAuth(request);
  if ('error' in auth) return auth.error;

  const dusunList = await prisma.wilayahDusun.findMany({
    include: {
      rtRwList: { orderBy: [{ rw: 'asc' }, { rt: 'asc' }] },
    },
    orderBy: { nama: 'asc' },
  });

  return NextResponse.json({ success: true, data: dusunList });
}

export async function POST(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'penduduk' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const type = body?.type === 'rt' ? 'rt' : 'dusun';

    if (type === 'rt') {
      const dusunId = Number(body?.dusunId);
      const rt = String(body?.rt || '').trim();
      const rw = String(body?.rw || '').trim();
      if (!dusunId || !rt || !rw) {
        return NextResponse.json({ success: false, error: 'Dusun, RT, dan RW wajib diisi.' }, { status: 400 });
      }
      const created = await prisma.wilayahRt.create({
        data: {
          dusunId,
          rt,
          rw,
          ketuaRtNama: body?.ketuaRtNama ? String(body.ketuaRtNama).trim() : null,
          ketuaRtNik: body?.ketuaRtNik ? String(body.ketuaRtNik).trim() : null,
        },
      });
      await logMobileActivity(user, 'WILAYAH', 'CREATE', `Tambah RT ${rt}/RW ${rw}`);
      return NextResponse.json({ success: true, data: created }, { status: 201 });
    }

    const nama = String(body?.nama || '').trim();
    if (!nama) return NextResponse.json({ success: false, error: 'Nama dusun wajib diisi.' }, { status: 400 });

    const created = await prisma.wilayahDusun.create({
      data: {
        nama,
        kepalaDusunNama: body?.kepalaDusunNama ? String(body.kepalaDusunNama).trim() : null,
        kepalaDusunNik: body?.kepalaDusunNik ? String(body.kepalaDusunNik).trim() : null,
      },
    });
    await logMobileActivity(user, 'WILAYAH', 'CREATE', `Tambah Dusun ${nama}`);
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
  const type = searchParams.get('type') === 'rt' ? 'rt' : 'dusun';
  const id = Number(searchParams.get('id'));
  if (!id) return NextResponse.json({ success: false, error: 'ID wajib diisi.' }, { status: 400 });

  try {
    if (type === 'rt') {
      await prisma.wilayahRt.delete({ where: { id } });
      await logMobileActivity(user, 'WILAYAH', 'DELETE', `Hapus wilayah RT #${id}`);
    } else {
      await prisma.wilayahDusun.delete({ where: { id } });
      await logMobileActivity(user, 'WILAYAH', 'DELETE', `Hapus wilayah Dusun #${id}`);
    }
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
