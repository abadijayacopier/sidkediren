import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'surat' });
  if ('error' in auth) return auth.error;

  const rows = await prisma.suratMasuk.findMany({
    include: { klasifikasi: { select: { id: true, kode: true, nama: true } } },
    orderBy: { tanggalDiterima: 'desc' },
    take: 80,
  });

  return NextResponse.json({
    success: true,
    data: rows.map((r) => ({
      id: r.id,
      nomorSurat: r.nomorSurat,
      tanggalSurat: r.tanggalSurat.toISOString(),
      tanggalDiterima: r.tanggalDiterima.toISOString(),
      pengirim: r.pengirim,
      perihal: r.perihal,
      klasifikasiId: r.klasifikasiId,
      klasifikasiNama: r.klasifikasi?.nama || 'Umum',
      fileScan: r.fileScan,
      disposisiKepada: r.disposisiKepada,
      catatanDisposisi: r.catatanDisposisi,
      statusDisposisi: r.statusDisposisi,
    })),
  });
}

export async function POST(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'surat' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const nomorSurat = String(body?.nomorSurat || '').trim();
    const pengirim = String(body?.pengirim || '').trim();
    const perihal = String(body?.perihal || '').trim();
    if (!nomorSurat || !pengirim || !perihal) {
      return NextResponse.json({ success: false, error: 'Nomor surat, pengirim, dan perihal wajib diisi.' }, { status: 400 });
    }

    const created = await prisma.suratMasuk.create({
      data: {
        nomorSurat,
        tanggalSurat: body?.tanggalSurat ? new Date(body.tanggalSurat) : new Date(),
        pengirim,
        perihal,
        klasifikasiId: body?.klasifikasiId ? Number(body.klasifikasiId) : null,
        fileScan: body?.fileScan ? String(body.fileScan) : null,
        disposisiKepada: body?.disposisiKepada ? String(body.disposisiKepada).trim() : null,
        catatanDisposisi: body?.catatanDisposisi ? String(body.catatanDisposisi).trim() : null,
        statusDisposisi: body?.statusDisposisi ? String(body.statusDisposisi) : 'Belum Diproses',
      },
    });

    await logMobileActivity(user, 'SURAT', 'CREATE', `Registrasi surat masuk ${nomorSurat} dari ${pengirim}`);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'surat' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const id = Number(body?.id);
    if (!id) return NextResponse.json({ success: false, error: 'ID surat masuk wajib diisi.' }, { status: 400 });

    const updated = await prisma.suratMasuk.update({
      where: { id },
      data: {
        ...(body?.nomorSurat ? { nomorSurat: String(body.nomorSurat).trim() } : {}),
        ...(body?.pengirim ? { pengirim: String(body.pengirim).trim() } : {}),
        ...(body?.perihal ? { perihal: String(body.perihal).trim() } : {}),
        ...(body?.disposisiKepada !== undefined ? { disposisiKepada: body.disposisiKepada || null } : {}),
        ...(body?.catatanDisposisi !== undefined ? { catatanDisposisi: body.catatanDisposisi || null } : {}),
        ...(body?.statusDisposisi ? { statusDisposisi: String(body.statusDisposisi) } : {}),
      },
    });
    await logMobileActivity(user, 'SURAT', 'UPDATE', `Disposisi surat masuk #${id} → ${updated.statusDisposisi}`);
    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'surat' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get('id'));
  if (!id) return NextResponse.json({ success: false, error: 'ID wajib diisi.' }, { status: 400 });

  try {
    await prisma.suratMasuk.delete({ where: { id } });
    await logMobileActivity(user, 'SURAT', 'DELETE', `Hapus surat masuk #${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
