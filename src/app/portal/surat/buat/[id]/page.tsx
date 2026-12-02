import PortalFormSurat from '@/components/portal/PortalFormSurat';
import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { notFound, redirect } from 'next/navigation';

export default async function PortalFormSuratPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user || (session.user as any).loginType !== 'warga') {
    redirect('/login?tab=warga');
  }

  const { id } = await params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) return notFound();

  const master = await prisma.masterSurat.findUnique({
    where: { id: numId },
  });

  if (!master) return notFound();

  return (
    <div className="min-h-screen bg-[#F6F2EA] px-4 sm:px-6 py-6 pb-24">
      <PortalFormSurat master={master} />
    </div>
  );
}
