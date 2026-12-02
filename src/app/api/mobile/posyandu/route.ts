import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = requireMobileAuth(request);
  if ('error' in auth) return auth.error;

  const [posyanduList, jadwalList, balitaList, kaderList] = await Promise.all([
    prisma.posyandu.findMany({ orderBy: { nama: 'asc' } }),
    prisma.jadwalPosyandu.findMany({
      include: { posyandu: true, kader: true },
      orderBy: { tanggal: 'desc' },
      take: 40,
    }),
    prisma.balitaKms.findMany({
      include: {
        posyandu: true,
        pengukuran: { orderBy: { tanggalUkur: 'desc' }, take: 5 },
      },
      orderBy: { nama: 'asc' },
      take: 60,
    }),
    prisma.kaderPkk.findMany({ where: { isActive: true }, orderBy: { nama: 'asc' } }),
  ]);

  return NextResponse.json({
    success: true,
    posyanduList,
    kaderList,
    jadwalList: jadwalList.map((j) => ({
      id: j.id,
      posyanduId: j.posyanduId,
      posyanduNama: j.posyandu.nama,
      dusun: j.posyandu.dusun,
      kaderId: j.kaderId,
      kaderNama: j.kader.nama,
      tanggal: j.tanggal.toISOString().slice(0, 10),
      waktu: j.waktu,
      sasaran: j.sasaran,
    })),
    balitaList: balitaList.map((b) => ({
      id: b.id,
      nik: b.nik,
      posyanduId: b.posyanduId,
      posyanduNama: b.posyandu.nama,
      nama: b.nama,
      namaIbu: b.namaIbu,
      jenisKelamin: b.jenisKelamin,
      usiaBulan: b.usiaBulan,
      beratBadan: b.beratBadan,
      tinggiBadan: b.tinggiBadan,
      statusGizi: b.statusGizi,
      pengukuran: b.pengukuran.map((u) => ({
        id: u.id,
        tanggalUkur: u.tanggalUkur.toISOString().slice(0, 10),
        usiaBulan: u.usiaBulan,
        beratBadan: u.beratBadan,
        tinggiBadan: u.tinggiBadan,
        statusGizi: u.statusGizi,
      })),
    })),
  });
}

export async function POST(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'posyandu' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const entity = String(body?.entity || 'jadwal');

    if (entity === 'posyandu') {
      const nama = String(body?.nama || '').trim();
      const dusun = String(body?.dusun || '').trim();
      if (!nama || !dusun) return NextResponse.json({ success: false, error: 'Nama Posyandu & Dusun wajib diisi.' }, { status: 400 });
      const created = await prisma.posyandu.create({ data: { nama, dusun } });
      await logMobileActivity(user, 'POSYANDU', 'CREATE', `Tambah Posyandu ${nama} (${dusun})`);
      return NextResponse.json({ success: true, data: created }, { status: 201 });
    }

    if (entity === 'balita') {
      const nama = String(body?.nama || '').trim();
      const namaIbu = String(body?.namaIbu || '').trim();
      let posyanduId = Number(body?.posyanduId || 0);
      if (!posyanduId) {
        const first = await prisma.posyandu.findFirst();
        if (!first) return NextResponse.json({ success: false, error: 'Buat master Posyandu terlebih dahulu.' }, { status: 400 });
        posyanduId = first.id;
      }
      if (!nama || !namaIbu) return NextResponse.json({ success: false, error: 'Nama Balita & Nama Ibu wajib diisi.' }, { status: 400 });

      const created = await prisma.balitaKms.create({
        data: {
          nik: body?.nik ? String(body.nik).trim() : null,
          posyanduId,
          nama,
          namaIbu,
          jenisKelamin: body?.jenisKelamin === 'P' ? 'P' : 'L',
          usiaBulan: Number(body?.usiaBulan || 12),
          beratBadan: Number(body?.beratBadan || 8.5),
          tinggiBadan: Number(body?.tinggiBadan || 72),
          statusGizi: String(body?.statusGizi || 'Gizi Baik'),
        },
      });
      await logMobileActivity(user, 'POSYANDU', 'CREATE', `Tambah data Balita e-KMS: ${nama}`);
      return NextResponse.json({ success: true, data: created }, { status: 201 });
    }

    if (entity === 'pengukuran') {
      const balitaId = Number(body?.balitaId);
      const usiaBulan = Number(body?.usiaBulan || 0);
      const beratBadan = Number(body?.beratBadan || 0);
      const tinggiBadan = Number(body?.tinggiBadan || 0);
      const statusGizi = String(body?.statusGizi || 'Gizi Baik');
      if (!balitaId || beratBadan <= 0) {
        return NextResponse.json({ success: false, error: 'Balita dan berat badan wajib diisi.' }, { status: 400 });
      }
      const created = await prisma.kmsPengukuran.create({
        data: {
          balitaId,
          tanggalUkur: body?.tanggalUkur ? new Date(body.tanggalUkur) : new Date(),
          usiaBulan,
          beratBadan,
          tinggiBadan,
          statusGizi,
          keterangan: body?.keterangan ? String(body.keterangan) : null,
          petugas: user.name,
        },
      });
      await prisma.balitaKms.update({
        where: { id: balitaId },
        data: { usiaBulan, beratBadan, tinggiBadan, statusGizi },
      });
      await logMobileActivity(user, 'POSYANDU', 'CREATE', `Catat timbang e-KMS Balita #${balitaId}`);
      return NextResponse.json({ success: true, data: created }, { status: 201 });
    }

    // Default: jadwal
    let posyanduId = Number(body?.posyanduId || 0);
    let kaderId = Number(body?.kaderId || 0);
    if (!posyanduId) {
      const p = await prisma.posyandu.findFirst();
      if (!p) return NextResponse.json({ success: false, error: 'Belum ada data Posyandu.' }, { status: 400 });
      posyanduId = p.id;
    }
    if (!kaderId) {
      const k = await prisma.kaderPkk.findFirst();
      if (!k) return NextResponse.json({ success: false, error: 'Belum ada data Kader PKK.' }, { status: 400 });
      kaderId = k.id;
    }
    const created = await prisma.jadwalPosyandu.create({
      data: {
        posyanduId,
        kaderId,
        tanggal: body?.tanggal ? new Date(body.tanggal) : new Date(),
        waktu: String(body?.waktu || '08:00 - 11:00 WIB'),
        sasaran: String(body?.sasaran || 'Balita & Ibu Hamil'),
      },
    });
    await logMobileActivity(user, 'POSYANDU', 'CREATE', `Tambah jadwal Posyandu`);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'posyandu' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const entity = searchParams.get('entity') || 'jadwal';
  const id = Number(searchParams.get('id'));
  if (!id) return NextResponse.json({ success: false, error: 'ID wajib diisi.' }, { status: 400 });

  try {
    if (entity === 'balita') await prisma.balitaKms.delete({ where: { id } });
    else if (entity === 'posyandu') await prisma.posyandu.delete({ where: { id } });
    else await prisma.jadwalPosyandu.delete({ where: { id } });
    await logMobileActivity(user, 'POSYANDU', 'DELETE', `Hapus ${entity} #${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
