import React from 'react';
import { getWargaProfile } from '@/app/actions/warga';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Users, ShieldCheck } from 'lucide-react';

export default async function KeluargaWargaPage() {
  const profile = await getWargaProfile();

  if (!profile || !profile.keluarga) {
    redirect('/portal');
  }

  const keluarga = profile.keluarga;
  const anggota = keluarga.penduduk;

  return (
    <div className="min-h-screen bg-[#F6F2EA] text-[#26201B]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/portal"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#6B6156] hover:text-[#1B4332] transition-colors py-1.5"
          >
            <ArrowLeft size={16} /> Kembali ke Dashboard
          </Link>
        </div>

        <div className="bg-[#FFFDF8] rounded-3xl shadow-sm border border-[#E3DAC8] overflow-hidden mb-8">
          <div className="p-5 sm:p-6 md:p-8 bg-gradient-to-r from-[#E6F0EA] to-[#F6F2EA] border-b border-[#E3DAC8]">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#1B4332] text-[#E8B85C] rounded-2xl flex items-center justify-center shadow-sm shrink-0">
                <Users size={26} />
              </div>
              <div className="min-w-0">
                <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#26201B] tracking-tight">
                  Kartu Keluarga
                </h1>
                <p className="text-[#2D6A4F] font-mono font-bold text-sm sm:text-base break-all">
                  {keluarga.noKk}
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 grid md:grid-cols-2 gap-5 sm:gap-6 bg-[#FAF6EE]">
            <div className="space-y-4">
              <DetailItem label="Alamat Lengkap" value={`${keluarga.alamat || '-'}, RT ${keluarga.rt} / RW ${keluarga.rw}`} />
              <DetailItem label="Dusun" value={keluarga.dusun || '-'} />
              <DetailItem label="Desa / Kelurahan" value="KEDIREN" />
            </div>
            <div className="space-y-4">
              <DetailItem label="Kecamatan" value="LEMBEYAN" />
              <DetailItem label="Kabupaten" value="MAGETAN" />
              <DetailItem label="Provinsi" value="JAWA TIMUR" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-[#FFFDF8] border-y border-[#E3DAC8]">
                  <th className="px-4 sm:px-6 py-3.5 font-bold text-[#6B6156] uppercase tracking-wider text-[10px] whitespace-nowrap">No</th>
                  <th className="px-4 sm:px-6 py-3.5 font-bold text-[#6B6156] uppercase tracking-wider text-[10px] whitespace-nowrap">Nama Lengkap</th>
                  <th className="px-4 sm:px-6 py-3.5 font-bold text-[#6B6156] uppercase tracking-wider text-[10px] whitespace-nowrap">NIK</th>
                  <th className="px-4 sm:px-6 py-3.5 font-bold text-[#6B6156] uppercase tracking-wider text-[10px] whitespace-nowrap">JK</th>
                  <th className="px-4 sm:px-6 py-3.5 font-bold text-[#6B6156] uppercase tracking-wider text-[10px] whitespace-nowrap">Tempat, Tgl Lahir</th>
                  <th className="px-4 sm:px-6 py-3.5 font-bold text-[#6B6156] uppercase tracking-wider text-[10px] whitespace-nowrap">SHDK</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE5D8] bg-[#FFFDF8]">
                {anggota.map((member: any, idx: number) => (
                  <tr key={member.nik} className="hover:bg-[#FAF6EE]/60 transition-colors">
                    <td className="px-4 sm:px-6 py-3.5 text-[#8C7F70] font-medium whitespace-nowrap">{idx + 1}</td>
                    <td className="px-4 sm:px-6 py-3.5 font-bold text-[#26201B] whitespace-nowrap">
                      {member.namaLengkap}
                      {member.nik === profile.nik && (
                        <span className="ml-2 px-2 py-0.5 bg-[#E6F0EA] text-[#1B4332] text-[10px] rounded-full uppercase tracking-wider">
                          Anda
                        </span>
                      )}
                    </td>
                    <td className="px-4 sm:px-6 py-3.5 font-mono text-[#6B6156] whitespace-nowrap">{member.nik}</td>
                    <td className="px-4 sm:px-6 py-3.5 text-[#6B6156] font-medium whitespace-nowrap">{member.jenisKelamin}</td>
                    <td className="px-4 sm:px-6 py-3.5 text-[#6B6156] whitespace-nowrap">
                      {member.tempatLahir}, {member.tanggalLahir ? new Date(member.tanggalLahir).toLocaleDateString('id-ID') : '-'}
                    </td>
                    <td className="px-4 sm:px-6 py-3.5 text-[#26201B] font-bold uppercase whitespace-nowrap">{member.statusDalamKeluarga}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-[#FBF3E0] border border-[#C68B2C]/35 rounded-2xl p-5 flex items-start gap-3">
          <ShieldCheck className="text-[#9A6714] shrink-0 mt-0.5" size={20} />
          <div>
            <h4 className="font-bold text-[#7A5010] text-sm">Pembaruan Data</h4>
            <p className="text-[#8B6320] text-xs mt-1 leading-relaxed">
              Jika terdapat ketidaksesuaian data anggota keluarga, silakan hubungi perangkat desa atau datang langsung ke Balai Desa Kediren dengan membawa dokumen fisik Kartu Keluarga.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailItem({ label, value }: { label: string, value: string }) {
  return (
    <div>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
      <p className="text-sm font-semibold text-slate-800 mt-0.5">{value}</p>
    </div>
  );
}
