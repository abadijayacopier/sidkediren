import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { auth } from '@/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [
      wilayahDusun,
      wilayahRt,
      keluarga,
      penduduk,
      mutasi,
      klasifikasiSurat,
      masterSurat,
      riwayatSurat,
      suratMasuk,
      permohonanSurat,
      profilDesa,
      jabatan,
      perangkatDesa,
      apbdesKategori,
      apbdesItem,
      programKerja,
      berita,
      potensi,
      posyandu,
      kaderPkk,
      jadwalPosyandu,
      balitaKms,
      kmsPengukuran,
      kegiatanPkk,
      bukuProgramKerja,
      bukuPelaksanaan,
      bukuKegiatan,
      bukuNotulen,
    ] = await Promise.all([
      prisma.wilayahDusun.findMany(),
      prisma.wilayahRt.findMany(),
      prisma.keluarga.findMany(),
      prisma.penduduk.findMany({
        select: {
          nik: true,
          noKk: true,
          namaLengkap: true,
          tempatLahir: true,
          tanggalLahir: true,
          jenisKelamin: true,
          golonganDarah: true,
          agama: true,
          statusPerkawinan: true,
          pekerjaan: true,
          pendidikanTerakhir: true,
          kewarganegaraan: true,
          statusDalamKeluarga: true,
          namaAyah: true,
          namaIbu: true,
          statusDasar: true,
          statusRekam: true,
          noPaspor: true,
          noKitas: true,
          isHidup: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.mutasi.findMany(),
      prisma.klasifikasiSurat.findMany(),
      prisma.masterSurat.findMany(),
      prisma.riwayatSurat.findMany(),
      prisma.suratMasuk.findMany(),
      prisma.permohonanSurat.findMany(),
      prisma.profilDesa.findMany(),
      prisma.jabatan.findMany(),
      prisma.perangkatDesa.findMany(),
      prisma.apbdesKategori.findMany(),
      prisma.apbdesItem.findMany(),
      prisma.programKerja.findMany(),
      prisma.berita.findMany(),
      prisma.potensi.findMany(),
      prisma.posyandu.findMany(),
      prisma.kaderPkk.findMany(),
      prisma.jadwalPosyandu.findMany(),
      prisma.balitaKms.findMany(),
      prisma.kmsPengukuran.findMany(),
      prisma.kegiatanPkk.findMany(),
      prisma.bukuProgramKerja.findMany(),
      prisma.bukuPelaksanaan.findMany(),
      prisma.bukuKegiatan.findMany(),
      prisma.bukuNotulen.findMany(),
    ]);

    const backupPayload = {
      metadata: {
        app: 'SID Desa Kediren',
        database: 'PostgreSQL (Neon)',
        exportedAt: new Date().toISOString(),
        exportedBy: session.user.name || 'Admin',
      },
      data: {
        wilayahDusun,
        wilayahRt,
        keluarga,
        penduduk,
        mutasi,
        klasifikasiSurat,
        masterSurat,
        riwayatSurat,
        suratMasuk,
        permohonanSurat,
        profilDesa,
        jabatan,
        perangkatDesa,
        apbdesKategori,
        apbdesItem,
        programKerja,
        berita,
        potensi,
        posyandu,
        kaderPkk,
        jadwalPosyandu,
        balitaKms,
        kmsPengukuran,
        kegiatanPkk,
        bukuProgramKerja,
        bukuPelaksanaan,
        bukuKegiatan,
        bukuNotulen,
      },
    };

    const jsonBuffer = Buffer.from(JSON.stringify(backupPayload, null, 2), 'utf-8');
    const safeDate = new Date().toISOString().split('T')[0];
    const fileName = `Backup_Desa_Kediren_${safeDate}.json`;

    const { recordActivityLog } = await import('@/app/actions/activity-log');
    await recordActivityLog({
      module: 'BACKUP',
      action: 'BACKUP',
      summary: `Mengunduh cadangan penuh database Neon (${fileName}).`,
      actor: session.user.name || 'Admin',
      role: (session.user as any)?.role || 'Admin',
    });

    return new NextResponse(jsonBuffer, {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="${fileName}"`,
      },
    });
  } catch (error: any) {
    console.error('Backup API Error:', error);
    return NextResponse.json(
      { error: 'Gagal melakukan backup database.', details: error.message },
      { status: 500 }
    );
  }
}
