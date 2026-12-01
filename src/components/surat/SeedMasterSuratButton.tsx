'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Loader2 } from 'lucide-react';
import Swal from 'sweetalert2';
import { seedMasterSuratLengkap } from '@/app/actions/seed-master-surat';

export default function SeedMasterSuratButton({ compact = false }: { compact?: boolean }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSync = async () => {
    const confirm = await Swal.fire({
      title: 'Sinkronkan 14 Template Surat Nasional?',
      text: 'Menambahkan otomatis template surat standar Kemendagri (Pengantar RT/RW, Domisili, SKTM, SKU, Kelahiran, Kematian, Pindah, Nikah N1–N4, SKCK, Belum Menikah, Penghasilan Ortu, Kehilangan, Izin Keramaian, Beda Nama). Template yang sudah ada tidak akan tertimpa.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#1B4332',
      cancelButtonColor: '#6B6156',
      confirmButtonText: 'Ya, Sinkronkan',
      cancelButtonText: 'Batal',
    });

    if (!confirm.isConfirmed) return;

    setLoading(true);
    try {
      const res = await seedMasterSuratLengkap();
      if (!res.success) {
        Swal.fire('Gagal', res.error || 'Tidak dapat menyinkronkan template surat.', 'error');
        return;
      }

      await Swal.fire({
        icon: 'success',
        title: 'Template Nasional Tersinkron!',
        html: `<p style="font-size:13px;color:#555"><b>${res.createdCount}</b> template baru ditambahkan, <b>${res.updatedCount}</b> template sudah tersedia (total standar: ${res.totalStandard} jenis surat).</p>`,
        confirmButtonColor: '#1B4332',
      });
      router.refresh();
    } catch (e: any) {
      Swal.fire('Error', e?.message || 'Terjadi kesalahan saat sinkronisasi.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSync}
      disabled={loading}
      className={`inline-flex items-center justify-center gap-2 bg-[#C68B2C] hover:bg-[#A66E1B] text-[#FFFDF8] rounded-xl font-bold transition-all shadow-sm disabled:opacity-60 cursor-pointer ${
        compact ? 'px-4 py-2.5 text-xs' : 'px-5 py-3 text-xs sm:text-sm'
      }`}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
      <span>{loading ? 'Menyinkronkan...' : 'Sinkron 14 Template Nasional'}</span>
    </button>
  );
}
