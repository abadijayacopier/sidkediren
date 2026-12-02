import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = requireMobileAuth(request);
  if ('error' in auth) return auth.error;

  const [dusunList, layers, totalPenduduk, totalKk] = await Promise.all([
    prisma.wilayahDusun.findMany({
      include: { rtRwList: true },
      orderBy: { nama: 'asc' },
    }),
    prisma.gisCustomLayer.findMany({ orderBy: { createdAt: 'desc' }, take: 50 }),
    prisma.penduduk.count({ where: { isHidup: true } }),
    prisma.keluarga.count(),
  ]);

  return NextResponse.json({
    success: true,
    stats: { totalPenduduk, totalKk, totalDusun: dusunList.length },
    dusunList: dusunList.map((d) => ({
      id: d.id,
      nama: d.nama,
      kepalaDusunNama: d.kepalaDusunNama,
      jumlahRt: d.rtRwList.length,
    })),
    layers: layers.map((l) => {
      let parsed: any = {};
      try {
        parsed = JSON.parse(l.data);
      } catch {}
      return {
        id: l.id,
        layerType: l.layerType,
        name: parsed.name || parsed.title || 'Titik Lokasi',
        category: parsed.category || 'Fasilitas Umum',
        lat: parsed.lat ?? parsed.position?.[0] ?? null,
        lng: parsed.lng ?? parsed.position?.[1] ?? null,
        description: parsed.description || '',
      };
    }),
  });
}

export async function POST(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'gis' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const name = String(body?.name || '').trim();
    const lat = Number(body?.lat);
    const lng = Number(body?.lng);
    if (!name || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      return NextResponse.json({ success: false, error: 'Nama lokasi, Latitude, dan Longitude wajib diisi.' }, { status: 400 });
    }

    const created = await prisma.gisCustomLayer.create({
      data: {
        layerType: 'MARKER',
        data: JSON.stringify({
          name,
          category: String(body?.category || 'Fasilitas Umum'),
          lat,
          lng,
          description: String(body?.description || ''),
        }),
      },
    });
    await logMobileActivity(user, 'GIS', 'CREATE', `Tambah marker peta GIS: ${name}`);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'gis' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const id = (searchParams.get('id') || '').trim();
  if (!id) return NextResponse.json({ success: false, error: 'ID marker wajib diisi.' }, { status: 400 });

  try {
    await prisma.gisCustomLayer.delete({ where: { id } });
    await logMobileActivity(user, 'GIS', 'DELETE', `Hapus marker peta GIS #${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
