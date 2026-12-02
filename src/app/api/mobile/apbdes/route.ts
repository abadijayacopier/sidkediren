import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = requireMobileAuth(request);
  if ('error' in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const tahun = Number(searchParams.get('tahun') || new Date().getFullYear());

  const [categories, items, programs] = await Promise.all([
    prisma.apbdesKategori.findMany({ orderBy: { id: 'asc' } }),
    prisma.apbdesItem.findMany({
      where: { tahun },
      include: { kategori: true },
      orderBy: { id: 'desc' },
    }),
    prisma.programKerja.findMany({
      where: { tahun },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  let totalPendapatan = 0;
  let totalBelanja = 0;
  let totalRealisasi = 0;
  for (const it of items) {
    const ang = Number(it.anggaran || 0);
    const real = Number(it.realisasi || 0);
    if (it.kategori.jenis === 'PENDAPATAN') totalPendapatan += ang;
    if (it.kategori.jenis === 'BELANJA') {
      totalBelanja += ang;
      totalRealisasi += real;
    }
  }

  return NextResponse.json({
    success: true,
    tahun,
    summary: { totalPendapatan, totalBelanja, totalRealisasi },
    categories,
    items: items.map((i) => ({
      id: i.id,
      tahun: i.tahun,
      status: i.status,
      kategoriId: i.kategoriId,
      namaKategori: i.kategori.namaKategori,
      jenis: i.kategori.jenis,
      namaItem: i.namaItem,
      anggaran: Number(i.anggaran),
      realisasi: Number(i.realisasi),
      sumberDana: i.sumberDana,
      kodeRekening: i.kodeRekening,
      keterangan: i.keterangan,
    })),
    programs: programs.map((p) => ({
      id: p.id,
      tahun: p.tahun,
      namaProgram: p.namaProgram,
      deskripsi: p.deskripsi,
      lokasi: p.lokasi,
      anggaran: Number(p.anggaran),
      sumberDana: p.sumberDana,
      status: p.status,
    })),
  });
}

export async function POST(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'transparansi' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const entity = body?.entity === 'program' ? 'program' : 'item';
    const tahun = Number(body?.tahun || new Date().getFullYear());

    if (entity === 'program') {
      const namaProgram = String(body?.namaProgram || '').trim();
      if (!namaProgram) return NextResponse.json({ success: false, error: 'Nama program wajib diisi.' }, { status: 400 });
      const created = await prisma.programKerja.create({
        data: {
          tahun,
          namaProgram,
          deskripsi: body?.deskripsi ? String(body.deskripsi).trim() : null,
          lokasi: body?.lokasi ? String(body.lokasi).trim() : null,
          anggaran: Number(body?.anggaran || 0),
          sumberDana: body?.sumberDana ? String(body.sumberDana).trim() : 'Dana Desa',
          status: String(body?.status || 'Rencana'),
        },
      });
      await logMobileActivity(user, 'APBDES', 'CREATE', `Tambah Program Kerja: ${namaProgram}`);
      return NextResponse.json({ success: true, data: created }, { status: 201 });
    }

    const namaItem = String(body?.namaItem || '').trim();
    if (!namaItem) return NextResponse.json({ success: false, error: 'Nama uraian APBDes wajib diisi.' }, { status: 400 });

    let kategoriId = Number(body?.kategoriId || 0);
    if (!kategoriId) {
      const jenis = body?.jenis === 'PENDAPATAN' ? 'PENDAPATAN' : body?.jenis === 'PEMBIAYAAN' ? 'PEMBIAYAAN' : 'BELANJA';
      let cat = await prisma.apbdesKategori.findFirst({ where: { jenis } });
      if (!cat) {
        cat = await prisma.apbdesKategori.create({
          data: { namaKategori: jenis === 'PENDAPATAN' ? 'Pendapatan Desa' : 'Belanja Desa', jenis },
        });
      }
      kategoriId = cat.id;
    }

    const created = await prisma.apbdesItem.create({
      data: {
        tahun,
        status: String(body?.status || 'MURNI'),
        kategoriId,
        namaItem,
        anggaran: Number(body?.anggaran || 0),
        realisasi: Number(body?.realisasi || 0),
        sumberDana: body?.sumberDana ? String(body.sumberDana).trim() : 'Dana Desa',
        kodeRekening: body?.kodeRekening ? String(body.kodeRekening).trim() : null,
        keterangan: body?.keterangan ? String(body.keterangan).trim() : null,
      },
    });
    await logMobileActivity(user, 'APBDES', 'CREATE', `Tambah pos APBDes ${tahun}: ${namaItem}`);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'transparansi' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const id = Number(body?.id);
    if (!id) return NextResponse.json({ success: false, error: 'ID wajib diisi.' }, { status: 400 });

    if (body?.entity === 'program') {
      const updated = await prisma.programKerja.update({
        where: { id },
        data: {
          ...(body?.namaProgram ? { namaProgram: String(body.namaProgram).trim() } : {}),
          ...(body?.lokasi !== undefined ? { lokasi: body.lokasi } : {}),
          ...(body?.anggaran !== undefined ? { anggaran: Number(body.anggaran) } : {}),
          ...(body?.status ? { status: String(body.status) } : {}),
        },
      });
      await logMobileActivity(user, 'APBDES', 'UPDATE', `Perbarui Program Kerja #${id}`);
      return NextResponse.json({ success: true, data: updated });
    }

    const updated = await prisma.apbdesItem.update({
      where: { id },
      data: {
        ...(body?.namaItem ? { namaItem: String(body.namaItem).trim() } : {}),
        ...(body?.anggaran !== undefined ? { anggaran: Number(body.anggaran) } : {}),
        ...(body?.realisasi !== undefined ? { realisasi: Number(body.realisasi) } : {}),
        ...(body?.sumberDana !== undefined ? { sumberDana: body.sumberDana } : {}),
      },
    });
    await logMobileActivity(user, 'APBDES', 'UPDATE', `Perbarui pos APBDes #${id}`);
    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'transparansi' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const entity = searchParams.get('entity') === 'program' ? 'program' : 'item';
  const id = Number(searchParams.get('id'));
  if (!id) return NextResponse.json({ success: false, error: 'ID wajib diisi.' }, { status: 400 });

  try {
    if (entity === 'program') {
      await prisma.programKerja.delete({ where: { id } });
    } else {
      await prisma.apbdesItem.delete({ where: { id } });
    }
    await logMobileActivity(user, 'APBDES', 'DELETE', `Hapus ${entity} APBDes #${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
