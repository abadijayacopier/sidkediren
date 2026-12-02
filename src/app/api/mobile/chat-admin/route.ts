import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireMobileAuth, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'chat_ai' });
  if ('error' in auth) return auth.error;

  const sessions = await prisma.chatSession.findMany({
    include: {
      messages: { orderBy: { createdAt: 'asc' }, take: 40 },
    },
    orderBy: [{ eskalasiAdmin: 'desc' }, { updatedAt: 'desc' }],
    take: 40,
  });

  return NextResponse.json({
    success: true,
    data: sessions.map((s) => ({
      id: s.id,
      sessionCode: s.sessionCode,
      pengirimNama: s.pengirimNama,
      pengirimNik: s.pengirimNik,
      pengirimRole: s.pengirimRole,
      channel: s.channel,
      eskalasiAdmin: s.eskalasiAdmin,
      status: s.status,
      updatedAt: s.updatedAt.toISOString(),
      messages: s.messages.map((m) => ({
        id: m.id,
        sender: m.sender,
        content: m.content,
        createdAt: m.createdAt.toISOString(),
      })),
    })),
  });
}

export async function POST(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'chat_ai' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const sessionId = String(body?.sessionId || '').trim();
    const reply = String(body?.reply || '').trim();
    const status = body?.status ? String(body.status) : null;

    if (!sessionId) return NextResponse.json({ success: false, error: 'Session ID wajib diisi.' }, { status: 400 });

    if (reply) {
      await prisma.chatMessage.create({
        data: { sessionId, sender: 'ADMIN', content: reply },
      });
    }

    await prisma.chatSession.update({
      where: { id: sessionId },
      data: {
        status: status || 'Aktif',
        eskalasiAdmin: status === 'Selesai' ? false : undefined,
      },
    });

    await logMobileActivity(user, 'CHAT_AI', 'UPDATE', `Balas/Tindaklanjuti chat sesi ${sessionId}`);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
