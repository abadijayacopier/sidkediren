import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, parseAksesModul } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = requireMobileAuth(request);
  if ('error' in auth) return auth.error;
  const { user } = auth;

  if (user.loginType === 'warga' && user.nik) {
    const penduduk = await prisma.penduduk.findUnique({
      where: { nik: user.nik },
      include: { keluarga: true },
    });
    if (!penduduk || !penduduk.isHidup) {
      return NextResponse.json({ success: false, error: 'Akun warga tidak aktif.' }, { status: 401 });
    }
    return NextResponse.json({
      success: true,
      user: {
        name: penduduk.namaLengkap,
        role: 'Warga',
        loginType: 'warga',
        nik: penduduk.nik,
        noKk: penduduk.noKk,
        dusun: penduduk.keluarga?.dusun || '-',
        rt: penduduk.keluarga?.rt || '-',
        rw: penduduk.keluarga?.rw || '-',
        aksesModul: [],
      },
    });
  }

  const id = Number(user.sub);
  const dbUser = Number.isFinite(id)
    ? await prisma.pengguna.findUnique({
        where: { id },
        include: { wilayahDusun: true, wilayahRt: true },
      })
    : null;

  if (!dbUser || !dbUser.isActive) {
    return NextResponse.json({ success: false, error: 'Akun pengurus dinonaktifkan.' }, { status: 401 });
  }

  return NextResponse.json({
    success: true,
    user: {
      id: dbUser.id,
      name: dbUser.namaPetugas,
      username: dbUser.username,
      role: dbUser.peran,
      loginType: 'pengurus',
      dusun: dbUser.wilayahDusun?.nama || null,
      rt: dbUser.wilayahRt ? `RT ${dbUser.wilayahRt.rt}/RW ${dbUser.wilayahRt.rw}` : null,
      dusunAksesId: dbUser.dusunAksesId,
      rtAksesId: dbUser.rtAksesId,
      aksesModul: parseAksesModul(dbUser.aksesModul),
    },
  });
}
