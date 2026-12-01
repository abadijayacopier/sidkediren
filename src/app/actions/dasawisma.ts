'use server';

import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { revalidatePath } from 'next/cache';

const SEED_KELOMPOK = [
  { nama: 'Dasawisma Mawar', dusun: 'Krajan', rt: 1, rw: 1, ketua: 'Siti Rahayu', jumlahKk: 12, airBersih: 'PDAM', jamban: true, sampah: true, kebunGizi: true },
  { nama: 'Dasawisma Melati', dusun: 'Krajan', rt: 2, rw: 1, ketua: 'Endang Purwati', jumlahKk: 15, airBersih: 'PDAM', jamban: true, sampah: true, kebunGizi: true },
  { nama: 'Dasawisma Anggrek', dusun: 'Krajan', rt: 3, rw: 2, ketua: 'Supriyati', jumlahKk: 10, airBersih: 'Sumur Bor', jamban: true, sampah: false, kebunGizi: true },
  { nama: 'Dasawisma Bougenville', dusun: 'Kediren', rt: 1, rw: 3, ketua: 'Sri Wahyuni', jumlahKk: 14, airBersih: 'PDAM', jamban: true, sampah: true, kebunGizi: false },
  { nama: 'Dasawisma Dahlia', dusun: 'Kediren', rt: 2, rw: 3, ketua: 'Rina Astuti', jumlahKk: 11, airBersih: 'Sumur Gali', jamban: true, sampah: true, kebunGizi: true },
  { nama: 'Dasawisma Kenanga', dusun: 'Kediren', rt: 3, rw: 4, ketua: 'Kartini', jumlahKk: 13, airBersih: 'PDAM', jamban: true, sampah: false, kebunGizi: false },
  { nama: 'Dasawisma Flamboyan', dusun: 'Kembangan', rt: 1, rw: 5, ketua: 'Suminah', jumlahKk: 16, airBersih: 'PDAM', jamban: true, sampah: true, kebunGizi: true },
  { nama: 'Dasawisma Kamboja', dusun: 'Kembangan', rt: 2, rw: 5, ketua: 'Partini', jumlahKk: 12, airBersih: 'Sumur Bor', jamban: true, sampah: true, kebunGizi: true },
];

const SEED_KEGIATAN = [
  { tanggal: '2026-05-10', kelompok: 'Dasawisma Mawar', namaKegiatan: 'Kerja Bakti Kebun Gizi Mandiri', jenis: 'Ketahanan Pangan', lokasi: 'Demplot RT 01', deskripsi: 'Pembersihan gulma dan pemberian pupuk organik cair di bedengan sayur.', hadir: 12 },
  { tanggal: '2026-05-12', kelompok: 'Dasawisma Melati', namaKegiatan: 'Arisan & Sosialisasi Pilah Sampah Mandiri', jenis: 'Kesehatan Lingkungan', lokasi: 'Rumah Bu Endang', deskripsi: 'Sosialisasi pembuatan eco-enzyme dari limbah kulit buah dan sayur sisa dapur.', hadir: 15 },
  { tanggal: '2026-05-15', kelompok: 'Dasawisma Flamboyan', namaKegiatan: 'Pemeriksaan Tinggi & Timbang Balita Terdekat', jenis: 'Kesehatan/Posyandu', lokasi: 'Pos Dasawisma Flamboyan', deskripsi: 'Pengukuran mandiri balita sebelum jadwal Posyandu bulanan untuk deteksi dini stunting.', hadir: 10 },
];

export async function getDasawismaData() {
  let kelompokList = await prisma.dasawismaKelompok.findMany({
    orderBy: [{ dusun: 'asc' }, { rw: 'asc' }, { rt: 'asc' }, { id: 'asc' }],
  });

  // Auto-seed sample data on first visit if completely empty
  if (kelompokList.length === 0) {
    await prisma.dasawismaKelompok.createMany({ data: SEED_KELOMPOK });
    kelompokList = await prisma.dasawismaKelompok.findMany({
      orderBy: [{ dusun: 'asc' }, { rw: 'asc' }, { rt: 'asc' }, { id: 'asc' }],
    });

    const firstId = kelompokList[0]?.id;
    const secondId = kelompokList[1]?.id ?? firstId;
    const fourthId = kelompokList[3]?.id ?? firstId;

    if (firstId) {
      await prisma.dasawismaKeluarga.createMany({
        data: [
          { namaKk: 'Bambang Triyono', kelompokId: firstId, jumlahJiwa: 4, balita: 1, bumil: false, lansia: 1, pgnMandiri: true },
          { namaKk: 'Joko Widodo', kelompokId: firstId, jumlahJiwa: 5, balita: 0, bumil: true, lansia: 0, pgnMandiri: true },
          { namaKk: 'Suhartono', kelompokId: secondId, jumlahJiwa: 3, balita: 2, bumil: false, lansia: 0, pgnMandiri: false },
          { namaKk: 'Mulyono', kelompokId: secondId, jumlahJiwa: 6, balita: 1, bumil: false, lansia: 2, pgnMandiri: true },
          { namaKk: 'Agus Purnomo', kelompokId: fourthId, jumlahJiwa: 4, balita: 0, bumil: false, lansia: 1, pgnMandiri: false },
        ],
      });
    }

    const existingKegiatan = await prisma.dasawismaKegiatan.count();
    if (existingKegiatan === 0) {
      await prisma.dasawismaKegiatan.createMany({ data: SEED_KEGIATAN });
    }
  }

  const [keluargaList, kegiatanList] = await Promise.all([
    prisma.dasawismaKeluarga.findMany({ orderBy: { id: 'desc' } }),
    prisma.dasawismaKegiatan.findMany({ orderBy: [{ tanggal: 'desc' }, { id: 'desc' }] }),
  ]);

  return { kelompokList, keluargaList, kegiatanList };
}

