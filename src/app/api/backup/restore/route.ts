import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { recordActivityLog } from '@/app/actions/activity-log';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const data = body?.data;
    if (!data || typeof data !== 'object') {
      return NextResponse.json(
        { error: 'Format file backup JSON tidak valid (tidak ditemukan objek "data").' },
        { status: 400 }
      );
    }

    const restoredCounts: Record<string, number> = {};

    // Restore safely using upsert / createMany(skipDuplicates) in dependency order
    if (Array.isArray(data.profilDesa) && data.profilDesa.length > 0) {
      for (const p of data.profilDesa) {
        const { id, ...rest } = p;
        await prisma.profilDesa.upsert({
          where: { id: id || 1 },
          create: { id: id || 1, ...rest },
          update: rest,
        });
      }
      restoredCounts.profilDesa = data.profilDesa.length;
    }

    if (Array.isArray(data.wilayahDusun) && data.wilayahDusun.length > 0) {
      const res = await prisma.wilayahDusun.createMany({
        data: data.wilayahDusun.map((d: any) => ({
          id: d.id,
          nama: d.nama,
          kepalaDusunNik: d.kepalaDusunNik || null,
          kepalaDusunNama: d.kepalaDusunNama || null,
        })),
        skipDuplicates: true,
      });
      restoredCounts.wilayahDusun = res.count;
    }

    if (Array.isArray(data.keluarga) && data.keluarga.length > 0) {
      for (const k of data.keluarga) {
        await prisma.keluarga.upsert({
          where: { noKk: k.noKk },
          create: {
            noKk: k.noKk,
            kepalaKeluargaNik: k.kepalaKeluargaNik,
            alamat: k.alamat || null,
            dusun: k.dusun || null,
            rt: k.rt || null,
            rw: k.rw || null,
            kecamatan: k.kecamatan || 'LEMBEYAN',
            kabupaten: k.kabupaten || 'MAGETAN',
            provinsi: k.provinsi || 'JAWA TIMUR',
            kodePos: k.kodePos || null,
            tanggalDiterbitkan: k.tanggalDiterbitkan || null,
          },
          update: {
            kepalaKeluargaNik: k.kepalaKeluargaNik,
            alamat: k.alamat || null,
            dusun: k.dusun || null,
            rt: k.rt || null,
            rw: k.rw || null,
          },
        });
      }
      restoredCounts.keluarga = data.keluarga.length;
    }

    if (Array.isArray(data.penduduk) && data.penduduk.length > 0) {
      for (const p of data.penduduk) {
        await prisma.penduduk.upsert({
          where: { nik: p.nik },
          create: {
            nik: p.nik,
            noKk: p.noKk,
            namaLengkap: p.namaLengkap,
            tempatLahir: p.tempatLahir || null,
            tanggalLahir: p.tanggalLahir ? new Date(p.tanggalLahir) : null,
            jenisKelamin: p.jenisKelamin || null,
            agama: p.agama || null,
            pendidikanTerakhir: p.pendidikanTerakhir || null,
            pekerjaan: p.pekerjaan || null,
            statusPerkawinan: p.statusPerkawinan || null,
            statusDalamKeluarga: p.statusDalamKeluarga || null,
            golonganDarah: p.golonganDarah || null,
            namaAyah: p.namaAyah || null,
            namaIbu: p.namaIbu || null,
            kewarganegaraan: p.kewarganegaraan || 'WNI',
            isHidup: p.isHidup ?? true,
            statusDasar: p.statusDasar || 'Hidup',
            statusRekam: p.statusRekam || 'BELUM REKAM',
          },
          update: {
            noKk: p.noKk,
            namaLengkap: p.namaLengkap,
            tempatLahir: p.tempatLahir || null,
            tanggalLahir: p.tanggalLahir ? new Date(p.tanggalLahir) : null,
            jenisKelamin: p.jenisKelamin || null,
            agama: p.agama || null,
            pendidikanTerakhir: p.pendidikanTerakhir || null,
            pekerjaan: p.pekerjaan || null,
            statusPerkawinan: p.statusPerkawinan || null,
            statusDalamKeluarga: p.statusDalamKeluarga || null,
            isHidup: p.isHidup ?? true,
            statusDasar: p.statusDasar || 'Hidup',
            statusRekam: p.statusRekam || 'BELUM REKAM',
          },
        });
      }
      restoredCounts.penduduk = data.penduduk.length;
    }

    if (Array.isArray(data.berita) && data.berita.length > 0) {
      for (const b of data.berita) {
        await prisma.berita.upsert({
          where: { slug: b.slug },
          create: {
            judul: b.judul,
            slug: b.slug,
            ringkasan: b.ringkasan || null,
            konten: b.konten,
            gambar: b.gambar || null,
            penulis: b.penulis || 'Admin Desa',
            tanggal: b.tanggal ? new Date(b.tanggal) : new Date(),
            isPublished: b.isPublished ?? true,
            kategori: b.kategori || 'Berita',
          },
          update: {
            judul: b.judul,
            ringkasan: b.ringkasan || null,
            konten: b.konten,
            isPublished: b.isPublished ?? true,
          },
        });
      }
      restoredCounts.berita = data.berita.length;
    }

    const totalRestored = Object.values(restoredCounts).reduce((a, b) => a + b, 0);

    await recordActivityLog({
      module: 'BACKUP',
      action: 'RESTORE',
      summary: `Restore backup JSON berhasil (${totalRestored} entri diproses: ${Object.entries(restoredCounts)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ')}).`,
      status: 'SUCCESS',
    });

    return NextResponse.json({
      success: true,
      totalRestored,
      restoredCounts,
    });
  } catch (error: any) {
    console.error('Restore Backup Error:', error);
    await recordActivityLog({
      module: 'BACKUP',
      action: 'RESTORE',
      summary: `Restore backup JSON gagal: ${error.message}`,
      status: 'ERROR',
    });
    return NextResponse.json(
      { error: 'Gagal memulihkan data backup: ' + error.message },
      { status: 500 }
    );
  }
}
