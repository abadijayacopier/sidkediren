import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { requireMobileAuth, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const auth = requireMobileAuth(request, { wargaOnly: true });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const oldPin = String(body?.oldPin || '').trim();
    const newPin = String(body?.newPin || '').trim();

    if (!oldPin || newPin.length !== 6) {
      return NextResponse.json(
        { success: false, error: 'PIN lama wajib diisi dan PIN baru harus tepat 6 karakter.' },
        { status: 400 }
      );
    }

    const penduduk = await prisma.penduduk.findUnique({ where: { nik: user.nik! } });
    if (!penduduk || !penduduk.pinHash) {
      return NextResponse.json({ success: false, error: 'Akun warga tidak ditemukan.' }, { status: 404 });
    }

    const valid = await bcrypt.compare(oldPin, penduduk.pinHash);
    if (!valid) {
      return NextResponse.json({ success: false, error: 'PIN lama salah.' }, { status: 400 });
    }

    const pinHash = await bcrypt.hash(newPin, 10);
    await prisma.penduduk.update({
      where: { nik: user.nik! },
      data: { pinHash },
    });

    await logMobileActivity(user, 'PENGGUNA', 'UPDATE', `Warga ${user.name} memperbarui PIN akses`);
    return NextResponse.json({ success: true, message: 'PIN akses berhasil diperbarui.' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Gagal mengubah PIN.' }, { status: 500 });
  }
}
