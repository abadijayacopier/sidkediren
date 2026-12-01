import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import RtWorkspaceClient from './RtWorkspaceClient';

export const dynamic = 'force-dynamic';

export default async function RtWorkspacePage() {
  const session = await auth();
  const loginType = (session?.user as any)?.loginType;

  if (!session?.user || loginType === 'warga') {
    redirect('/login?tab=rt');
  }

  const userId = Number((session.user as any)?.id || 0);
  const userRole = String((session.user as any)?.role || 'Ketua RT');
  const userName = session.user.name || 'Ketua RT';

  const currentUser = userId
    ? await prisma.pengguna
        .findUnique({
          where: { id: userId },
          include: {
            wilayahDusun: true,
            wilayahRt: { include: { dusun: true } },
          },
        })
        .catch(() => null)
    : null;

  let scopeLabel = 'Seluruh Wilayah RT / Dusun Desa Kediren';
  const keluargaWhere: any = {};

  if (currentUser?.wilayahRt) {
    const rtObj = currentUser.wilayahRt;
    scopeLabel = `RT ${rtObj.rt} / RW ${rtObj.rw} — Dusun ${rtObj.dusun?.nama || ''}`;
    keluargaWhere.OR = [
      { wilayahRtId: rtObj.id },
      { rt: rtObj.rt, rw: rtObj.rw },
    ];
  } else if (currentUser?.wilayahDusun) {
    scopeLabel = `Dusun ${currentUser.wilayahDusun.nama}`;
    keluargaWhere.dusun = {
      contains: currentUser.wilayahDusun.nama,
      mode: 'insensitive',
    };
  }

  const [keluargaList, kasRtList, laporanList, permohonanList] = await Promise.all([
    prisma.keluarga
      .findMany({
        where: keluargaWhere,
        include: {
          penduduk: {
            where: { isHidup: true },
            select: {
              nik: true,
              namaLengkap: true,
              jenisKelamin: true,
              statusDalamKeluarga: true,
              pekerjaan: true,
            },
          },
        },
        orderBy: [{ rt: 'asc' }, { noKk: 'asc' }],
        take: 120,
      })
      .catch(() => []),
    prisma.keuanganKas
      .findMany({
        where: { unitKas: 'RT' },
        orderBy: [{ tanggal: 'desc' }, { id: 'desc' }],
        take: 80,
      })
      .catch(() => []),
    prisma.laporanWarga
      .findMany({
        orderBy: { createdAt: 'desc' },
        take: 30,
      })
      .catch(() => []),
    prisma.permohonanSurat
      .findMany({
        include: {
          masterSurat: { select: { namaSurat: true, kodeSurat: true } },
          penduduk: { select: { namaLengkap: true, nik: true } },
        },
        orderBy: { tanggalAjuan: 'desc' },
        take: 25,
      })
      .catch(() => []),
  ]);

  const serializedKeluarga = keluargaList.map((kk) => {
    const kepala =
      kk.penduduk.find((p) => p.nik === kk.kepalaKeluargaNik) ||
      kk.penduduk.find((p) =>
        (p.statusDalamKeluarga || '').toLowerCase().includes('kepala')
      ) ||
      kk.penduduk[0];

    return {
      noKk: kk.noKk,
      kepalaNama: kepala?.namaLengkap || 'Belum tercatat',
      dusun: kk.dusun || '-',
      rt: kk.rt || '-',
      rw: kk.rw || '-',
      alamat: kk.alamat || '-',
      jumlahAnggota: kk.penduduk.length,
      anggota: kk.penduduk,
    };
  });

  const totalWarga = serializedKeluarga.reduce((acc, k) => acc + k.jumlahAnggota, 0);

  const serializedKas = kasRtList.map((k) => ({
    id: k.id,
    unitKas: k.unitKas,
    wilayahLabel: k.wilayahLabel || scopeLabel,
    kodeRekening: k.kodeRekening || '',
    tanggal: k.tanggal.toISOString(),
    jenis: k.jenis as 'MASUK' | 'KELUAR',
    kategori: k.kategori,
    uraian: k.uraian,
    nominal: Number(k.nominal || 0),
    sumberDana: k.sumberDana || '',
    petugas: k.petugas || userName,
  }));

  const serializedLaporan = laporanList.map((l) => ({
    id: l.id,
    kodeTiket: l.kodeTiket,
    pelaporNama: l.pelaporNama,
    pelaporHp: l.pelaporHp || '',
    kategori: l.kategori,
    judul: l.judul,
    isiLaporan: l.isiLaporan,
    lokasi: l.lokasi || '',
    dusun: l.dusun || '',
    rt: l.rt || '',
    status: l.status,
    prioritas: l.prioritas,
    tanggapanAdmin: l.tanggapanAdmin || '',
    createdAt: l.createdAt.toISOString(),
  }));

  const serializedPermohonan = permohonanList.map((p) => ({
    id: p.id,
    status: p.status,
    keperluan: p.keperluan,
    tanggalAjuan: p.tanggalAjuan.toISOString(),
    namaSurat: p.masterSurat.namaSurat,
    kodeSurat: p.masterSurat.kodeSurat,
    pemohonNama: p.penduduk.namaLengkap,
    pemohonNik: p.penduduk.nik,
  }));

  const canAccessAdmin =
    !['ketua rt', 'rt', 'kepala dusun', 'kasun'].includes(userRole.toLowerCase());

  return (
    <RtWorkspaceClient
      userName={userName}
      userRole={userRole}
      scopeLabel={scopeLabel}
      canAccessAdmin={canAccessAdmin}
      totalWarga={totalWarga}
      keluargaList={serializedKeluarga}
      kasRtList={serializedKas}
      laporanList={serializedLaporan}
      permohonanList={serializedPermohonan}
    />
  );
}
