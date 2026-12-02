import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = requireMobileAuth(request);
  if ('error' in auth) return auth.error;

  const rows = await prisma.potensi.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json({ success: true, data: rows });
}

export async function POST(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'potensi' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const judul = String(body?.judul || '').trim();
    if (!judul) return NextResponse.json({ success: false, error: 'Judul potensi/UMKM wajib diisi.' }, { status: 400 });

    const created = await prisma.potensi.create({
      data: {
        kategori: body?.kategori === 'WISATA' ? 'WISATA' : 'UMKM',
        judul,
        deskripsi: body?.deskripsi ? String(body.deskripsi).trim() : null,
        lokasi: body?.lokasi ? String(body.lokasi).trim() : 'Desa Kediren',
        harga: body?.harga ? String(body.harga).trim() : null,
        mapsUrl: body?.mapsUrl ? String(body.mapsUrl).trim() : null,
        gambar: body?.gambar ? String(body.gambar).trim() : null,
        isBestSeller: Boolean(body?.isBestSeller),
      },
    });
    await logMobileActivity(user, 'POTENSI', 'CREATE', `Tambah ${created.kategori}: ${judul}`);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'potensi' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const id = Number(body?.id);
    if (!id) return NextResponse.json({ success: false, error: 'ID wajib diisi.' }, { status: 400 });

    const updated = await prisma.potensi.update({
      where: { id },
      data: {
        ...(body?.kategori ? { kategori: body.kategori === 'WISATA' ? 'WISATA' : 'UMKM' } : {}),
        ...(body?.judul ? { judul: String(body.judul).trim() } : {}),
        ...(body?.deskripsi !== undefined ? { deskripsi: body.deskripsi } : {}),
        ...(body?.lokasi !== undefined ? { lokasi: body.lokasi } : {}),
        ...(body?.harga !== undefined ? { harga: body.harga } : {}),
        ...(body?.mapsUrl !== undefined ? { mapsUrl: body.mapsUrl } : {}),
        ...(body?.isBestSeller !== undefined ? { isBestSeller: Boolean(body.isBestSeller) } : {}),
      },
    });
    await logMobileActivity(user, 'POTENSI', 'UPDATE', `Perbarui potensi #${id}`);
    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'potensi' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get('id'));
  if (!id) return NextResponse.json({ success: false, error: 'ID wajib diisi.' }, { status: 400 });

  try {
    await prisma.potensi.delete({ where: { id } });
    await logMobileActivity(user, 'POTENSI', 'DELETE', `Hapus potensi/UMKM #${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
