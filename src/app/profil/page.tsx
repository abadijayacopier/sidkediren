import React from 'react';
import { 
  ArrowRight, 
  Globe,
  ChevronDown,
  Sparkles,
  BadgeCheck,
  Target,
  History,
  Users,
  Download,
  Phone
} from 'lucide-react';
import Link from 'next/link';
import { getProfilDesa } from '@/app/actions/surat';
import { getStrukturOrganisasi } from '@/app/actions/struktur';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default async function ProfilPage() {
  const profil = await getProfilDesa();
  const struktur = await getStrukturOrganisasi();
  
  const batikPattern = `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l15 30-15 30L15 30z' fill='%23154212' fill-opacity='0.05'/%3E%3C/svg%3E")`;

  // Parse misi if it exists as a JSON string
  let misiList = [];
  try {
    misiList = profil?.misi ? JSON.parse(profil.misi) : [
      "Meningkatkan pelayanan publik yang transparan dan akuntabel.",
      "Mengoptimalkan potensi pertanian desa berbasis teknologi.",
      "Membangun infrastruktur desa yang merata dan berkelanjutan."
    ];
  } catch (e) {
    misiList = ["Meningkatkan pelayanan publik yang transparan dan akuntabel."];
  }

  const rawWa = (profil?.telepon || '085655620979').replace(/\D/g, '');
  const waNumber = rawWa.startsWith('0') ? `62${rawWa.slice(1)}` : rawWa || '6285655620979';

  return (
    <div className="min-h-screen bg-[#FAF6EE] selection:bg-[#1B4332] selection:text-white overflow-x-clip text-[#26201B]">
      <Navbar profil={profil} />

      <main className="pt-16 sm:pt-[68px]">
        {/* Header Profil */}
        <section className="relative py-16 sm:py-24 bg-[#FFFDF8] overflow-hidden border-b border-[#E3DAC8]">
          <div className="absolute inset-0 batik-pattern opacity-10" style={{ backgroundImage: batikPattern }}></div>
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 relative z-10 text-center">
            <span className="text-[#1B4332] font-bold tracking-[0.2em] text-xs uppercase mb-3 sm:mb-4 block">Mengenal Lebih Dekat</span>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-black text-[#26201B] mb-5 sm:mb-6 tracking-tight">
              Profil Desa {profil?.namaDesa || 'Kediren'}
            </h1>
            <div className="w-24 h-1 bg-[#C68B2C] mx-auto rounded-full"></div>
          </div>
        </section>

        {/* Visi & Misi */}
        <section className="py-14 sm:py-20 bg-[#F6F2EA]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
              <div>
                <div className="flex items-center gap-3 mb-5 sm:mb-6">
                  <Target className="text-[#1B4332] shrink-0" size={30} />
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#26201B]">Visi &amp; Misi</h2>
                </div>
                <div className="bg-[#FFFDF8] p-6 sm:p-10 rounded-3xl shadow-sm border border-[#E3DAC8] mb-8 sm:mb-10">
                  <p className="text-lg sm:text-xl italic text-[#1B4332] leading-relaxed font-medium">
                    &ldquo;{profil?.visi || 'Mewujudkan Desa Kediren yang Mandiri, Religius, dan Berbudaya Menuju Masyarakat Sejahtera.'}&rdquo;
                  </p>
                </div>
                <div className="space-y-5">
                  {misiList.map((misi: string, i: number) => (
                    <div key={i} className="flex gap-3.5 sm:gap-4 items-start">
                      <div className="w-8 h-8 bg-[#1B4332] text-[#FFFDF8] rounded-full flex items-center justify-center font-bold shrink-0 text-sm">{i+1}</div>
                      <p className="text-sm sm:text-base text-[#4B433B] leading-relaxed">{misi}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="relative">
                <img
                  src="https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=1500&auto=format&fit=crop"
                  alt="Visi Misi Pemerintah Desa Kediren"
                  className="rounded-3xl sm:rounded-[40px] shadow-xl w-full object-cover"
                />
                <div className="relative -mt-8 mx-4 sm:mx-0 sm:mt-0 sm:absolute sm:-bottom-6 sm:-right-4 lg:-right-6 bg-[#1B4332] text-[#FFFDF8] p-6 sm:p-8 rounded-3xl shadow-xl border border-[#2D6A4F]">
                  <div className="text-3xl sm:text-4xl font-black mb-1 text-[#E8B85C]">2026</div>
                  <div className="text-xs uppercase tracking-widest font-bold text-[#D8E8DF]">Target Desa Mandiri</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Sejarah Desa */}
        <section className="py-16 sm:py-24 bg-[#FFFDF8] relative overflow-hidden">
          <div className="absolute inset-0 batik-pattern opacity-[0.03] pointer-events-none" style={{ backgroundImage: batikPattern }}></div>
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="flex flex-col md:flex-row gap-10 lg:gap-16 items-start">
              <div className="md:w-1/3 w-full">
                <div className="md:sticky md:top-28">
                  <div className="flex items-center gap-3 mb-5">
                    <History className="text-[#1B4332] shrink-0" size={30} />
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#26201B]">Sejarah Desa</h2>
                  </div>
                  <p className="text-sm sm:text-base text-[#6B6156] leading-relaxed mb-6 sm:mb-8">
                    Menelusuri jejak langkah leluhur yang membangun fondasi Desa {profil?.namaDesa || 'Kediren'} dari masa ke masa.
                  </p>
                  <Link
                    href="/berita"
                    className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 min-h-[44px] border-2 border-[#1B4332] text-[#1B4332] rounded-full font-bold text-sm hover:bg-[#1B4332] hover:text-white transition-all"
                  >
                    Lihat Arsip &amp; Warta Desa <ArrowRight size={18} />
                  </Link>
                </div>
              </div>
              <div className="md:w-2/3 w-full bg-[#F6F2EA] p-6 sm:p-12 md:p-16 rounded-3xl sm:rounded-[40px] border border-[#E3DAC8]">
                <p className="text-sm sm:text-base md:text-lg text-[#4B433B] leading-relaxed sm:leading-[2] whitespace-pre-wrap">
                  {profil?.sejarah || 'Sejarah desa belum diisi. Silakan lengkapi informasi sejarah desa melalui Dashboard Admin.'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Struktur Organisasi */}
        <section className="py-16 sm:py-24 bg-[#F6F2EA]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="text-center mb-12 sm:mb-16">
              <div className="flex items-center justify-center gap-3 mb-3 sm:mb-4">
                <Users className="text-[#1B4332] shrink-0" size={30} />
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#26201B]">Struktur Organisasi</h2>
              </div>
              <p className="text-sm sm:text-base text-[#6B6156]">Pemerintah Desa {profil?.namaDesa || 'Kediren'} Periode Aktif</p>
            </div>

            {/* Bagan Organisasi - Hierarkis */}
            <div className="space-y-12 sm:space-y-16">
              {/* Level 1: Kepala Desa */}
              <div className="flex justify-center">
                {struktur.filter(j => j.level === 1).map(j => (
                  <OrgMember key={j.id} jabatan={j.namaJabatan} nama={(j as any).perangkatDesa?.[0]?.nama || undefined} foto={(j as any).perangkatDesa?.[0]?.fotoProfil || undefined} />
                ))}
              </div>

              {/* Level 2: Sekdes / BPD */}
              <div className="flex flex-wrap justify-center gap-10 sm:gap-16 md:gap-24 relative">
                <div className="absolute top-[-40px] left-1/2 -translate-x-1/2 w-[2px] h-10 bg-[#D5C9B5] hidden md:block"></div>
                {struktur.filter(j => j.level === 2).map(j => (
                  <OrgMember key={j.id} jabatan={j.namaJabatan} nama={(j as any).perangkatDesa?.[0]?.nama || undefined} foto={(j as any).perangkatDesa?.[0]?.fotoProfil || undefined} />
                ))}
              </div>

              {/* Level 3: Kaur / Kasi */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-8">
                {struktur.filter(j => j.level === 3).map(j => (
                  <OrgMember key={j.id} jabatan={j.namaJabatan} nama={(j as any).perangkatDesa?.[0]?.nama || undefined} foto={(j as any).perangkatDesa?.[0]?.fotoProfil || undefined} small />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 sm:py-24 bg-[#FFFDF8]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="bg-[#1B4332] rounded-3xl sm:rounded-[40px] p-7 sm:p-12 md:p-20 text-center relative overflow-hidden border border-[#2D6A4F]">
              <div className="absolute inset-0 batik-pattern opacity-10 pointer-events-none" style={{ backgroundImage: batikPattern }}></div>
              <div className="relative z-10">
                <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-[#FFFDF8] mb-5 sm:mb-6">
                  Butuh Informasi Lebih Lengkap?
                </h2>
                <p className="text-sm sm:text-base text-[#D8E8DF]/85 max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed">
                  Kami melayani keterbukaan informasi publik. Silakan hubungi kantor desa atau lihat laporan transparansi APBDes secara lengkap di bawah ini.
                </p>
                <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3.5 sm:gap-5">
                  <Link
                    href="/transparansi"
                    className="inline-flex items-center justify-center gap-2 px-7 sm:px-10 py-3.5 sm:py-4 bg-[#FFFDF8] text-[#1B4332] rounded-xl font-bold text-sm hover:bg-[#F6F2EA] transition-all shadow-lg"
                  >
                    <Download size={18} /> Lihat Dokumen Transparansi
                  </Link>
                  <a
                    href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Halo Pemerintah Desa ${profil?.namaDesa || 'Kediren'}, saya ingin menanyakan informasi layanan desa.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-7 sm:px-10 py-3.5 sm:py-4 border border-white/30 text-[#FFFDF8] rounded-xl font-bold text-sm hover:bg-white/10 transition-all"
                  >
                    <Phone size={18} /> Hubungi WhatsApp Desa
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer profil={profil} />
    </div>
  );
}

function OrgMember({ jabatan, nama, foto, small = false }: { jabatan: string, nama?: string, foto?: string, small?: boolean }) {
  return (
    <div className={`flex flex-col items-center text-center group`}>
      <div className={`
        ${small ? 'w-24 h-24 md:w-32 md:h-32' : 'w-40 h-40 md:w-56 md:h-56'} 
        rounded-full bg-white p-2 shadow-xl border border-[#eff4ff] mb-6 
        group-hover:scale-105 transition-all duration-500 relative
      `}>
        <div className="w-full h-full rounded-full overflow-hidden bg-slate-100 flex items-center justify-center">
          {foto ? (
            <img src={foto} alt={nama || ''} className="w-full h-full object-cover" />
          ) : (
            <Users className="text-slate-300" size={small ? 32 : 64} />
          )}
        </div>
        <div className="absolute inset-0 rounded-full border-2 border-[#154212]/0 group-hover:border-[#154212]/20 transition-all"></div>
      </div>
      <div className={`${small ? 'text-xs' : 'text-sm'} font-black text-[#154212] uppercase tracking-[0.2em] mb-2`}>{jabatan}</div>
      <div className={`${small ? 'text-sm' : 'text-xl'} font-bold text-[#0b1c30]`}>{nama || '-'}</div>
    </div>
  );
}
