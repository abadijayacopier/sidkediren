import React from 'react';
import prisma from '@/lib/prisma';
import {
  Building2,
  MapPin,
  User,
  Save,
  ArrowLeft,
  Image as ImageIcon,
} from 'lucide-react';
import Link from 'next/link';
import { updateProfilDesa } from '@/app/actions/surat';

export const dynamic = 'force-dynamic';

export default async function SettingsDesaPage() {
  const profil = await prisma.profilDesa.findFirst({ where: { id: 1 } });

  async function handleSaveAction(formData: FormData) {
    'use server';
    await updateProfilDesa(formData);
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin/settings"
          className="w-10 h-10 bg-[#FFFDF8] border border-[#E3DAC8] rounded-xl flex items-center justify-center text-[#6B6156] hover:text-[#1B4332] hover:border-[#2D6A4F] transition-colors"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#26201B]">Identitas Kop Surat Desa</h1>
          <p className="text-[#6B6156] text-xs sm:text-sm mt-0.5">
            Atur informasi resmi desa yang tampil otomatis pada Kop Surat keluar.
          </p>
        </div>
      </div>

      <form action={handleSaveAction} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Informasi Umum */}
          <div className="bg-[#FFFDF8] p-6 rounded-3xl border border-[#E3DAC8] shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-[#26201B] flex items-center gap-2.5 border-b border-[#ECE5D8] pb-3">
              <Building2 className="text-[#1B4332]" size={18} />
              Informasi Wilayah
            </h2>

            <div className="space-y-3.5">
              <InputField label="Nama Desa" name="namaDesa" defaultValue={profil?.namaDesa || 'Desa Kediren'} />
              <InputField label="Kode Desa" name="kodeDesa" defaultValue={profil?.kodeDesa || ''} placeholder="Contoh: 35.20.03.2001" />
              <InputField label="Kecamatan" name="kecamatan" defaultValue={profil?.kecamatan || 'Lembeyan'} />
              <InputField label="Kabupaten" name="kabupaten" defaultValue={profil?.kabupaten || 'Magetan'} />
              <InputField label="Provinsi" name="provinsi" defaultValue={profil?.provinsi || 'Jawa Timur'} />
            </div>
          </div>

          {/* Kontak & Alamat */}
          <div className="bg-[#FFFDF8] p-6 rounded-3xl border border-[#E3DAC8] shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-[#26201B] flex items-center gap-2.5 border-b border-[#ECE5D8] pb-3">
              <MapPin className="text-[#2D6A4F]" size={18} />
              Kontak &amp; Alamat Balai Desa
            </h2>

            <div className="space-y-3.5">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-[#6B6156]">Alamat Lengkap</label>
                <textarea
                  name="alamat"
                  defaultValue={profil?.alamat || ''}
                  rows={3}
                  placeholder="Jl. Raya Desa Kediren No. 1"
                  className="w-full p-3 bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl text-xs font-semibold text-[#26201B] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F]"
                />
              </div>
              <InputField label="Kode Pos" name="kodePos" defaultValue={profil?.kodePos || ''} placeholder="63372" />
              <InputField label="Telepon" name="telepon" defaultValue={profil?.telepon || ''} />
              <InputField label="Email" name="email" defaultValue={profil?.email || ''} type="email" />
              <InputField label="Website" name="website" defaultValue={profil?.website || ''} />
            </div>
          </div>

          {/* Pejabat Penandatangan */}
          <div className="bg-[#FFFDF8] p-6 rounded-3xl border border-[#E3DAC8] shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-[#26201B] flex items-center gap-2.5 border-b border-[#ECE5D8] pb-3">
              <User className="text-[#C68B2C]" size={18} />
              Pejabat Penandatangan
            </h2>

            <div className="space-y-3.5">
              <InputField label="Nama Kepala Desa" name="namaKepalaDesa" defaultValue={profil?.namaKepalaDesa || ''} />
              <InputField
                label="NIP Kepala Desa"
                name="nipKepalaDesa"
                defaultValue={profil?.nipKepalaDesa || ''}
                placeholder="Gunakan '-' jika tidak ada NIP"
              />
            </div>
          </div>

          {/* Logo & TTD */}
          <div className="bg-[#FFFDF8] p-6 rounded-3xl border border-[#E3DAC8] shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-[#26201B] flex items-center gap-2.5 border-b border-[#ECE5D8] pb-3">
              <ImageIcon className="text-[#B8502A]" size={18} />
              Logo Desa &amp; Media Profil
            </h2>
            <div className="p-5 bg-[#F6F2EA] rounded-2xl border border-dashed border-[#D6CBB8] space-y-3">
              <p className="text-xs text-[#6B6156] leading-relaxed">
                Unggah logo desa, foto balai desa, banner beranda, dan struktur perangkat desa lengkap di halaman Profil Desa.
              </p>
              <Link
                href="/admin/settings/profil"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E6F0EA] hover:bg-[#1B4332] text-[#1B4332] hover:text-white rounded-xl text-xs font-bold transition-colors"
              >
                Kelola Logo di Profil Desa →
              </Link>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] rounded-xl font-bold text-xs shadow-sm transition-colors cursor-pointer"
          >
            <Save size={16} />
            Simpan Identitas Desa
          </button>
        </div>
      </form>
    </div>
  );
}

function InputField({
  label,
  name,
  defaultValue,
  type = 'text',
  placeholder = '',
}: {
  label: string;
  name: string;
  defaultValue: string;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-[11px] font-bold text-[#6B6156]">{label}</label>
      <input
        type={type}
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="w-full px-3.5 py-2.5 bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl text-xs font-semibold text-[#26201B] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F]"
      />
    </div>
  );
}
