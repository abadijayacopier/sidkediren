import React from 'react';
import prisma from '@/lib/prisma';
import { syncDatabaseStructure } from '@/app/actions/system';
import RiwayatSuratClient from './RiwayatSuratClient';

export const dynamic = 'force-dynamic';

export default async function RiwayatSuratPage() {
  let riwayat: any[] = [];
  try {
    riwayat = await prisma.riwayatSurat.findMany({
      include: {
        penduduk: { select: { nik: true, namaLengkap: true } },
        masterSurat: { select: { namaSurat: true, kodeSurat: true } },
      },
      orderBy: { tanggalSurat: 'desc' },
    });
  } catch (error: any) {
    const isDrift =
      error.message?.includes('does not exist') ||
      error.message?.includes('Unknown column') ||
      error.message?.includes('tanggal_surat');
    if (isDrift) {
      await syncDatabaseStructure();
      riwayat = await prisma.riwayatSurat.findMany({
        include: {
          penduduk: { select: { nik: true, namaLengkap: true } },
          masterSurat: { select: { namaSurat: true, kodeSurat: true } },
        },
        orderBy: { tanggalSurat: 'desc' },
      });
    } else {
      throw error;
    }
  }

  const serialized = riwayat.map((s) => ({
    id: s.id,
    nomorSurat: s.nomorSurat,
    tanggalSurat: (s.tanggalSurat || s.createdAt).toISOString(),
    statusSurat: s.statusSurat,
    keterangan: s.keterangan || null,
    penduduk: {
      nik: s.penduduk?.nik || s.nikPemohon,
      namaLengkap: s.penduduk?.namaLengkap || 'Warga',
    },
    masterSurat: {
      namaSurat: s.masterSurat?.namaSurat || 'Surat Desa',
      kodeSurat: s.masterSurat?.kodeSurat || '-',
    },
  }));

  return <RiwayatSuratClient initialData={serialized} />;
}
