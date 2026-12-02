import React from 'react';
import {
  ArrowLeft,
  Calendar,
  User,
  Tag,
  Share2,
  Clock,
  Facebook,
  Twitter,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { getBeritaBySlug, getBerita } from '@/app/actions/berita';
import { getProfilDesa } from '@/app/actions/surat';
import { notFound } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default async function BeritaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const berita = await getBeritaBySlug(slug);
  const profil = await getProfilDesa();

  if (!berita) {
    notFound();
  }

  const beritaLainnya = await getBerita(4);
  const filteredBeritaLainnya = beritaLainnya
    .filter((b: any) => b.id !== berita.id)
    .slice(0, 3);

  const articleUrl = `https://desa-kediren.vercel.app/berita/${slug}`;
  const encodedUrl = encodeURIComponent(articleUrl);
  const encodedTitle = encodeURIComponent(`${berita.judul} — ${profil?.namaDesa || 'Desa Kediren'}`);

  return (
    <div className="min-h-screen bg-[#FAF6EE] selection:bg-[#1B4332] selection:text-white flex flex-col">
      <Navbar profil={profil} />

      <main className="flex-1">
        {/* Article Header */}
        <div className="pt-24 sm:pt-32 pb-10 sm:pb-14 bg-[#F6F2EA] border-b border-[#E3DAC8]">
          <div className="max-w-[1000px] mx-auto px-4 sm:px-6">
            <Link
              href="/berita"
              className="inline-flex items-center gap-2 text-[#1B4332] font-bold text-xs uppercase tracking-widest mb-6 sm:mb-8 hover:gap-3 transition-all min-h-[36px]"
            >
              <ArrowLeft size={16} /> Kembali ke Berita Desa
            </Link>

            <div className="space-y-4 sm:space-y-6">
              <span className="inline-block px-3.5 py-1.5 bg-[#E6F0EA] text-[#1B4332] text-[10px] font-black uppercase tracking-widest rounded-xl border border-[#2D6A4F]/25">
                {berita.kategori || 'Berita'}
              </span>
              <h1 className="font-serif text-2xl sm:text-4xl md:text-5xl font-black text-[#26201B] tracking-tight leading-[1.15] break-words">
                {berita.judul}
              </h1>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs sm:text-sm text-[#6B6156] font-medium pt-1">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-[#1B4332] text-[#FFFDF8] rounded-full flex items-center justify-center font-black text-xs shrink-0">
                    {(berita.penulis || 'A').substring(0, 1).toUpperCase()}
                  </div>
                  <span>{berita.penulis || 'Admin Desa'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar size={16} className="text-[#C68B2C]" />
                  <span>
                    {new Date(berita.tanggal).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock size={16} className="text-[#2D6A4F]" />
                  <span>{Math.max(1, Math.ceil(berita.konten.split(' ').length / 200))} Menit Baca</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-10 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            {/* Main Content */}
            <div className="lg:col-span-8 space-y-8 sm:space-y-10 min-w-0">
              {/* Featured Image */}
              {berita.gambar && (
                <div className="rounded-2xl sm:rounded-[32px] overflow-hidden border border-[#E3DAC8] shadow-md bg-[#E6F0EA]">
                  <img
                    src={berita.gambar}
                    alt={berita.judul}
                    className="w-full h-auto object-cover"
                  />
                </div>
              )}

              {/* Article Content */}
              <article className="bg-[#FFFDF8] p-5 sm:p-8 rounded-3xl border border-[#E3DAC8] shadow-sm text-sm sm:text-base text-[#3D352E] leading-relaxed sm:leading-loose break-words overflow-x-auto [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-xl [&_table]:w-full [&_a]:text-[#1B4332] [&_a]:underline [&_h2]:font-serif [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#26201B] [&_h2]:mt-6 [&_h2]:mb-2 [&_p]:mb-4">
                <div dangerouslySetInnerHTML={{ __html: berita.konten.replace(/\n/g, '<br />') }} />
              </article>

              {/* Tags & Share */}
              <div className="pt-8 border-t border-[#E3DAC8] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Tag size={18} className="text-[#1B4332] shrink-0" />
                  <span className="px-3 py-1 bg-[#FFFDF8] text-[#6B6156] text-[10px] font-bold rounded-lg border border-[#E3DAC8]">
                    #SmartDesa
                  </span>
                  <span className="px-3 py-1 bg-[#FFFDF8] text-[#6B6156] text-[10px] font-bold rounded-lg border border-[#E3DAC8]">
                    #KedirenTerdepan
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-bold text-[#6B6156] uppercase tracking-widest">
                    Bagikan:
                  </span>
                  <div className="flex gap-2">
                    <a
                      href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Bagikan ke WhatsApp"
                      className="w-10 h-10 bg-[#E6F0EA] text-[#1B4332] rounded-xl flex items-center justify-center hover:bg-[#1B4332] hover:text-white transition-all border border-[#2D6A4F]/20"
                    >
                      <Share2 size={17} />
                    </a>
                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Bagikan ke Facebook"
                      className="w-10 h-10 bg-[#FFFDF8] text-[#6B6156] rounded-xl flex items-center justify-center hover:bg-[#1B4332] hover:text-white transition-all border border-[#E3DAC8]"
                    >
                      <Facebook size={17} />
                    </a>
                    <a
                      href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Bagikan ke X / Twitter"
                      className="w-10 h-10 bg-[#FFFDF8] text-[#6B6156] rounded-xl flex items-center justify-center hover:bg-[#1B4332] hover:text-white transition-all border border-[#E3DAC8]"
                    >
                      <Twitter size={17} />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-4 space-y-8 sm:space-y-10">
              {/* Berita Lainnya */}
              <div className="bg-[#FFFDF8] p-6 rounded-3xl border border-[#E3DAC8] shadow-sm space-y-5">
                <h3 className="font-serif text-lg font-bold text-[#26201B] flex items-center gap-2">
                  <Sparkles size={18} className="text-[#C68B2C]" /> Berita Terkait
                </h3>
                {filteredBeritaLainnya.length === 0 ? (
                  <p className="text-xs text-[#6B6156]">Belum ada berita lainnya.</p>
                ) : (
                  <div className="space-y-4">
                    {filteredBeritaLainnya.map((item: any) => (
                      <Link
                        key={item.id}
                        href={`/berita/${item.slug}`}
                        className="group flex gap-3.5 items-start"
                      >
                        <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 bg-[#E6F0EA] border border-[#E3DAC8]">
                          {item.gambar ? (
                            <img
                              src={item.gambar}
                              alt={item.judul}
                              className="w-full h-full object-cover group-hover:scale-105 transition-all"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#1B4332]/25">
                              <Tag size={22} />
                            </div>
                          )}
                        </div>
                        <div className="space-y-1 min-w-0">
                          <h4 className="text-sm font-bold text-[#26201B] group-hover:text-[#1B4332] transition-colors line-clamp-2 leading-snug">
                            {item.judul}
                          </h4>
                          <p className="text-[10px] text-[#8B7F72] font-bold uppercase tracking-wider">
                            {new Date(item.tanggal).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Portal Warga CTA */}
              <div className="bg-[#1B4332] p-6 sm:p-8 rounded-3xl text-[#FFFDF8] relative overflow-hidden group border border-[#2D6A4F]">
                <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-700 text-white pointer-events-none">
                  <User size={120} />
                </div>
                <div className="relative z-10 space-y-4">
                  <h3 className="font-serif text-xl font-bold leading-tight">
                    Layanan Mandiri Warga
                  </h3>
                  <p className="text-[#D8E8DF]/85 text-xs leading-relaxed">
                    Ajukan surat keterangan online, cek data keluarga, dan sampaikan aspirasi langsung dari Portal Warga Smart Desa.
                  </p>
                  <Link
                    href="/login?tab=warga"
                    className="w-full py-3 bg-[#C68B2C] hover:bg-[#B07A22] text-[#FFFDF8] rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all flex items-center justify-center gap-2"
                  >
                    Masuk Portal Warga <ArrowUpRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer profil={profil} />
    </div>
  );
}


