import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, hasModule, logMobileActivity, validateImageDataUrl } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = requireMobileAuth(request);
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const status = (searchParams.get('status') || '').trim();
  const q = (searchParams.get('q') || '').trim();

  const where: any = {};
  if (user.loginType === 'warga' && user.nik) {
    where.pelaporNik = user.nik;
  }
  if (status && status !== 'Semua') {
    where.status = status;
  }
  if (q) {
    where.OR = [
      { kodeTiket: { contains: q, mode: 'insensitive' } },
      { judul: { contains: q, mode: 'insensitive' } },
      { kategori: { contains: q, mode: 'insensitive' } },
      { pelaporNama: { contains: q, mode: 'insensitive' } },
    ];
  }

  const rows = await prisma.laporanWarga.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 60,
  });

  return NextResponse.json({
    success: true,
    data: rows.map((r) => ({
      id: r.id,
      kodeTiket: r.kodeTiket,
      pelaporNama: r.pelaporNama,
      pelaporNik: r.pelaporNik,
      pelaporHp: r.pelaporHp,
      kategori: r.kategori,
      judul: r.judul,
      isiLaporan: r.isiLaporan,
      lokasi: r.lokasi,
      dusun: r.dusun,
      rt: r.rt,
      fotoBukti: r.fotoBukti,
      prioritas: r.prioritas,
      status: r.status,
      tanggapanAdmin: r.tanggapanAdmin,
      ditanganiOleh: r.ditanganiOleh,
      createdAt: r.createdAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  const auth = requireMobileAuth(request);
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const judul = String(body?.judul || '').trim();
    const isiLaporan = String(body?.isiLaporan || '').trim();
    const kategori = String(body?.kategori || 'Infrastruktur').trim();

    if (!judul || !isiLaporan) {
      return NextResponse.json(
        { success: false, error: 'Judul dan uraian laporan wajib diisi.' },
        { status: 400 }
      );
    }

    const fotoCheck = validateImageDataUrl(body?.fotoBukti);
    if (!fotoCheck.ok) {
      return NextResponse.json({ success: false, error: fotoCheck.error }, { status: 400 });
    }
    const fotoBukti = fotoCheck.value;
    const lat = typeof body?.latitude === 'number' && Number.isFinite(body.latitude) ? body.latitude : null;
    const lng = typeof body?.longitude === 'number' && Number.isFinite(body.longitude) ? body.longitude : null;
    const rawLokasi = body?.lokasi ? String(body.lokasi).trim() : '';
    const gpsTag = lat !== null && lng !== null ? `GPS: ${lat.toFixed(6)}, ${lng.toFixed(6)}` : '';
    const combinedLokasi =
      rawLokasi && gpsTag && !rawLokasi.includes('GPS:')
        ? `${rawLokasi} (${gpsTag})`.slice(0, 200)
        : (rawLokasi || gpsTag || null);

    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    const kodeTiket = `LPR-${year}-${rand}`;

    const created = await prisma.laporanWarga.create({
      data: {
        kodeTiket,
        pelaporNama: String(body?.pelaporNama || user.name || 'Warga Android').trim(),
        pelaporNik: user.nik || null,
        pelaporHp: body?.pelaporHp ? String(body.pelaporHp).trim() : null,
        kategori,
        judul,
        isiLaporan,
        lokasi: combinedLokasi,
        dusun: body?.dusun ? String(body.dusun).trim() : user.dusun || null,
        rt: body?.rt ? String(body.rt).trim() : user.rt || null,
        fotoBukti,
        prioritas: String(body?.prioritas || 'Normal'),
        status: 'Menunggu',
      },
    });

    await logMobileActivity(user, 'LAPOR', 'CREATE', `Kirim laporan ${kodeTiket}: ${judul}`);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'lapor' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const id = Number(body?.id);
    if (!id) return NextResponse.json({ success: false, error: 'ID laporan wajib diisi.' }, { status: 400 });

    const updated = await prisma.laporanWarga.update({
      where: { id },
      data: {
        ...(body?.status ? { status: String(body.status) } : {}),
        ...(body?.prioritas ? { prioritas: String(body.prioritas) } : {}),
        ...(body?.tanggapanAdmin !== undefined ? { tanggapanAdmin: String(body.tanggapanAdmin || '') } : {}),
        ditanganiOleh: user.name,
      },
    });

    await logMobileActivity(user, 'LAPOR', 'UPDATE', `Tanggapi laporan ${updated.kodeTiket} → ${updated.status}`);
    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = requireMobileAuth(request);
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get('id'));
  if (!id) return NextResponse.json({ success: false, error: 'ID wajib diisi.' }, { status: 400 });

  try {
    const existing = await prisma.laporanWarga.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ success: false, error: 'Laporan tidak ditemukan.' }, { status: 404 });

    if (user.loginType === 'warga') {
      if (existing.pelaporNik !== user.nik || existing.status !== 'Menunggu') {
        return NextResponse.json({ success: false, error: 'Hanya dapat membatalkan laporan sendiri yang Menunggu.' }, { status: 403 });
      }
    } else if (!hasModule(user, 'lapor')) {
      return NextResponse.json({ success: false, error: 'Tidak memiliki izin menghapus laporan.' }, { status: 403 });
    }

    await prisma.laporanWarga.delete({ where: { id } });
    await logMobileActivity(user, 'LAPOR', 'DELETE', `Hapus laporan ${existing.kodeTiket}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
