import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'surat' });
  if ('error' in auth) return auth.error;

  const [items, klasifikasi] = await Promise.all([
    prisma.masterSurat.findMany({
      include: { klasifikasi: true },
      orderBy: { namaSurat: 'asc' },
    }),
    prisma.klasifikasiSurat.findMany({ orderBy: { kode: 'asc' } }),
  ]);

  return NextResponse.json({ success: true, data: items, klasifikasi });
}

export async function POST(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'surat' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();

    // Support 1-click seed 14 surat nasional
    if (body?.action === 'seed') {
      const baseKlas = await prisma.klasifikasiSurat.upsert({
        where: { kode: '470' },
        create: { kode: '470', nama: 'Kependudukan & Pelayanan Umum' },
        update: {},
      });
      const presets = [
        ['SKTM', 'Surat Keterangan Tidak Mampu (SKTM)'],
        ['SKD', 'Surat Keterangan Domisili'],
        ['SKU', 'Surat Keterangan Usaha (SKU)'],
        ['SKCK', 'Surat Pengantar SKCK'],
        ['SKL', 'Surat Keterangan Kelahiran'],
        ['SKM', 'Surat Keterangan Kematian'],
        ['SKP', 'Surat Keterangan Pindah'],
        ['SKBM', 'Surat Keterangan Belum Menikah'],
        ['SKNA', 'Surat Pengantar Nikah (N1-N4)'],
        ['SKK', 'Surat Keterangan Kehilangan'],
        ['SKPH', 'Surat Keterangan Penghasilan Orang Tua'],
        ['SKB', 'Surat Keterangan Beda Nama / Identitas'],
        ['SKAW', 'Surat Keterangan Ahli Waris'],
        ['SPRT', 'Surat Pengantar RT / RW'],
      ];
      let count = 0;
      for (const [kode, nama] of presets) {
        await prisma.masterSurat.upsert({
          where: { kodeSurat: kode },
          create: {
            kodeSurat: kode,
            namaSurat: nama,
            klasifikasiId: baseKlas.id,
            formatNomor: '470/{NO}/403.05.08/{BLN}/{THN}',
            formSchema: JSON.stringify([
              { id: 1, name: 'keperluan', label: 'Keperluan Surat', type: 'textarea', required: true },
            ]),
            isActive: true,
          },
          update: { isActive: true },
        });
        count++;
      }
      await logMobileActivity(user, 'SURAT', 'CREATE', `Sinkronisasi ${count} template surat standar nasional`);
      return NextResponse.json({ success: true, seeded: count });
    }

    const kodeSurat = String(body?.kodeSurat || '').trim().toUpperCase();
    const namaSurat = String(body?.namaSurat || '').trim();
    if (!kodeSurat || !namaSurat) {
      return NextResponse.json({ success: false, error: 'Kode surat dan nama surat wajib diisi.' }, { status: 400 });
    }

    let klasifikasiId = Number(body?.klasifikasiId || 0);
    if (!klasifikasiId) {
      const firstKlas = await prisma.klasifikasiSurat.findFirst();
      if (firstKlas) {
        klasifikasiId = firstKlas.id;
      } else {
        const createdKlas = await prisma.klasifikasiSurat.create({
          data: { kode: '470', nama: 'Pelayanan Umum' },
        });
        klasifikasiId = createdKlas.id;
      }
    }

    const created = await prisma.masterSurat.create({
      data: {
        kodeSurat,
        namaSurat,
        klasifikasiId,
        formatNomor: String(body?.formatNomor || '470/{NO}/403.05.08/{BLN}/{THN}').trim(),
        formSchema:
          typeof body?.formSchema === 'string'
            ? body.formSchema
            : JSON.stringify(body?.formSchema || []),
        templateContent: body?.templateContent ? String(body.templateContent) : null,
        isActive: body?.isActive !== false,
      },
    });
    await logMobileActivity(user, 'SURAT', 'CREATE', `Tambah template surat ${kodeSurat} - ${namaSurat}`);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'surat' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const id = Number(body?.id);
    if (!id) return NextResponse.json({ success: false, error: 'ID template wajib diisi.' }, { status: 400 });

    const updated = await prisma.masterSurat.update({
      where: { id },
      data: {
        ...(body?.kodeSurat ? { kodeSurat: String(body.kodeSurat).trim().toUpperCase() } : {}),
        ...(body?.namaSurat ? { namaSurat: String(body.namaSurat).trim() } : {}),
        ...(body?.formatNomor ? { formatNomor: String(body.formatNomor).trim() } : {}),
        ...(body?.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
        ...(body?.templateContent !== undefined ? { templateContent: body.templateContent } : {}),
      },
    });
    await logMobileActivity(user, 'SURAT', 'UPDATE', `Perbarui template surat ${updated.kodeSurat}`);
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
    await prisma.masterSurat.delete({ where: { id } });
    await logMobileActivity(user, 'SURAT', 'DELETE', `Hapus template surat #${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
