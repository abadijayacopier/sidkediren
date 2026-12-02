'use client';

import React, { useRef, useState } from 'react';
import { Upload, Download, Loader2, FileSpreadsheet } from 'lucide-react';
import { importPendudukFromExcel, downloadTemplateExcel } from '@/app/actions/import';
import Swal from 'sweetalert2';

export default function ImportButton() {
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownloadTemplate = async () => {
    setDownloading(true);
    try {
      const base64 = await downloadTemplateExcel();
      
      const byteCharacters = atob(base64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = `Template_Import_Penduduk.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      Swal.fire('Gagal!', 'Gagal mengunduh template.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      Swal.fire('Format Salah', 'Pastikan Anda mengunggah file Excel (.xlsx atau .xls).', 'warning');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const res = await importPendudukFromExcel(formData);
      
      if (res?.success) {
        Swal.fire(
          'Berhasil!', 
          `Berhasil mengimpor ${res.imported} data warga.${res.failed ? ` (Gagal: ${res.failed} baris)` : ''}`, 
          'success'
        );
      } else {
        Swal.fire('Gagal', res?.message || 'Gagal mengimpor data.', 'error');
      }
    } catch (err) {
      Swal.fire('Error', 'Terjadi kesalahan sistem saat mengimpor.', 'error');
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex items-center gap-2 w-full sm:w-auto">
      <input 
        type="file" 
        accept=".xlsx, .xls" 
        className="hidden" 
        ref={fileInputRef}
        onChange={handleFileChange}
      />
      
      <div className="flex w-full sm:w-auto gap-2">
        <button
          type="button"
          onClick={handleDownloadTemplate}
          disabled={downloading}
          className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-2 bg-[#FAF6EE] border border-[#E3DAC8] text-[#26201B] rounded-xl hover:bg-[#F6F2EA] transition-all font-bold text-sm shadow-sm cursor-pointer disabled:opacity-50"
          title="Unduh Template Excel"
        >
          {downloading ? <Loader2 className="animate-spin text-[#1B4332]" size={18} /> : <FileSpreadsheet size={18} className="text-[#1B4332] shrink-0" />}
          <span>Template</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={loading}
          className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-2 bg-[#FBF3E0] border border-[#C68B2C]/40 text-[#9A6714] rounded-xl hover:bg-[#F4E3BD] transition-all font-bold text-sm shadow-sm cursor-pointer disabled:opacity-50"
        >
          {loading ? <Loader2 className="animate-spin text-[#9A6714]" size={18} /> : <Upload size={18} className="text-[#9A6714] shrink-0" />}
          <span>Import</span>
        </button>
      </div>
    </div>
  );
}
