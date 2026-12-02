import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = requireMobileAuth(request);
  if ('error' in auth) return auth.error;

  const [profil, struktur] = await Promise.all([
    prisma.profilDesa.findFirst(),
    prisma.jabatan.findMany({
      include: { perangkatDesa: { where: { isActive: true } } },
      orderBy: [{ level: 'asc' }, { urutan: 'asc' }],
    }),
  ]);

  return NextResponse.json({
    success: true,
    profil,
    struktur: struktur.map((j) => ({
      id: j.id,
      namaJabatan: j.namaJabatan,
      kategori: j.kategori,
      level: j.level,
      urutan: j.urutan,
      perangkatId: j.perangkatDesa[0]?.id || null,
      namaPejabat: j.perangkatDesa[0]?.nama || '-',
      nikPejabat: j.perangkatDesa[0]?.nik || '',
    })),
  });
}

export async function PUT(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'pengaturan' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();

    // Update Struktur Perangkat
    if (body?.entity === 'struktur') {
      const namaJabatan = String(body?.namaJabatan || '').trim();
      const namaPejabat = String(body?.namaPejabat || '').trim();
      const nikPejabat = String(body?.nikPejabat || '0000000000000000').trim();
      const kategori = String(body?.kategori || 'PEMERINTAH');
      const level = Number(body?.level || 3);

      if (body?.jabatanId) {
        const jid = Number(body.jabatanId);
        await prisma.jabatan.update({
          where: { id: jid },
          data: {
            ...(namaJabatan ? { namaJabatan } : {}),
            kategori,
            level,
          },
        });
        if (body?.perangkatId) {
          await prisma.perangkatDesa.update({
            where: { id: Number(body.perangkatId) },
            data: { nama: namaPejabat, nik: nikPejabat },
          });
        } else if (namaPejabat) {
          await prisma.perangkatDesa.create({
            data: { jabatanId: jid, nama: namaPejabat, nik: nikPejabat, isActive: true },
          });
        }
      } else {
        if (!namaJabatan) return NextResponse.json({ success: false, error: 'Nama jabatan wajib diisi.' }, { status: 400 });
        const jab = await prisma.jabatan.create({
          data: { namaJabatan, kategori, level, urutan: level },
        });
        if (namaPejabat) {
          await prisma.perangkatDesa.create({
            data: { jabatanId: jab.id, nama: namaPejabat, nik: nikPejabat, isActive: true },
          });
        }
      }
      await logMobileActivity(user, 'PENGATURAN', 'UPDATE', `Perbarui struktur organisasi: ${namaJabatan}`);
      return NextResponse.json({ success: true });
    }

    // Update Profil Desa & Kop Surat
    const existing = await prisma.profilDesa.findFirst();
    const data: any = {
      namaDesa: String(body?.namaDesa || existing?.namaDesa || 'Kediren').trim(),
      kodeDesa: body?.kodeDesa ?? existing?.kodeDesa,
      kecamatan: body?.kecamatan ?? existing?.kecamatan ?? 'Lembeyan',
      kabupaten: body?.kabupaten ?? existing?.kabupaten ?? 'Magetan',
      provinsi: body?.provinsi ?? existing?.provinsi ?? 'Jawa Timur',
      alamat: body?.alamat ?? existing?.alamat,
      kodePos: body?.kodePos ?? existing?.kodePos,
      telepon: body?.telepon ?? existing?.telepon,
      email: body?.email ?? existing?.email,
      website: body?.website ?? existing?.website,
      namaKepalaDesa: body?.namaKepalaDesa ?? existing?.namaKepalaDesa,
      nipKepalaDesa: body?.nipKepalaDesa ?? existing?.nipKepalaDesa,
      visi: body?.visi ?? existing?.visi,
      misi: body?.misi ?? existing?.misi,
      sejarah: body?.sejarah ?? existing?.sejarah,
      runningText: body?.runningText ?? existing?.runningText,
      heroTitle: body?.heroTitle ?? existing?.heroTitle,
      heroSubtitle: body?.heroSubtitle ?? existing?.heroSubtitle,
      instagram: body?.instagram ?? existing?.instagram,
      facebook: body?.facebook ?? existing?.facebook,
    };

    const saved = existing
      ? await prisma.profilDesa.update({ where: { id: existing.id }, data })
      : await prisma.profilDesa.create({ data: { id: 1, ...data } });

    await logMobileActivity(user, 'PENGATURAN', 'UPDATE', `Perbarui Identitas & Profil Desa ${saved.namaDesa}`);
    return NextResponse.json({ success: true, data: saved });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'pengaturan' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(request.url);
  const jabatanId = Number(searchParams.get('jabatanId'));
  if (!jabatanId) return NextResponse.json({ success: false, error: 'ID jabatan wajib diisi.' }, { status: 400 });

  try {
    await prisma.perangkatDesa.deleteMany({ where: { jabatanId } });
    await prisma.jabatan.delete({ where: { id: jabatanId } });
    await logMobileActivity(user, 'PENGATURAN', 'DELETE', `Hapus jabatan struktur #${jabatanId}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
