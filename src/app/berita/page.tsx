import React from 'react';
import { getBerita } from '@/app/actions/berita';
import { getProfilDesa } from '@/app/actions/surat';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import BeritaSmartClient from './BeritaSmartClient';

export const dynamic = 'force-dynamic';

export default async function BeritaPage() {
  const [berita, profil] = await Promise.all([getBerita(), getProfilDesa()]);

  const serialized = (berita || []).map((b: any) => ({
    id: b.id,
    judul: b.judul,
    slug: b.slug,
    ringkasan: b.ringkasan || null,
    konten: b.konten || '',
    gambar: b.gambar || null,
    penulis: b.penulis || 'Admin Desa',
    tanggal: (b.tanggal ? new Date(b.tanggal) : new Date()).toISOString(),
    kategori: b.kategori || 'Berita',
  }));

  return (
    <div className="min-h-screen rural-canvas text-[#26201B]">
      <Navbar profil={profil} />
      <BeritaSmartClient
        beritaList={serialized}
        namaDesa={profil?.namaDesa || 'Desa Kediren'}
      />
      <Footer profil={profil} />
    </div>
  );
}
