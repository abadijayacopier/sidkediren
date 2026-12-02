import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 120) +
    '-' +
    Date.now().toString().slice(-4)
  );
}

export async function GET(request: Request) {
  const auth = requireMobileAuth(request);
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim();
  const isStaff = user.loginType === 'pengurus';

  const where: any = isStaff ? {} : { isPublished: true };
  if (q) {
    where.OR = [
      { judul: { contains: q, mode: 'insensitive' } },
      { kategori: { contains: q, mode: 'insensitive' } },
      { konten: { contains: q, mode: 'insensitive' } },
    ];
  }

  const rows = await prisma.berita.findMany({
    where,
    orderBy: { tanggal: 'desc' },
    take: 50,
  });

  return NextResponse.json({
    success: true,
    data: rows.map((b) => ({
      id: b.id,
      judul: b.judul,
      slug: b.slug,
      ringkasan: b.ringkasan,
      konten: b.konten,
      gambar: b.gambar,
      penulis: b.penulis || 'Admin Desa',
      kategori: b.kategori || 'Umum',
      isPublished: b.isPublished,
      tanggal: b.tanggal.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const judul = String(body?.judul || '').trim();
    const konten = String(body?.konten || '').trim();
    if (!judul || !konten) {
      return NextResponse.json({ success: false, error: 'Judul dan isi berita wajib diisi.' }, { status: 400 });
    }

    const created = await prisma.berita.create({
      data: {
        judul,
        slug: slugify(judul),
        ringkasan: body?.ringkasan ? String(body.ringkasan).trim() : konten.slice(0, 160),
        konten,
        kategori: String(body?.kategori || 'Kabar Desa').trim(),
        penulis: user.name,
        gambar: body?.gambar ? String(body.gambar).trim() : null,
        isPublished: body?.isPublished !== false,
      },
    });
    await logMobileActivity(user, 'BERITA', 'CREATE', `Terbitkan berita: ${judul}`);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const id = Number(body?.id);
    if (!id) return NextResponse.json({ success: false, error: 'ID berita wajib diisi.' }, { status: 400 });

    const updated = await prisma.berita.update({
      where: { id },
      data: {
        ...(body?.judul ? { judul: String(body.judul).trim() } : {}),
        ...(body?.ringkasan !== undefined ? { ringkasan: body.ringkasan } : {}),
        ...(body?.konten ? { konten: String(body.konten).trim() } : {}),
        ...(body?.kategori ? { kategori: String(body.kategori).trim() } : {}),
        ...(body?.gambar !== undefined ? { gambar: body.gambar || null } : {}),
        ...(body?.isPublished !== undefined ? { isPublished: Boolean(body.isPublished) } : {}),
      },
    });
    await logMobileActivity(user, 'BERITA', 'UPDATE', `Perbarui berita #${id}: ${updated.judul}`);
    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get('id'));
  if (!id) return NextResponse.json({ success: false, error: 'ID wajib diisi.' }, { status: 400 });

  try {
    await prisma.berita.delete({ where: { id } });
    await logMobileActivity(user, 'BERITA', 'DELETE', `Hapus berita #${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
