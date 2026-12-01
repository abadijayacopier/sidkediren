import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    let klasifikasi = await prisma.klasifikasiSurat.findFirst({
      where: { kode: '470' }
    });

    if (!klasifikasi) {
      klasifikasi = await prisma.klasifikasiSurat.create({
        data: { kode: '470', nama: 'Kependudukan' }
      });
    }

    const existing = await prisma.masterSurat.findFirst({
      where: { kodeSurat: 'SK-RTRW' }
    });

    if (!existing) {
      await prisma.masterSurat.create({
        data: {
          kodeSurat: 'SK-RTRW',
          namaSurat: 'Surat Pengantar RT/RW',
          formatNomor: '470/[NOMOR]/DS-KDR/[TAHUN]',
          klasifikasiId: klasifikasi.id,
          formSchema: JSON.stringify([
            { name: 'keperluan', label: 'Keperluan Surat', type: 'textarea', required: true },
            { name: 'keteranganTambahan', label: 'Keterangan Tambahan', type: 'text', required: false }
          ]),
          templateContent: 'Yang bersangkutan adalah benar warga Desa Kediren yang membutuhkan surat pengantar untuk keperluan administrasi.',
          isActive: true
        }
      });
      return NextResponse.json({ success: true, message: 'Berhasil menambahkan Surat Pengantar RT/RW.' });
    }

    return NextResponse.json({ success: true, message: 'Surat Pengantar RT/RW sudah ada.' });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
