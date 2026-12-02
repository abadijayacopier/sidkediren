import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { requireMobileAuth, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const oldPassword = String(body?.oldPassword || '');
    const newPassword = String(body?.newPassword || '');

    if (!oldPassword || newPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password lama wajib diisi dan password baru minimal 6 karakter.' },
        { status: 400 }
      );
    }

    const id = Number(user.sub);
    const dbUser = await prisma.pengguna.findUnique({ where: { id } });
    if (!dbUser) {
      return NextResponse.json({ success: false, error: 'Akun pengurus tidak ditemukan.' }, { status: 404 });
    }

    const valid = await bcrypt.compare(oldPassword, dbUser.passwordHash);
    if (!valid) {
      return NextResponse.json({ success: false, error: 'Password lama salah.' }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.pengguna.update({
      where: { id },
      data: { passwordHash },
    });

    await logMobileActivity(user, 'PENGGUNA', 'UPDATE', `Pengurus ${user.name} mengganti password akun`);
    return NextResponse.json({ success: true, message: 'Password akun berhasil diperbarui.' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Gagal mengganti password.' }, { status: 500 });
  }
}
