'use client';

import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

interface HeroSliderProps {
  images: string[];
  title?: string;
  subtitle?: string;
}

export default function HeroSlider({ images, title, subtitle }: HeroSliderProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (images.length <= 1) return;
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [images]);

  if (!images || images.length === 0) return null;

  return (
    <div className="relative w-full h-[340px] sm:h-[420px] md:h-[500px] overflow-hidden bg-slate-900 group">
      {/* Image Layer */}
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          <img src={images[index]} alt="Hero Slide" className="w-full h-full object-cover" />
        </motion.div>
      </AnimatePresence>

      {/* Gradient Overlay */}
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/70 via-black/30 to-black/10" />

      {/* Content */}
      <div className="absolute inset-0 z-20 flex flex-col justify-end px-5 sm:px-16 pb-12 sm:pb-16">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.65 }}>
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white mb-3 leading-tight drop-shadow-lg max-w-2xl">
            {title || "Sistem Informasi Desa Kediren"}
          </h1>
          <p className="text-sm sm:text-base text-white/85 mb-5 sm:mb-6 max-w-xl leading-relaxed drop-shadow line-clamp-3 sm:line-clamp-none">
            {subtitle || "Portal pelayanan publik yang cepat, transparan, dan akuntabel."}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/layanan/pengajuan"
              className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 bg-[#1a6b3c] text-white rounded-xl text-xs sm:text-sm font-bold hover:bg-[#145a30] transition-colors shadow-lg"
            >
              Ajukan Surat Online
            </Link>
            <Link
              href="/berita"
              className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 bg-white/15 backdrop-blur-md border border-white/30 text-white rounded-xl text-xs sm:text-sm font-bold hover:bg-white/25 transition-colors"
            >
              Kabar Desa
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Arrow Controls (hidden on narrow phones to prevent overlapping hero copy) */}
      {images.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Slide sebelumnya"
            onClick={() => setIndex((prev) => (prev - 1 + images.length) % images.length)}
            className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 bg-black/35 hover:bg-black/60 text-white rounded-full items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            aria-label="Slide berikutnya"
            onClick={() => setIndex((prev) => (prev + 1) % images.length)}
            className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 bg-black/35 hover:bg-black/60 text-white rounded-full items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight size={20} />
          </button>
        </>
      )}

      {/* Dots with generous touch area */}
      {images.length > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Tampilkan slide ${i + 1}`}
              onClick={() => setIndex(i)}
              className="p-2 flex items-center justify-center cursor-pointer"
            >
              <span
                className={`block h-2.5 rounded-full transition-all border border-white/70 ${
                  index === i ? 'w-6 bg-white' : 'w-2.5 bg-transparent'
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
