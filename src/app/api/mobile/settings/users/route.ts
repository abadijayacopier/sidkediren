import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { requireMobileAuth, parseAksesModul, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'pengaturan' });
  if ('error' in auth) return auth.error;

  const [users, dusunList] = await Promise.all([
    prisma.pengguna.findMany({
      include: { wilayahDusun: true, wilayahRt: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.wilayahDusun.findMany({
      include: { rtRwList: true },
      orderBy: { nama: 'asc' },
    }),
  ]);

  return NextResponse.json({
    success: true,
    dusunList,
    data: users.map((u) => ({
      id: u.id,
      username: u.username,
      namaPetugas: u.namaPetugas,
      peran: u.peran,
      aksesModul: parseAksesModul(u.aksesModul),
      isActive: u.isActive,
      dusunAksesId: u.dusunAksesId,
      rtAksesId: u.rtAksesId,
      dusunNama: u.wilayahDusun?.nama || null,
      rtLabel: u.wilayahRt ? `RT ${u.wilayahRt.rt}/RW ${u.wilayahRt.rw}` : null,
      lastLogin: u.lastLogin ? u.lastLogin.toISOString() : null,
    })),
  });
}

export async function POST(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'pengaturan' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const username = String(body?.username || '').trim().toLowerCase();
    const namaPetugas = String(body?.namaPetugas || '').trim();
    const password = String(body?.password || '').trim();
    const peran = String(body?.peran || 'Kaur Umum').trim();

    if (!username || !namaPetugas || password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Username, Nama Petugas, dan Password (min 6 karakter) wajib diisi.' },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const aksesModul = Array.isArray(body?.aksesModul) ? JSON.stringify(body.aksesModul) : '[]';

    const created = await prisma.pengguna.create({
      data: {
        username,
        namaPetugas,
        passwordHash,
        peran,
        aksesModul,
        isActive: body?.isActive !== false,
        dusunAksesId: body?.dusunAksesId ? Number(body.dusunAksesId) : null,
        rtAksesId: body?.rtAksesId ? Number(body.rtAksesId) : null,
      },
    });
    await logMobileActivity(user, 'PENGGUNA', 'CREATE', `Buat akun pengurus ${username} (${peran})`);
    return NextResponse.json({ success: true, data: { id: created.id, username: created.username } }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'pengaturan' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const id = Number(body?.id);
    if (!id) return NextResponse.json({ success: false, error: 'ID pengguna wajib diisi.' }, { status: 400 });

    const data: any = {
      ...(body?.namaPetugas ? { namaPetugas: String(body.namaPetugas).trim() } : {}),
      ...(body?.peran ? { peran: String(body.peran).trim() } : {}),
      ...(body?.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
      ...(Array.isArray(body?.aksesModul) ? { aksesModul: JSON.stringify(body.aksesModul) } : {}),
      ...(body?.dusunAksesId !== undefined ? { dusunAksesId: body.dusunAksesId ? Number(body.dusunAksesId) : null } : {}),
      ...(body?.rtAksesId !== undefined ? { rtAksesId: body.rtAksesId ? Number(body.rtAksesId) : null } : {}),
    };
    if (body?.password && String(body.password).trim().length >= 6) {
      data.passwordHash = await bcrypt.hash(String(body.password).trim(), 10);
    }

    const updated = await prisma.pengguna.update({ where: { id }, data });
    await logMobileActivity(user, 'PENGGUNA', 'UPDATE', `Perbarui akun ${updated.username} (${updated.peran})`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = requireMobileAuth(request, { adminOnly: true });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get('id'));
  if (!id) return NextResponse.json({ success: false, error: 'ID wajib diisi.' }, { status: 400 });
  if (String(id) === user.sub) {
    return NextResponse.json({ success: false, error: 'Tidak dapat menghapus akun yang sedang aktif.' }, { status: 400 });
  }

  try {
    await prisma.pengguna.delete({ where: { id } });
    await logMobileActivity(user, 'PENGGUNA', 'DELETE', `Hapus akun pengguna #${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
