import React from 'react';
import { getAllBerita } from '@/app/actions/berita';
import BeritaDashboardClient, { type AdminBeritaRow } from './BeritaDashboardClient';

export default async function BeritaDashboard() {
  const berita = await getAllBerita();

  const serialized: AdminBeritaRow[] = berita.map((b) => ({
    id: b.id,
    judul: b.judul,
    slug: b.slug,
    gambar: b.gambar,
    kategori: b.kategori,
    penulis: b.penulis,
    tanggal: b.tanggal instanceof Date ? b.tanggal.toISOString() : String(b.tanggal),
    isPublished: b.isPublished,
  }));

  return <BeritaDashboardClient initialBerita={serialized} />;
}
