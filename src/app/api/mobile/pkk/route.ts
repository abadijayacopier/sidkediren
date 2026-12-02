import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = requireMobileAuth(request);
  if ('error' in auth) return auth.error;

  const [kaderList, kegiatanList, dasawismaList] = await Promise.all([
    prisma.kaderPkk.findMany({ orderBy: { nama: 'asc' } }),
    prisma.kegiatanPkk.findMany({
      include: { kader: { select: { nama: true } } },
      orderBy: { tanggal: 'desc' },
      take: 50,
    }),
    prisma.dasawismaKelompok.findMany({
      include: { _count: { select: { keluarga: true } } },
      orderBy: { nama: 'asc' },
    }),
  ]);

  return NextResponse.json({
    success: true,
    kaderList,
    kegiatanList: kegiatanList.map((k) => ({
      id: k.id,
      nama: k.nama,
      kategori: k.kategori,
      subKategori: k.subKategori,
      tanggal: k.tanggal.toISOString().slice(0, 10),
      lokasi: k.lokasi,
      kaderNama: k.kader?.nama || '-',
      deskripsi: k.deskripsi,
      jumlahHadir: k.jumlahHadir,
      sumberDana: k.sumberDana,
    })),
    dasawismaList: dasawismaList.map((d) => ({
      id: d.id,
      nama: d.nama,
      dusun: d.dusun,
      rt: d.rt,
      rw: d.rw,
      ketua: d.ketua,
      jumlahKk: d.jumlahKk || d._count.keluarga,
      airBersih: d.airBersih,
      jamban: d.jamban,
      sampah: d.sampah,
      kebunGizi: d.kebunGizi,
    })),
  });
}

export async function POST(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'pkk' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const entity = String(body?.entity || 'kegiatan');

    if (entity === 'kader') {
      const nik = String(body?.nik || '').trim();
      const nama = String(body?.nama || '').trim();
      if (!nik || !nama) return NextResponse.json({ success: false, error: 'NIK & Nama Kader wajib diisi.' }, { status: 400 });
      const created = await prisma.kaderPkk.create({
        data: {
          nik,
          nama,
          jabatan: String(body?.jabatan || 'Anggota PKK').trim(),
          areaTugas: String(body?.areaTugas || 'Desa Kediren').trim(),
          kontak: body?.kontak ? String(body.kontak).trim() : null,
        },
      });
      await logMobileActivity(user, 'PKK', 'CREATE', `Tambah Kader PKK: ${nama}`);
      return NextResponse.json({ success: true, data: created }, { status: 201 });
    }

    if (entity === 'dasawisma') {
      const nama = String(body?.nama || '').trim();
      const dusun = String(body?.dusun || '').trim();
      const ketua = String(body?.ketua || '').trim();
      if (!nama || !dusun || !ketua) {
        return NextResponse.json({ success: false, error: 'Nama Kelompok, Dusun & Ketua wajib diisi.' }, { status: 400 });
      }
      const created = await prisma.dasawismaKelompok.create({
        data: {
          nama,
          dusun,
          rt: Number(body?.rt || 1),
          rw: Number(body?.rw || 1),
          ketua,
          jumlahKk: Number(body?.jumlahKk || 0),
          airBersih: String(body?.airBersih || 'PDAM'),
        },
      });
      await logMobileActivity(user, 'PKK', 'CREATE', `Tambah Kelompok Dasawisma: ${nama}`);
      return NextResponse.json({ success: true, data: created }, { status: 201 });
    }

    const nama = String(body?.nama || '').trim();
    if (!nama) return NextResponse.json({ success: false, error: 'Nama kegiatan PKK wajib diisi.' }, { status: 400 });
    const created = await prisma.kegiatanPkk.create({
      data: {
        nama,
        kategori: String(body?.kategori || 'Pokja I'),
        subKategori: String(body?.subKategori || 'Pembinaan'),
        tanggal: body?.tanggal ? new Date(body.tanggal) : new Date(),
        lokasi: String(body?.lokasi || 'Balai Desa Kediren'),
        deskripsi: body?.deskripsi ? String(body.deskripsi).trim() : null,
        jumlahHadir: Number(body?.jumlahHadir || 0),
        sumberDana: String(body?.sumberDana || 'Swadaya'),
      },
    });
    await logMobileActivity(user, 'PKK', 'CREATE', `Tambah Kegiatan PKK: ${nama}`);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'pkk' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const entity = searchParams.get('entity') || 'kegiatan';
  const id = Number(searchParams.get('id'));
  if (!id) return NextResponse.json({ success: false, error: 'ID wajib diisi.' }, { status: 400 });

  try {
    if (entity === 'kader') await prisma.kaderPkk.delete({ where: { id } });
    else if (entity === 'dasawisma') await prisma.dasawismaKelompok.delete({ where: { id } });
    else await prisma.kegiatanPkk.delete({ where: { id } });
    await logMobileActivity(user, 'PKK', 'DELETE', `Hapus ${entity} PKK #${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
