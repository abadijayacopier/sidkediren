'use server';

import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { revalidatePath } from 'next/cache';

export async function getAdminChatSessions() {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');

  const sessions = await prisma.chatSession.findMany({
    include: {
      messages: { orderBy: { createdAt: 'asc' } },
    },
    orderBy: [{ eskalasiAdmin: 'desc' }, { updatedAt: 'desc' }],
    take: 50,
  });

  return sessions.map((s) => ({
    ...s,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
    messages: s.messages.map((m) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
    })),
  }));
}

export async function sendAdminChatReply(sessionId: string, content: string, markDone = false) {
  const session = await auth();
  if (!session?.user) return { success: false, error: 'Unauthorized' };
  if (!content.trim()) return { success: false, error: 'Balasan tidak boleh kosong.' };

  await prisma.chatMessage.create({
    data: {
      sessionId,
      sender: 'ADMIN',
      content: content.trim(),
    },
  });

  await prisma.chatSession.update({
    where: { id: sessionId },
    data: {
      status: markDone ? 'Selesai' : 'Aktif',
      eskalasiAdmin: !markDone,
    },
  });

  revalidatePath('/admin/chat-ai');
  return { success: true };
}
