'use client';

import { useState } from 'react';
import { Loader2, Trash2 } from 'lucide-react';
import { deletePenduduk } from '@/app/actions/penduduk';

export default function DeletePenduduk({ nik }: { nik: string }) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (deleting) return;
    if (confirm('Apakah Anda yakin ingin menghapus data warga ini?')) {
      setDeleting(true);
      try {
        await deletePenduduk(nik);
      } finally {
        setDeleting(false);
      }
    }
  };

  return (
    <button
      type="button"
      disabled={deleting}
      onClick={handleDelete}
      aria-label="Hapus data warga"
      className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all disabled:opacity-50 cursor-pointer"
      title="Hapus Data"
    >
      {deleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
    </button>
  );
}