export async function saveDasawismaKelompok(input: {
  id?: number | null;
  nama: string;
  dusun: string;
  rt: number;
  rw: number;
  ketua: string;
  jumlahKk: number;
  airBersih: string;
  jamban: boolean;
  sampah: boolean;
  kebunGizi: boolean;
}) {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');

  const payload = {
    nama: input.nama.trim(),
    dusun: input.dusun.trim(),
    rt: Number(input.rt) || 1,
    rw: Number(input.rw) || 1,
    ketua: input.ketua.trim(),
    jumlahKk: Number(input.jumlahKk) || 0,
    airBersih: input.airBersih || 'PDAM',
    jamban: Boolean(input.jamban),
    sampah: Boolean(input.sampah),
    kebunGizi: Boolean(input.kebunGizi),
  };

  const record = input.id
    ? await prisma.dasawismaKelompok.update({ where: { id: input.id }, data: payload })
    : await prisma.dasawismaKelompok.create({ data: payload });

  revalidatePath('/admin/pkk/dasawisma');
  return record;
}

export async function deleteDasawismaKelompok(id: number) {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');

  await prisma.dasawismaKelompok.delete({ where: { id } });
  revalidatePath('/admin/pkk/dasawisma');
  return { success: true };
}

export async function saveDasawismaKeluarga(input: {
  id?: number | null;
  namaKk: string;
  kelompokId: number;
  jumlahJiwa: number;
  balita: number;
  bumil: boolean;
  lansia: number;
  pgnMandiri: boolean;
}) {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');

  const payload = {
    namaKk: input.namaKk.trim(),
    kelompokId: Number(input.kelompokId),
    jumlahJiwa: Number(input.jumlahJiwa) || 1,
    balita: Number(input.balita) || 0,
    bumil: Boolean(input.bumil),
    lansia: Number(input.lansia) || 0,
    pgnMandiri: Boolean(input.pgnMandiri),
  };

  const record = input.id
    ? await prisma.dasawismaKeluarga.update({ where: { id: input.id }, data: payload })
    : await prisma.dasawismaKeluarga.create({ data: payload });

  revalidatePath('/admin/pkk/dasawisma');
  return record;
}

export async function deleteDasawismaKeluarga(id: number) {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');

  await prisma.dasawismaKeluarga.delete({ where: { id } });
  revalidatePath('/admin/pkk/dasawisma');
  return { success: true };
}

export async function saveDasawismaKegiatan(input: {
  id?: number | null;
  tanggal: string;
  kelompok: string;
  namaKegiatan: string;
  jenis: string;
  lokasi: string;
  deskripsi: string;
  hadir: number;
}) {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');

  const payload = {
    tanggal: input.tanggal || new Date().toISOString().split('T')[0],
    kelompok: input.kelompok.trim(),
    namaKegiatan: input.namaKegiatan.trim(),
    jenis: input.jenis.trim(),
    lokasi: input.lokasi.trim(),
    deskripsi: input.deskripsi.trim(),
    hadir: Number(input.hadir) || 0,
  };

  const record = input.id
    ? await prisma.dasawismaKegiatan.update({ where: { id: input.id }, data: payload })
    : await prisma.dasawismaKegiatan.create({ data: payload });

  revalidatePath('/admin/pkk/dasawisma');
  return record;
}

export async function deleteDasawismaKegiatan(id: number) {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');

  await prisma.dasawismaKegiatan.delete({ where: { id } });
  revalidatePath('/admin/pkk/dasawisma');
  return { success: true };
}
