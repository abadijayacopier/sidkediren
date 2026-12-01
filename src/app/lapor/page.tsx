import React from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { getProfilDesa } from '@/app/actions/surat';
import { getPublicRecentLaporan } from '@/app/actions/lapor';
import { auth } from '@/auth';
import LaporClient from './LaporClient';

export const dynamic = 'force-dynamic';

export default async function LaporPage() {
  const [profil, recent, session] = await Promise.all([
    getProfilDesa(),
    getPublicRecentLaporan(6),
    auth().catch(() => null),
  ]);

  const initialNik = (session?.user as any)?.nik || '';
  const initialNama = session?.user?.name || '';

  return (
    <div className="min-h-screen rural-canvas text-[#26201B]">
      <Navbar profil={profil} />
      <LaporClient
        recentPublic={recent}
        initialNik={initialNik}
        initialNama={initialNama}
      />
      <Footer profil={profil} />
    </div>
  );
}
