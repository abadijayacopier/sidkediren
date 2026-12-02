import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, isSuperAdmin, isRtOrKadus, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = requireMobileAuth(request);
  if ('error' in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const unitKas = (searchParams.get('unitKas') || '').trim();
  const jenis = (searchParams.get('jenis') || '').trim();
  const where: any = {};
  if (unitKas && unitKas !== 'SEMUA') where.unitKas = unitKas;
  if (jenis && jenis !== 'SEMUA') where.jenis = jenis;

  const rows = await prisma.keuanganKas.findMany({
    where,
    orderBy: [{ tanggal: 'desc' }, { id: 'desc' }],
    take: 100,
  });

  let masuk = 0;
  let keluar = 0;
  const items = rows.map((r) => {
    const nominal = Number(r.nominal || 0);
    if (r.jenis === 'MASUK') masuk += nominal;
    else keluar += nominal;
    return {
      id: r.id,
      unitKas: r.unitKas,
      wilayahLabel: r.wilayahLabel,
      kodeRekening: r.kodeRekening,
      tahunAnggaran: r.tahunAnggaran,
      tanggal: r.tanggal.toISOString(),
      jenis: r.jenis,
      kategori: r.kategori,
      uraian: r.uraian,
      sumberDana: r.sumberDana,
      buktiRef: r.buktiRef,
      petugas: r.petugas,
      nominal,
    };
  });

  return NextResponse.json({
    success: true,
    summary: { masuk, keluar, saldo: masuk - keluar },
    items,
  });
}

export async function POST(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'keuangan' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    let unitKas = String(body?.unitKas || 'RT').trim().toUpperCase();

    // Strict RT unit lock if user is Ketua RT (non-superadmin)
    if (isRtOrKadus(user) && !isSuperAdmin(user) && unitKas !== 'RT') {
      return NextResponse.json(
        { success: false, error: 'Akun Ketua RT / Kasun hanya dapat mencatat transaksi pada Unit Kas RT.' },
        { status: 403 }
      );
    }

    const nominal = Number(body?.nominal || 0);
    const uraian = String(body?.uraian || '').trim();
    if (!uraian || nominal <= 0) {
      return NextResponse.json({ success: false, error: 'Uraian dan nominal lebih dari 0 wajib diisi.' }, { status: 400 });
    }

    const created = await prisma.keuanganKas.create({
      data: {
        unitKas,
        wilayahLabel: body?.wilayahLabel ? String(body.wilayahLabel).trim() : user.rt || user.dusun || null,
        kodeRekening: body?.kodeRekening ? String(body.kodeRekening).trim() : null,
        tahunAnggaran: Number(body?.tahunAnggaran || new Date().getFullYear()),
        tanggal: body?.tanggal ? new Date(body.tanggal) : new Date(),
        jenis: body?.jenis === 'KELUAR' ? 'KELUAR' : 'MASUK',
        kategori: String(body?.kategori || 'Operasional').trim(),
        uraian,
        nominal,
        sumberDana: body?.sumberDana ? String(body.sumberDana).trim() : null,
        buktiRef: body?.buktiRef ? String(body.buktiRef).trim() : null,
        petugas: user.name,
      },
    });
    await logMobileActivity(user, 'KEUANGAN', 'CREATE', `Catat kas ${unitKas} (${created.jenis}) Rp ${nominal}: ${uraian}`);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'keuangan' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const id = Number(body?.id);
    if (!id) return NextResponse.json({ success: false, error: 'ID transaksi wajib diisi.' }, { status: 400 });

    const existing = await prisma.keuanganKas.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ success: false, error: 'Transaksi tidak ditemukan.' }, { status: 404 });

    if (isRtOrKadus(user) && !isSuperAdmin(user) && existing.unitKas !== 'RT') {
      return NextResponse.json({ success: false, error: 'Ketua RT hanya dapat mengubah transaksi Kas RT.' }, { status: 403 });
    }

    const updated = await prisma.keuanganKas.update({
      where: { id },
      data: {
        ...(body?.unitKas ? { unitKas: String(body.unitKas).trim().toUpperCase() } : {}),
        ...(body?.jenis ? { jenis: body.jenis === 'KELUAR' ? 'KELUAR' : 'MASUK' } : {}),
        ...(body?.kategori ? { kategori: String(body.kategori).trim() } : {}),
        ...(body?.uraian ? { uraian: String(body.uraian).trim() } : {}),
        ...(body?.nominal !== undefined ? { nominal: Number(body.nominal) } : {}),
        ...(body?.wilayahLabel !== undefined ? { wilayahLabel: body.wilayahLabel || null } : {}),
        ...(body?.kodeRekening !== undefined ? { kodeRekening: body.kodeRekening || null } : {}),
      },
    });
    await logMobileActivity(user, 'KEUANGAN', 'UPDATE', `Perbarui transaksi kas #${id}`);
    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'keuangan' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get('id'));
  if (!id) return NextResponse.json({ success: false, error: 'ID wajib diisi.' }, { status: 400 });

  try {
    const existing = await prisma.keuanganKas.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ success: false, error: 'Transaksi tidak ditemukan.' }, { status: 404 });
    if (isRtOrKadus(user) && !isSuperAdmin(user) && existing.unitKas !== 'RT') {
      return NextResponse.json({ success: false, error: 'Ketua RT hanya dapat menghapus transaksi Kas RT.' }, { status: 403 });
    }
    await prisma.keuanganKas.delete({ where: { id } });
    await logMobileActivity(user, 'KEUANGAN', 'DELETE', `Hapus transaksi kas #${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
