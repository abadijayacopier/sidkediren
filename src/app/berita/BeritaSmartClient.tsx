'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Calendar,
  User,
  ArrowUpRight,
  Clock,
  Newspaper,
  Share2,
  Megaphone,
} from 'lucide-react';

interface BeritaItem {
  id: number;
  judul: string;
  slug: string;
  ringkasan: string | null;
  konten: string;
  gambar: string | null;
  penulis: string | null;
  tanggal: string;
  kategori: string | null;
}

export default function BeritaSmartClient({
  beritaList,
  namaDesa,
}: {
  beritaList: BeritaItem[];
  namaDesa: string;
}) {
  const [search, setSearch] = useState('');
  const [selectedKat, setSelectedKat] = useState('Semua');

  const categories = useMemo(() => {
    const set = new Set<string>(['Semua']);
    beritaList.forEach((b) => {
      if (b.kategori) set.add(b.kategori);
    });
    return Array.from(set);
  }, [beritaList]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return beritaList.filter((b) => {
      const matchKat = selectedKat === 'Semua' || b.kategori === selectedKat;
      const matchQ =
        !q ||
        b.judul.toLowerCase().includes(q) ||
        (b.ringkasan || '').toLowerCase().includes(q) ||
        b.konten.toLowerCase().includes(q);
      return matchKat && matchQ;
    });
  }, [beritaList, search, selectedKat]);

  const featured = filtered[0];
  const rest = filtered.slice(1);

  const shareWhatsApp = (judul: string, slug: string) => {
    const url = typeof window !== 'undefined' ? `${window.location.origin}/berita/${slug}` : '';
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`📰 Kabar ${namaDesa}: ${judul}\nBaca selengkapnya: ${url}`)}`,
      '_blank'
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-20 space-y-8">
      {/* Smart Desa News Masthead */}
      <section className="rounded-3xl bg-[#1B4332] text-[#FFFDF8] p-5 sm:p-10 border border-[#2D6A4F] shadow-lg flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C68B2C]/25 border border-[#E8B85C]/40 text-[#FBF3E0] text-xs font-bold">
            <Newspaper size={14} className="text-[#E8B85C]" /> Berita &amp; Kabar Smart Desa
          </span>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
            Warta Terkini {namaDesa}
          </h1>
          <p className="text-sm text-[#D8E8DF]/85 leading-relaxed">
            Informasi pembangunan, pengumuman pelayanan desa, agenda Posyandu &amp; PKK, hingga kisah inovasi warga secara transparan dan aktual.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8C9B8]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari berita atau pengumuman..."
            aria-label="Cari berita atau pengumuman"
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-xs font-semibold text-white placeholder:text-[#C6DDD0]/70 focus:outline-none focus:ring-2 focus:ring-[#E8B85C]/50"
          />
        </div>
      </section>

      {/* Category Chips */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {categories.map((kat) => (
            <button
              key={kat}
              type="button"
              onClick={() => setSelectedKat(kat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                selectedKat === kat
                  ? 'bg-[#1B4332] text-[#FFFDF8]'
                  : 'bg-[#FFFDF8] text-[#6B6156] border border-[#E3DAC8] hover:border-[#2D6A4F]'
              }`}
            >
              {kat}
            </button>
          ))}
        </div>
        <Link
          href="/lapor"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B8502A] hover:underline"
        >
          <Megaphone size={14} /> Punya kabar / aduan warga? Laporkan di sini →
        </Link>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] p-10 sm:p-14 text-center space-y-2">
          <Newspaper size={36} className="text-[#B8AFA0] mx-auto" />
          <p className="font-serif font-bold text-lg text-[#26201B]">Belum ada artikel berita</p>
          <p className="text-xs text-[#6B6156]">
            Berita yang diterbitkan oleh perangkat desa akan tampil otomatis di sini.
          </p>
        </div>
      ) : (
        <>
          {/* Featured Top Story */}
          {featured && (
            <article className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-sm overflow-hidden grid lg:grid-cols-12">
              <div className="lg:col-span-6 bg-[#E6F0EA] min-h-[220px] sm:min-h-[260px] relative">
                {featured.gambar ? (
                  <img
                    src={featured.gambar}
                    alt={featured.judul}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#1B4332]/25">
                    <Newspaper size={72} />
                  </div>
                )}
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#1B4332] text-[#FBF3E0] text-[10px] font-extrabold uppercase tracking-wider">
                  Berita Utama · {featured.kategori || 'Desa'}
                </span>
              </div>

              <div className="lg:col-span-6 p-5 sm:p-8 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[#6B6156] font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={13} className="text-[#C68B2C]" />
                      {new Date(featured.tanggal).toLocaleDateString('id-ID', { dateStyle: 'long' })}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <User size={13} className="text-[#2D6A4F]" />
                      {featured.penulis || 'Admin Desa'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={13} /> {Math.max(1, Math.ceil(featured.konten.split(' ').length / 200))} mnt baca
                    </span>
                  </div>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#26201B] leading-snug">
                    {featured.judul}
                  </h2>
                  <p className="text-sm text-[#6B6156] line-clamp-3 leading-relaxed">
                    {featured.ringkasan || featured.konten.slice(0, 200) + '...'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-[#ECE5D8]">
                  <Link
                    href={`/berita/${featured.slug}`}
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 min-h-[40px] rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] text-xs font-bold transition-colors"
                  >
                    Baca Selengkapnya <ArrowUpRight size={14} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => shareWhatsApp(featured.judul, featured.slug)}
                    aria-label={`Bagikan ${featured.judul} ke WhatsApp`}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-w-[40px] min-h-[40px] rounded-xl bg-[#E6F0EA] hover:bg-[#D5E6DC] text-[#1B4332] text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Share2 size={13} /> Bagikan WA
                  </button>
                </div>
              </div>
            </article>
          )}

          {/* Grid of Remaining Articles */}
          {rest.length > 0 && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {rest.map((item) => (
                <article
                  key={item.id}
                  className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] hover:border-[#2D6A4F]/60 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="h-44 bg-[#E6F0EA] relative overflow-hidden">
                      {item.gambar ? (
                        <img
                          src={item.gambar}
                          alt={item.judul}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#1B4332]/25">
                          <Newspaper size={44} />
                        </div>
                      )}
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-lg bg-[#FFFDF8]/95 text-[#1B4332] text-[10px] font-extrabold uppercase">
                        {item.kategori || 'Berita'}
                      </span>
                    </div>
                    <div className="p-5 space-y-2">
                      <p className="text-[11px] text-[#8B7F72] font-semibold">
                        {new Date(item.tanggal).toLocaleDateString('id-ID', { dateStyle: 'medium' })} ·{' '}
                        {item.penulis || 'Admin Desa'}
                      </p>
                      <h3 className="font-serif font-bold text-base text-[#26201B] leading-snug line-clamp-2">
                        {item.judul}
                      </h3>
                      <p className="text-xs text-[#6B6156] line-clamp-2 leading-relaxed">
                        {item.ringkasan || item.konten.slice(0, 120) + '...'}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 py-3 bg-[#FAF6EE] border-t border-[#ECE5D8] flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/berita/${item.slug}`}
                      className="text-xs font-bold text-[#1B4332] hover:underline inline-flex items-center gap-1 min-h-[36px]"
                    >
                      Baca Artikel <ArrowUpRight size={13} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => shareWhatsApp(item.judul, item.slug)}
                      aria-label={`Bagikan ${item.judul} ke WhatsApp`}
                      className="text-[11px] font-bold text-[#6B6156] hover:text-[#1B4332] inline-flex items-center justify-center gap-1 min-w-[36px] min-h-[36px] px-2 rounded-lg hover:bg-[#E6F0EA]/60 transition-colors cursor-pointer"
                    >
                      <Share2 size={12} /> Share
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
