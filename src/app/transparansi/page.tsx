import React from 'react';
import { getProfilDesa } from '@/app/actions/surat';
import { getApbdesSummary, getApbdesItems, getProgramKerja, getApbdesKategori } from '@/app/actions/transparansi';
import TransparansiClient from './TransparansiClient';

export default async function TransparansiPage() {
  const nowYear = new Date().getFullYear();
  let activeYear = nowYear;

  const [profil, categories] = await Promise.all([
    getProfilDesa(),
    getApbdesKategori(),
  ]);

  let items = await getApbdesItems(activeYear);
  if (items.length === 0 && activeYear !== 2024) {
    const fallbackItems = await getApbdesItems(2024);
    if (fallbackItems.length > 0) {
      activeYear = 2024;
      items = fallbackItems;
    }
  }

  const [summary, programKerja] = await Promise.all([
    getApbdesSummary(activeYear),
    getProgramKerja(activeYear),
  ]);

  return (
    <TransparansiClient
      profil={profil}
      summary={summary}
      items={items}
      programKerja={programKerja}
      categories={categories}
      currentYear={activeYear}
    />
  );
}
