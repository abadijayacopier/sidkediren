"use client";

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Search,
  MapPin,
  Palmtree,
  ShoppingBag,
  ExternalLink,
  Phone,
  Map as MapIcon,
  X,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function PotensiClient({ profil, initialItems }: { profil: any, initialItems?: any[] }) {
  const [activeFilter, setActiveFilter] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<any>(null);

  useEffect(() => {
    if (!selectedItem) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedItem(null);
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [selectedItem]);

  const rawPhone = (profil?.telepon || '6285655620979').replace(/\D/g, '');
  const waNumber = rawPhone.startsWith('0') ? `62${rawPhone.slice(1)}` : rawPhone || '6285655620979';

  const batikPattern = `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l15 30-15 30L15 30z' fill='%23154212' fill-opacity='0.05'/%3E%3C/svg%3E")`;

  const defaultWisata = [
    {
      id: -1,
      kategori: 'WISATA',
      judul: 'Curug Makmur Sentosa',
      deskripsi: 'Air terjun setinggi 30 meter dengan kolam alami yang jernih, dikelilingi oleh hutan bambu yang asri.',
      gambar: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?q=80&w=1200&auto=format&fit=crop',
      lokasi: 'Dusun Timur, Desa Kediren',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Desa+Kediren+Lembeyan+Magetan',
    },
    {
      id: -2,
      kategori: 'WISATA',
      judul: 'Persawahan Terasering',
      deskripsi: 'Hamparan sawah terasering hijau subur khas lereng gunung dengan udara sejuk pagi hari.',
      gambar: 'https://images.unsplash.com/photo-1552072092-25042fd34b77?q=80&w=800&auto=format&fit=crop',
      lokasi: 'Dusun Barat, Desa Kediren',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Desa+Kediren+Lembeyan+Magetan',
    },
    {
      id: -3,
      kategori: 'WISATA',
      judul: 'Puncak Bukit Juyu',
      deskripsi: 'Keindahan panorama matahari terbit terbaik di atas bukit Desa Kediren.',
      gambar: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?q=80&w=800&auto=format&fit=crop',
      lokasi: 'Dusun Utara, Desa Kediren',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Desa+Kediren+Lembeyan+Magetan',
    },
  ];

  const defaultUMKM = [
    {
      id: -4,
      kategori: 'UMKM',
      judul: 'Tenun Ikat Kediren',
      deskripsi: 'Ditenun secara manual dengan pewarna alami, menghasilkan motif yang unik dan tahan lama.',
      gambar: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=800&auto=format&fit=crop',
      harga: 'Rp 350.000+',
      isBestSeller: true,
    },
    {
      id: -5,
      kategori: 'UMKM',
      judul: 'Kopi Robusta Lereng Juyu',
      deskripsi: 'Kopi robusta organik aromatik diproses tradisional oleh petani lokal Kediren.',
      gambar: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=600&auto=format&fit=crop',
      harga: 'Rp 45.000',
    },
    {
      id: -6,
      kategori: 'UMKM',
      judul: 'Kerajinan Bambu Lestari',
      deskripsi: 'Wadah dan hiasan anyaman bambu premium hasil karya perajin Desa Kediren.',
      gambar: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=600&auto=format&fit=crop',
      harga: 'Rp 25.000',
    },
    {
      id: -7,
      kategori: 'UMKM',
      judul: 'Madu Hutan Murni',
      deskripsi: 'Madu lebah liar asli hutan Kediren berkualitas tinggi tanpa bahan tambahan.',
      gambar: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?q=80&w=600&auto=format&fit=crop',
      harga: 'Rp 85.000',
    },
  ];

  const allItems = initialItems && initialItems.length > 0 ? initialItems : [...defaultWisata, ...defaultUMKM];

  const filteredWisata = allItems.filter(
    (item) =>
      item.kategori === 'WISATA' &&
      (item.judul.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.deskripsi?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const featuredWisata = filteredWisata[0];
  const otherWisata = filteredWisata.slice(1);

  const filteredUMKM = allItems.filter(
    (item) =>
      item.kategori === 'UMKM' &&
      (item.judul.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.deskripsi?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const featuredUMKM = filteredUMKM.find((item) => item.isBestSeller) || filteredUMKM[0];
  const otherUMKM = filteredUMKM.filter((item) => item.id !== featuredUMKM?.id);

  const buildOrderWaUrl = (item: any) =>
    `https://wa.me/${waNumber}?text=${encodeURIComponent(
      `Halo Admin Desa Kediren, saya tertarik dengan ${item.kategori === 'UMKM' ? 'produk UMKM' : 'destinasi'} "${item.judul}". Mohon info lebih lanjut.`
    )}`;

  return (
    <div className="min-h-screen bg-[#f8f9ff] font-arial selection:bg-[#154212] selection:text-white overflow-x-clip text-[#0b1c30]">
      <Navbar profil={profil} />

      <main className="pt-16 sm:pt-[68px]">
        {/* Hero Section - Responsive min-height */}
        <section className="relative min-h-[480px] sm:min-h-[540px] py-16 sm:py-20 flex items-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img
              src="https://images.unsplash.com/photo-1596401057633-54a8fe8ef647?q=80&w=1500&auto=format&fit=crop"
              alt="Desa Kediren Rice Fields"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0b1c30]/92 via-[#0b1c30]/60 to-[#0b1c30]/25"></div>
            <div className="absolute inset-0 batik-pattern opacity-10" style={{ backgroundImage: batikPattern }}></div>
          </div>

          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 relative z-10 w-full">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="max-w-2xl text-white"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#a1d494] text-[#154212] rounded-full text-[10px] font-bold tracking-widest uppercase mb-5 shadow-lg shadow-emerald-900/20">
                <Palmtree size={14} /> Eksplorasi Kediren
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-[54px] font-bold leading-[1.12] mb-5 tracking-tight">
                Harmoni Alam &amp; <br />
                <span className="text-[#a1d494]">Kreativitas Lokal</span>
              </h2>
              <p className="text-base sm:text-lg md:text-xl text-white/85 mb-8 sm:mb-10 leading-relaxed font-light">
                Temukan keindahan tersembunyi dan produk unggulan dari tangan terampil warga Desa Kediren.
              </p>

              {/* Search & Filter Bar */}
              <div className="bg-white/12 backdrop-blur-md p-2 rounded-2xl border border-white/20 shadow-2xl flex flex-col md:flex-row items-stretch md:items-center gap-2">
                <div className="flex-1 flex items-center gap-3 px-3 sm:px-4 py-2 w-full">
                  <Search size={19} className="text-white/70 shrink-0" />
                  <input
                    type="text"
                    placeholder="Cari destinasi atau produk UMKM..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-transparent border-none focus:outline-none focus:ring-0 text-white placeholder:text-white/55 w-full min-w-0 text-sm font-bold"
                  />
                </div>
                <div className="grid grid-cols-3 sm:flex items-center gap-1.5 w-full md:w-auto p-1">
                  <FilterChip label="Semua" active={activeFilter === 'Semua'} onClick={() => setActiveFilter('Semua')} />
                  <FilterChip label="Wisata" active={activeFilter === 'Wisata'} onClick={() => setActiveFilter('Wisata')} />
                  <FilterChip label="UMKM" active={activeFilter === 'UMKM'} onClick={() => setActiveFilter('UMKM')} />
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Destinasi Wisata Section */}
        {(activeFilter === 'Semua' || activeFilter === 'Wisata') && (
          <section id="wisata-section" className="py-14 sm:py-20 bg-white">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-10 sm:mb-12">
                <div>
                  <span className="text-[#154212] font-bold tracking-[0.2em] text-xs uppercase">Destinasi</span>
                  <h3 className="text-2xl sm:text-3xl font-bold text-[#0b1c30] mt-2 tracking-tight">Pesona Alam Kediren</h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveFilter('Wisata');
                    setSearchQuery('');
                  }}
                  className="inline-flex items-center gap-2 text-[#154212] text-sm font-bold hover:underline transition-all cursor-pointer"
                >
                  Lihat Semua Wisata <ArrowRight size={17} />
                </button>
              </div>

              {filteredWisata.length === 0 ? (
                <div className="text-center py-10 text-slate-400 font-bold text-sm">
                  Tidak ada destinasi wisata yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
                  {/* Main Featured Card */}
                  {featuredWisata && (
                    <motion.div
                      whileInView={{ opacity: 1, x: 0 }}
                      initial={{ opacity: 0, x: -20 }}
                      viewport={{ once: true }}
                      className="lg:col-span-8 relative group rounded-[24px] overflow-hidden min-h-[380px] sm:min-h-0 sm:aspect-[16/10] shadow-xl"
                    >
                      <img
                        src={featuredWisata.gambar || 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?q=80&w=1200&auto=format&fit=crop'}
                        alt={featuredWisata.judul}
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0b1c30]/95 via-[#0b1c30]/40 to-transparent"></div>
                      <div className="relative sm:absolute sm:inset-x-10 sm:bottom-10 p-5 sm:p-0 pt-36 sm:pt-0 text-white">
                        <div className="flex items-center gap-2 text-[#a1d494] text-xs font-bold uppercase tracking-widest mb-2.5">
                          <MapPin size={14} /> Wisata Alam
                        </div>
                        <h4 className="text-2xl sm:text-3xl font-bold mb-3 tracking-tight">{featuredWisata.judul}</h4>
                        <p className="text-white/80 text-sm sm:text-base max-w-xl mb-6 leading-relaxed line-clamp-2">
                          {featuredWisata.deskripsi}
                        </p>
                        <div className="flex flex-wrap gap-3">
                          <a
                            href={featuredWisata.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${featuredWisata.judul} Desa Kediren Magetan`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-5 sm:px-7 py-3 bg-[#154212] text-white rounded-xl font-bold hover:brightness-110 transition-all inline-flex items-center gap-2 text-xs sm:text-sm"
                          >
                            Kunjungi Lokasi <ExternalLink size={15} />
                          </a>
                          <button
                            type="button"
                            onClick={() => setSelectedItem(featuredWisata)}
                            className="px-5 sm:px-7 py-3 bg-white/15 backdrop-blur-md border border-white/30 rounded-xl font-bold hover:bg-white/25 transition-all text-xs sm:text-sm cursor-pointer"
                          >
                            Detail Destinasi
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Smaller Cards Stack */}
                  <div className="lg:col-span-4 flex flex-col gap-5 sm:gap-8">
                    {otherWisata.length > 0 ? (
                      otherWisata.map((item: any) => (
                        <SmallWisataCard
                          key={item.id}
                          image={item.gambar || 'https://images.unsplash.com/photo-1552072092-25042fd34b77?q=80&w=800&auto=format&fit=crop'}
                          title={item.judul}
                          location={item.lokasi || 'Desa Kediren'}
                          onClick={() => setSelectedItem(item)}
                        />
                      ))
                    ) : (
                      <div className="flex-1 flex items-center justify-center border border-dashed border-slate-200 rounded-[20px] p-6 text-center text-xs text-slate-400 font-medium">
                        Destinasi lainnya segera hadir
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* UMKM Section - Product Showcase */}
        {(activeFilter === 'Semua' || activeFilter === 'UMKM') && (
          <section id="umkm-section" className="py-14 sm:py-20 bg-[#f8f9ff] relative overflow-hidden">
            <div className="absolute inset-0 batik-pattern opacity-[0.03] pointer-events-none" style={{ backgroundImage: batikPattern }}></div>
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 relative z-10">
              <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
                <span className="text-[#154212] font-bold tracking-[0.2em] text-xs uppercase">Produk Unggulan</span>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#0b1c30] mt-2 tracking-tight">Karya Kreatif Warga</h3>
                <p className="text-[#42493e] mt-3 sm:mt-4 leading-relaxed text-sm sm:text-base">
                  Mendukung ekonomi lokal melalui kurasi produk tangan pertama berkualitas tinggi dari Desa Kediren.
                </p>
              </div>

              {filteredUMKM.length === 0 ? (
                <div className="text-center py-10 text-slate-400 font-bold text-sm">
                  Tidak ada produk UMKM yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                  {/* Product Card 1 - Main Feature */}
                  {featuredUMKM && (
                    <motion.div
                      whileInView={{ opacity: 1, y: 0 }}
                      initial={{ opacity: 0, y: 20 }}
                      viewport={{ once: true }}
                      className="md:col-span-2 bg-white rounded-[24px] overflow-hidden flex flex-col md:flex-row shadow-lg border border-[#eff4ff] group"
                    >
                      <div className="md:w-1/2 h-64 md:h-auto overflow-hidden">
                        <img
                          src={featuredUMKM.gambar || 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=800&auto=format&fit=crop'}
                          alt={featuredUMKM.judul}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      </div>
                      <div className="md:w-1/2 p-6 sm:p-10 flex flex-col justify-center">
                        {featuredUMKM.isBestSeller && (
                          <div className="inline-flex px-3 py-1 bg-[#2d5a27]/10 text-[#154212] rounded-full text-[10px] font-bold uppercase tracking-widest mb-4 sm:mb-6 w-fit">
                            Best Seller
                          </div>
                        )}
                        <h4 className="text-xl sm:text-2xl font-bold text-[#0b1c30] mb-3">{featuredUMKM.judul}</h4>
                        <p className="text-[#42493e] text-sm leading-relaxed mb-6 line-clamp-3">{featuredUMKM.deskripsi}</p>
                        <div className="flex items-center justify-between gap-3 mt-auto">
                          <div>
                            <span className="text-xs text-[#42493e]/60 block mb-0.5">Mulai Dari</span>
                            <span className="text-lg sm:text-xl font-bold text-[#154212]">{featuredUMKM.harga || 'Hubungi Kami'}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedItem(featuredUMKM)}
                            aria-label={`Lihat detail ${featuredUMKM.judul}`}
                            className="w-12 h-12 bg-[#154212] text-white rounded-full flex items-center justify-center hover:scale-105 transition-all shadow-lg shadow-emerald-900/20 cursor-pointer shrink-0"
                          >
                            <ShoppingBag size={20} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Other Products Grid */}
                  {otherUMKM.map((item: any) => (
                    <ProductCard
                      key={item.id}
                      image={item.gambar || 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=600&auto=format&fit=crop'}
                      title={item.judul}
                      price={item.harga || 'Hubungi Kami'}
                      onOpenDetail={() => setSelectedItem(item)}
                    />
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      setActiveFilter('UMKM');
                      setSearchQuery('');
                      document.getElementById('umkm-section')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="bg-[#154212] rounded-[24px] p-7 sm:p-8 flex flex-col justify-center text-left text-white relative overflow-hidden group cursor-pointer"
                  >
                    <div className="absolute top-[-20px] right-[-20px] w-40 h-40 batik-pattern opacity-10" style={{ backgroundImage: batikPattern }}></div>
                    <h4 className="text-2xl font-bold mb-4 relative z-10 tracking-tight leading-tight">Lihat Katalog Lengkap UMKM</h4>
                    <p className="text-white/70 text-sm mb-8 relative z-10">Dukung produk lokal untuk kemajuan ekonomi desa.</p>
                    <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-widest relative z-10">
                      Lihat Semua <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform" />
                    </div>
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* CTA Section - Invitation */}
        <section className="py-16 sm:py-24 bg-white">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <motion.div
              whileInView={{ opacity: 1, scale: 1 }}
              initial={{ opacity: 0, scale: 0.97 }}
              viewport={{ once: true }}
              className="bg-[#0b1c30] rounded-3xl sm:rounded-[32px] p-7 sm:p-12 md:p-20 text-center relative overflow-hidden text-white"
            >
              <div className="absolute inset-0 batik-pattern opacity-10" style={{ backgroundImage: batikPattern }}></div>
              <div className="relative z-10 max-w-3xl mx-auto">
                <h3 className="text-2xl sm:text-4xl md:text-5xl font-bold mb-6 sm:mb-8 tracking-tight italic">
                  Ingin Berwisata ke Desa Kami?
                </h3>
                <p className="text-white/75 text-base sm:text-lg mb-8 sm:mb-12 leading-relaxed font-light">
                  Kami siap menyambut kedatangan Anda dengan kehangatan khas Desa Kediren. Dapatkan panduan wisata lengkap dan info paket kunjungan.
                </p>
                <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-4 sm:gap-6">
                  <a
                    href={`https://wa.me/${waNumber}?text=${encodeURIComponent('Halo Admin Wisata Desa Kediren, saya ingin informasi kunjungan wisata & produk UMKM.')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-8 py-4 bg-[#a1d494] text-[#154212] rounded-xl font-bold inline-flex items-center justify-center gap-3 hover:brightness-110 transition-all text-sm sm:text-base"
                  >
                    <Phone size={19} /> Hubungi Admin Wisata
                  </a>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Desa+Kediren+Lembeyan+Magetan"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-8 py-4 border border-white/30 text-white rounded-xl font-bold hover:bg-white/10 transition-all inline-flex items-center justify-center gap-3 text-sm sm:text-base"
                  >
                    <MapIcon size={19} /> Buka Peta Wisata
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Item Detail Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-[100] bg-slate-900/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedItem(null);
          }}
        >
          <div className="bg-white rounded-3xl w-full max-w-lg max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-100">
            <div className="relative h-52 sm:h-60 bg-slate-100 shrink-0">
              <img
                src={selectedItem.gambar || 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?q=80&w=1000&auto=format&fit=crop'}
                alt={selectedItem.judul}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Tutup detail potensi"
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/50 text-white hover:bg-black/75 flex items-center justify-center cursor-pointer"
              >
                <X size={20} />
              </button>
              <span className="absolute bottom-3 left-4 px-3 py-1 rounded-full bg-[#154212] text-white text-[10px] font-black uppercase tracking-widest">
                {selectedItem.kategori}
              </span>
            </div>
            <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-3">
              <h4 className="text-xl font-black text-[#0b1c30]">{selectedItem.judul}</h4>
              {selectedItem.lokasi && (
                <p className="text-xs font-bold text-[#154212] flex items-center gap-1.5">
                  <MapPin size={14} /> {selectedItem.lokasi}
                </p>
              )}
              {selectedItem.harga && (
                <p className="text-lg font-black text-[#154212]">{selectedItem.harga}</p>
              )}
              <p className="text-sm text-slate-600 leading-relaxed">{selectedItem.deskripsi}</p>
            </div>
            <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 flex flex-wrap gap-2.5 justify-end shrink-0">
              {selectedItem.kategori === 'WISATA' && (
                <a
                  href={selectedItem.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${selectedItem.judul} Desa Kediren Magetan`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-[#0b1c30] rounded-xl font-bold text-xs hover:bg-slate-100"
                >
                  <ExternalLink size={14} /> Google Maps
                </a>
              )}
              <a
                href={buildOrderWaUrl(selectedItem)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#154212] text-white rounded-xl font-bold text-xs hover:brightness-110"
              >
                <Phone size={14} /> Hubungi via WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}

      <Footer profil={profil} />
    </div>
  );
}

function FilterChip({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 sm:px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer text-center ${
        active ? 'bg-white text-[#154212] shadow-lg' : 'text-white/75 hover:text-white hover:bg-white/10'
      }`}
    >
      {label}
    </button>
  );
}

function SmallWisataCard({
  image,
  title,
  location,
  onClick,
}: {
  image: string;
  title: string;
  location: string;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -4 }}
      className="relative aspect-[16/9] w-full text-left rounded-[20px] overflow-hidden shadow-lg group cursor-pointer"
    >
      <img src={image} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b1c30]/85 via-transparent to-transparent"></div>
      <div className="absolute bottom-5 left-5 right-5">
        <h5 className="text-white font-bold text-lg mb-1">{title}</h5>
        <div className="flex items-center gap-1 text-white/75 text-[10px] font-bold uppercase tracking-widest">
          <MapPin size={11} /> {location}
        </div>
      </div>
    </motion.button>
  );
}

function ProductCard({
  image,
  title,
  price,
  onOpenDetail,
}: {
  image: string;
  title: string;
  price: string;
  onOpenDetail: () => void;
}) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-white rounded-[24px] overflow-hidden shadow-lg border border-[#eff4ff] group flex flex-col"
    >
      <div className="h-56 overflow-hidden relative">
        <img src={image} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
        <button
          type="button"
          onClick={onOpenDetail}
          aria-label={`Lihat produk ${title}`}
          className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center text-[#154212] shadow-sm hover:bg-[#154212] hover:text-white transition-all cursor-pointer"
        >
          <ShoppingBag size={18} />
        </button>
      </div>
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-3">
        <h5 className="font-bold text-[#0b1c30] line-clamp-1">{title}</h5>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#154212] font-bold">{price}</span>
          <button
            type="button"
            onClick={onOpenDetail}
            className="text-[11px] font-bold text-[#154212] uppercase tracking-wider hover:underline transition-colors py-1 cursor-pointer"
          >
            Detail Produk
          </button>
        </div>
      </div>
    </motion.div>
  );
}
