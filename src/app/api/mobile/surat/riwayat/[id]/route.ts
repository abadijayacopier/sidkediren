import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, hasModule, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'surat' });
  if ('error' in auth) return auth.error;
  const { user } = auth;
  const { id } = await params;

  try {
    const body = await request.json();
    const updated = await prisma.riwayatSurat.update({
      where: { id },
      data: {
        ...(body?.nomorSurat ? { nomorSurat: String(body.nomorSurat).trim() } : {}),
        ...(body?.statusSurat ? { statusSurat: String(body.statusSurat).trim() } : {}),
        ...(body?.keterangan !== undefined ? { keterangan: String(body.keterangan || '') } : {}),
      },
    });
    await logMobileActivity(user, 'SURAT', 'UPDATE', `Perbarui arsip surat ${updated.nomorSurat}`);
    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'surat' });
  if ('error' in auth) return auth.error;
  const { user } = auth;
  const { id } = await params;

  try {
    const deleted = await prisma.riwayatSurat.delete({ where: { id } });
    await logMobileActivity(user, 'SURAT', 'DELETE', `Hapus arsip surat ${deleted.nomorSurat}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
