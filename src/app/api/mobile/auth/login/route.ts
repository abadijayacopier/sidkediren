import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { signMobileToken } from '@/lib/mobile-token';
import { parseAksesModul } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const mode = body?.mode === 'warga' ? 'warga' : 'pengurus';

    if (mode === 'warga') {
      const nik = String(body?.nik || '').trim();
      const pin = String(body?.pin || '').trim();
      if (!nik || !pin) {
        return NextResponse.json({ success: false, error: 'NIK dan PIN wajib diisi.' }, { status: 400 });
      }

      const penduduk = await prisma.penduduk.findUnique({
        where: { nik },
        include: { keluarga: true },
      });

      if (!penduduk || !penduduk.isHidup || !penduduk.pinHash) {
        return NextResponse.json(
          { success: false, error: 'NIK tidak ditemukan atau PIN belum diaktifkan oleh desa.' },
          { status: 401 }
        );
      }

      const valid = await bcrypt.compare(pin, penduduk.pinHash);
      if (!valid) {
        return NextResponse.json({ success: false, error: 'PIN salah.' }, { status: 401 });
      }

      const token = signMobileToken({
        sub: penduduk.nik,
        name: penduduk.namaLengkap,
        role: 'Warga',
        loginType: 'warga',
        nik: penduduk.nik,
        noKk: penduduk.noKk,
        dusun: penduduk.keluarga?.dusun || null,
        rt: penduduk.keluarga?.rt || null,
        rw: penduduk.keluarga?.rw || null,
        aksesModul: [],
      });

      return NextResponse.json({
        success: true,
        token,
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

    // Pengurus / RT / Kaur / Admin login
    const username = String(body?.username || '').trim();
    const password = String(body?.password || '').trim();
    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: 'Username dan password wajib diisi.' },
        { status: 400 }
      );
    }

    const user = await prisma.pengguna.findUnique({
      where: { username },
      include: { wilayahDusun: true, wilayahRt: true },
    });

    if (!user || !user.isActive) {
      return NextResponse.json(
        { success: false, error: 'Akun pengurus tidak ditemukan atau nonaktif.' },
        { status: 401 }
      );
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return NextResponse.json({ success: false, error: 'Password salah.' }, { status: 401 });
    }

    await prisma.pengguna
      .update({ where: { id: user.id }, data: { lastLogin: new Date() } })
      .catch(() => {});

    const aksesModul = parseAksesModul(user.aksesModul);

    const token = signMobileToken({
      sub: String(user.id),
      name: user.namaPetugas,
      username: user.username,
      role: user.peran,
      loginType: 'pengurus',
      dusun: user.wilayahDusun?.nama || null,
      rt: user.wilayahRt ? `RT ${user.wilayahRt.rt}/RW ${user.wilayahRt.rw}` : null,
      dusunAksesId: user.dusunAksesId,
      rtAksesId: user.rtAksesId,
      aksesModul,
    });

    return NextResponse.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.namaPetugas,
        username: user.username,
        role: user.peran,
        loginType: 'pengurus',
        dusun: user.wilayahDusun?.nama || null,
        rt: user.wilayahRt ? `RT ${user.wilayahRt.rt}/RW ${user.wilayahRt.rw}` : null,
        dusunAksesId: user.dusunAksesId,
        rtAksesId: user.rtAksesId,
        aksesModul,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal memproses login.' },
      { status: 500 }
    );
  }
}
