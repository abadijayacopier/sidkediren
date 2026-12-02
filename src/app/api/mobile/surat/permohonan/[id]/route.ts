import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, hasModule, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

function toRomanMonth(month: number): string {
  const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  return romans[month - 1] || 'I';
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireMobileAuth(request);
  if ('error' in auth) return auth.error;
  const { user } = auth;
  const { id } = await params;

  try {
    const existing = await prisma.permohonanSurat.findUnique({
      where: { id },
      include: { masterSurat: { include: { klasifikasi: true } }, penduduk: true },
    });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Permohonan surat tidak ditemukan.' }, { status: 404 });
    }

    const body = await request.json();

    // Warga editing own Pending request
    if (user.loginType === 'warga') {
      if (existing.nikPemohon !== user.nik) {
        return NextResponse.json({ success: false, error: 'Tidak berhak mengubah permohonan orang lain.' }, { status: 403 });
      }
      if (existing.status !== 'Pending') {
        return NextResponse.json({ success: false, error: 'Hanya permohonan berstatus Pending yang dapat diubah.' }, { status: 400 });
      }
      const keperluan = String(body?.keperluan || existing.keperluan).trim();
      const metaData =
        body?.metaData !== undefined
          ? typeof body.metaData === 'string'
            ? body.metaData
            : JSON.stringify(body.metaData)
          : existing.metaData;

      const updated = await prisma.permohonanSurat.update({
        where: { id },
        data: { keperluan, metaData },
      });
      await logMobileActivity(user, 'SURAT', 'UPDATE', `Warga memperbarui permohonan surat #${id}`);
      return NextResponse.json({ success: true, data: updated });
    }

    // Pengurus Approve / Reject
    if (!hasModule(user, 'surat')) {
      return NextResponse.json({ success: false, error: 'Tidak memiliki izin memproses surat.' }, { status: 403 });
    }

    const status = String(body?.status || '').trim();
    const keteranganBatal = body?.keteranganBatal ? String(body.keteranganBatal).trim() : null;

    if (!['Pending', 'Disetujui', 'Ditolak'].includes(status)) {
      return NextResponse.json({ success: false, error: 'Status surat tidak valid.' }, { status: 400 });
    }

    let riwayat = null;
    if (status === 'Disetujui' && existing.status !== 'Disetujui') {
      const now = new Date();
      const year = now.getFullYear();
      const countYear = await prisma.riwayatSurat.count({
        where: {
          tanggalSurat: {
            gte: new Date(year, 0, 1),
            lt: new Date(year + 1, 0, 1),
          },
        },
      });
      const seq = String(countYear + 1).padStart(3, '0');
      const kodeKlas = existing.masterSurat.klasifikasi?.kode || existing.masterSurat.kodeSurat;
      const nomorSurat = (existing.masterSurat.formatNomor || '{KODE}/{NO}/403.05.08/{BLN}/{THN}')
        .replace(/\{KODE\}/g, kodeKlas)
        .replace(/\{NO\}/g, seq)
        .replace(/\{BLN\}/g, toRomanMonth(now.getMonth() + 1))
        .replace(/\{THN\}/g, String(year));

      riwayat = await prisma.riwayatSurat.create({
        data: {
          nikPemohon: existing.nikPemohon,
          masterSuratId: existing.masterSuratId,
          nomorSurat,
          tanggalSurat: now,
          statusSurat: 'Selesai',
          keterangan: keteranganBatal || `Disetujui via Android oleh ${user.name}`,
          metaData: existing.metaData,
          qrCodeData: `https://desa-kediren.vercel.app/layanan/verifikasi/${existing.id}`,
        },
      });
    }

    const updated = await prisma.permohonanSurat.update({
      where: { id },
      data: {
        status,
        keteranganBatal: keteranganBatal ?? existing.keteranganBatal,
      },
    });

    await logMobileActivity(
      user,
      'SURAT',
      'UPDATE',
      `Permohonan ${existing.masterSurat.namaSurat} (${existing.penduduk.namaLengkap}) → ${status}`
    );

    return NextResponse.json({ success: true, data: updated, riwayat });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireMobileAuth(request);
  if ('error' in auth) return auth.error;
  const { user } = auth;
  const { id } = await params;

  try {
    const existing = await prisma.permohonanSurat.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Permohonan tidak ditemukan.' }, { status: 404 });
    }
    if (user.loginType === 'warga') {
      if (existing.nikPemohon !== user.nik || existing.status !== 'Pending') {
        return NextResponse.json({ success: false, error: 'Hanya dapat membatalkan permohonan sendiri yang Pending.' }, { status: 403 });
      }
    } else if (!hasModule(user, 'surat')) {
      return NextResponse.json({ success: false, error: 'Tidak memiliki izin menghapus permohonan.' }, { status: 403 });
    }

    await prisma.permohonanSurat.delete({ where: { id } });
    await logMobileActivity(user, 'SURAT', 'DELETE', `Hapus/Batalkan permohonan surat #${id}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
