import React from 'react';
import { 
  ArrowRight, 
  Globe,
  Search,
  FileText,
  CreditCard,
  Users,
  Baby,
  Phone,
  MessageCircle,
  CheckCircle2,
  Download,
  HelpCircle,
  Send,
  ExternalLink,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import Link from 'next/link';
import { getProfilDesa, getMasterSurat } from '@/app/actions/surat';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default async function LayananPage() {
  const profil = await getProfilDesa();
  const masterSurat = await getMasterSurat();
  const batikPattern = `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l15 30-15 30L15 30z' fill='%23154212' fill-opacity='0.05'/%3E%3C/svg%3E")`;
  const rawPhone = (profil?.telepon || '6285655620979').replace(/\D/g, '');
  const waNumber = rawPhone.startsWith('0') ? `62${rawPhone.slice(1)}` : rawPhone || '6285655620979';

  return (
    <div className="min-h-screen bg-[#f8f9ff] font-arial selection:bg-[#154212] selection:text-white overflow-x-clip text-[#0b1c30]">
      <Navbar profil={profil} />

      <main className="pt-16 sm:pt-[68px]">
        {/* Hero Section - Efficiency & Support */}
        <section className="relative pt-12 sm:pt-16 pb-16 sm:pb-24 overflow-hidden bg-white">
          <div className="absolute top-0 right-0 w-1/2 h-full batik-pattern opacity-[0.03] pointer-events-none" style={{ backgroundImage: batikPattern }}></div>
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
              <div>
                <div className="inline-flex px-3 py-1 bg-[#2d5a27]/10 text-[#154212] rounded-full text-[10px] font-bold uppercase tracking-widest mb-5">
                  Pusat Layanan Terpadu
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#0b1c30] mb-5 leading-tight tracking-tight">
                  Layanan Administrasi <br /> Desa {profil?.namaDesa || 'Kediren'}
                </h2>
                <p className="text-base sm:text-lg text-[#42493e] mb-8 leading-relaxed font-light max-w-xl">
                  Akses informasi persyaratan dan prosedur pelayanan publik dengan mudah. Kami hadir untuk melayani warga dengan transparan dan cepat.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6 flex-wrap">
                  <Link
                    href="/layanan/pengajuan"
                    className="px-7 py-4 bg-[#154212] hover:bg-[#2d5a27] text-white font-bold rounded-2xl transition-all shadow-xl shadow-emerald-950/10 flex items-center justify-center gap-3 text-xs uppercase tracking-widest"
                  >
                    <span>Ajukan Surat Mandiri</span>
                    <ArrowRight size={16} />
                  </Link>
                  <a
                    href="#direktori"
                    className="px-7 py-4 bg-white border border-slate-200 text-[#0b1c35] font-bold rounded-2xl hover:bg-slate-50 transition-all flex items-center justify-center gap-3 text-xs uppercase tracking-widest"
                  >
                    Persyaratan Layanan
                  </a>
                </div>
              </div>

              <div className="relative pb-6 sm:pb-0">
                <div className="relative rounded-3xl sm:rounded-[32px] overflow-hidden shadow-2xl">
                  <img
                    src="https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=1500&auto=format&fit=crop"
                    alt="Layanan Desa"
                    className="w-full aspect-[4/3] object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b1c30]/40 to-transparent"></div>
                </div>
                <div className="relative -mt-6 mx-4 sm:mx-0 sm:mt-0 sm:absolute sm:-bottom-6 sm:-left-6 bg-white p-4 sm:p-6 rounded-2xl shadow-xl border border-[#eff4ff] flex items-center gap-4">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 bg-[#a1d494] rounded-full flex items-center justify-center text-[#154212] shrink-0">
                    <ShieldCheck size={22} />
                  </div>
                  <div>
                    <div className="text-lg sm:text-xl font-bold text-[#0b1c30]">100% Digital</div>
                    <div className="text-[10px] font-bold text-[#42493e]/60 uppercase tracking-widest">Layanan Terintegrasi</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Direktori Layanan Section */}
        <section id="direktori" className="py-14 sm:py-20 bg-[#f8f9ff]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
              <h3 className="text-2xl sm:text-3xl font-bold text-[#0b1c30] tracking-tight">Direktori Layanan Utama</h3>
              <p className="text-[#42493e] mt-3 sm:mt-4 leading-relaxed text-sm sm:text-base">
                Pilih jenis layanan yang Anda butuhkan untuk langsung mengajukan surat secara online.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">
              {masterSurat.length > 0 ? (
                masterSurat.map((surat) => (
                  <LayananCard
                    key={surat.id}
                    href="/layanan/pengajuan"
                    icon={<FileText />}
                    title={surat.namaSurat}
                    desc={surat.klasifikasi?.nama || 'Administrasi Desa'}
                  />
                ))
              ) : (
                <>
                  <LayananCard
                    href="/layanan/pengajuan"
                    icon={<CreditCard />}
                    title="Kartu Tanda Penduduk"
                    desc="Penerbitan KTP Baru, Perpanjangan, atau Penggantian KTP Rusak/Hilang."
                    active
                  />
                  <LayananCard
                    href="/layanan/pengajuan"
                    icon={<Users />}
                    title="Kartu Keluarga"
                    desc="Pengajuan KK Baru, Penambahan Anggota Keluarga, atau Pemecahan KK."
                  />
                  <LayananCard
                    href="/layanan/pengajuan"
                    icon={<Baby />}
                    title="Akta Kelahiran"
                    desc="Pencatatan Kelahiran Baru untuk warga Desa Kediren."
                  />
                </>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 mt-10 sm:mt-12">
              <div className="lg:col-span-8">
                <div className="bg-white rounded-[24px] overflow-hidden flex flex-col md:flex-row shadow-lg border border-[#eff4ff] h-full group">
                  <div className="md:w-5/12 h-56 md:h-auto overflow-hidden">
                    <img src="https://images.unsplash.com/photo-1586769852836-bc069f19e1b6?q=80&w=800&auto=format&fit=crop" alt="Pindah Datang" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  </div>
                  <div className="md:w-7/12 p-6 sm:p-10 flex flex-col justify-center">
                    <h4 className="text-xl sm:text-2xl font-bold text-[#0b1c30] mb-3">Surat Keterangan Pindah</h4>
                    <p className="text-[#42493e] text-sm leading-relaxed mb-6 sm:mb-8">
                      Prosedur administrasi bagi warga yang akan pindah keluar desa maupun masuk ke wilayah desa.
                    </p>
                    <Link
                      href="/layanan/pengajuan"
                      className="px-7 py-3 bg-[#154212] text-white rounded-xl font-bold text-sm w-full sm:w-fit text-center hover:brightness-110 transition-all"
                    >
                      Ajukan Surat Pindah
                    </Link>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-4">
                <div className="bg-[#154212] rounded-[24px] p-6 sm:p-8 text-white h-full relative overflow-hidden">
                  <div className="absolute top-[-20px] right-[-20px] w-40 h-40 batik-pattern opacity-10" style={{ backgroundImage: batikPattern }}></div>
                  <h4 className="text-xl font-bold mb-4 sm:mb-6 relative z-10">Butuh Bantuan Cepat?</h4>
                  <p className="text-white/75 text-sm mb-6 sm:mb-8 relative z-10 leading-relaxed">
                    Hubungi layanan darurat desa jika Anda mengalami kendala mendesak atau butuh bantuan administrasi.
                  </p>
                  <div className="space-y-3 relative z-10">
                    <a
                      href={`tel:${rawPhone || '085655620979'}`}
                      className="flex items-center gap-3.5 p-3.5 sm:p-4 bg-white/10 rounded-xl hover:bg-white/20 transition-all"
                    >
                      <Phone size={19} className="text-[#a1d494] shrink-0" />
                      <span className="font-bold text-sm break-all">{profil?.telepon || '085655620979'}</span>
                    </a>
                    <a
                      href={`https://wa.me/${waNumber}?text=${encodeURIComponent('Halo CS Balai Desa Kediren, saya membutuhkan bantuan layanan administrasi.')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3.5 p-3.5 sm:p-4 bg-white/10 rounded-xl hover:bg-white/20 transition-all"
                    >
                      <MessageCircle size={19} className="text-[#a1d494] shrink-0" />
                      <span className="font-bold text-sm">WhatsApp CS Desa</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Persyaratan & Alur Section */}
        <section id="alur" className="py-14 sm:py-24 bg-white">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
              <div className="lg:col-span-5">
                <div className="inline-flex px-3 py-1 bg-[#465f88]/10 text-[#465f88] rounded-full text-[10px] font-bold uppercase tracking-widest mb-5">Persyaratan Umum</div>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#0b1c30] mb-6 tracking-tight italic">Persyaratan Kartu Keluarga (KK)</h3>
                <p className="text-[#42493e] mb-8 leading-relaxed text-sm sm:text-base">
                  Berikut adalah dokumen yang wajib disiapkan sebelum mengajukan permohonan Kartu Keluarga di Kantor Desa.
                </p>
                <div className="space-y-4">
                  <CheckItem title="Surat Pengantar RT/RW" desc="Pastikan sudah ditandatangani oleh Ketua RT dan RW setempat." />
                  <CheckItem title="Fotokopi Buku Nikah/Akta Cerai" desc="Bagi yang sudah berkeluarga atau pernah berkeluarga." />
                  <CheckItem title="KK Lama (Asli)" desc="Wajib dibawa jika tujuannya adalah revisi atau pemecahan." />
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="bg-[#eff4ff] rounded-3xl sm:rounded-[32px] p-6 sm:p-10 lg:p-12 border border-[#d3e4fe] relative overflow-hidden">
                  <div className="absolute bottom-[-40px] right-[-40px] w-64 h-64 batik-pattern opacity-[0.05]" style={{ backgroundImage: batikPattern }}></div>
                  <h4 className="text-xl sm:text-2xl font-bold text-[#0b1c30] mb-8 sm:mb-10">Alur Proses Pelayanan</h4>
                  <div className="space-y-8 sm:space-y-12 relative">
                    <div className="absolute left-5 top-2 bottom-2 w-[2px] bg-[#d3e4fe]"></div>
                    <AlurStep num="1" title="Persiapan Dokumen" desc="Siapkan semua dokumen persyaratan sesuai dengan jenis layanan yang dipilih." />
                    <AlurStep num="2" title="Pengajuan Online / Balai Desa" desc="Ajukan langsung lewat menu Surat Mandiri atau datang ke Balai Desa pada jam kerja (Senin-Jumat, 08:00 - 15:00)." />
                    <AlurStep num="3" title="Verifikasi & Validasi" desc="Petugas akan memeriksa kelengkapan berkas Anda dalam waktu 1-2 hari kerja." />
                    <AlurStep num="4" title="Pengambilan / Cetak Mandiri" desc="Anda akan dihubungi via WhatsApp atau dapat memantau status di Portal Warga." />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Formulir & Pengajuan Cepat Section */}
        <section className="py-14 sm:py-20 bg-[#f8f9ff]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-8 sm:mb-12">
              <h3 className="text-2xl sm:text-3xl font-bold text-[#0b1c30] tracking-tight">Layanan Formulir Digital</h3>
              <Link href="/layanan/pengajuan" className="text-sm font-bold text-[#154212] flex items-center gap-2 hover:underline">
                Ajukan Online Sekarang <ExternalLink size={16} />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
              <FormCard href="/layanan/pengajuan" title="Formulir F-1.01" type="Biodata Keluarga" />
              <FormCard href="/layanan/pengajuan" title="Surat Kuasa" type="Pengurusan Dokumen" />
              <FormCard href="/layanan/pengajuan" title="Form Keterangan" type="Domisili Usaha" />
            </div>
          </div>
        </section>

        {/* Support Section */}
        <section className="py-14 sm:py-24 bg-white">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="bg-[#eff4ff] rounded-3xl sm:rounded-[32px] p-6 sm:p-12 md:p-16 text-center border border-[#d3e4fe]">
              <HelpCircle className="mx-auto text-[#465f88] mb-6 sm:mb-8" size={44} />
              <h3 className="text-2xl sm:text-3xl font-bold text-[#0b1c30] mb-4 sm:mb-6 tracking-tight italic">Punya Pertanyaan Lain?</h3>
              <p className="text-[#42493e] max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed text-sm sm:text-base">
                Sampaikan pertanyaan, aduan, atau aspirasi Anda langsung melalui layanan Lapor Warga bertiket maupun Portal Warga Mandiri.
              </p>
              <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3 sm:gap-4">
                <Link
                  href="/login?tab=warga"
                  className="px-8 py-4 bg-[#154212] text-white rounded-xl font-bold inline-flex items-center justify-center gap-3 hover:brightness-110 transition-all text-sm"
                >
                  Masuk Portal Warga
                </Link>
                <Link
                  href="/lapor"
                  className="px-8 py-4 bg-white border border-[#d3e4fe] text-[#0b1c30] rounded-xl font-bold inline-flex items-center justify-center gap-3 hover:bg-emerald-50 transition-all text-sm"
                >
                  <Send size={18} /> Kirim Laporan / Masukan
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer profil={profil} />
    </div>
  );
}

function LayananCard({ href, icon, title, desc, active = false }: { href: string; icon: React.ReactNode; title: string; desc: string; active?: boolean }) {
  return (
    <Link
      href={href}
      className={`block bg-white p-6 sm:p-8 rounded-[24px] border transition-all group hover:shadow-xl hover:shadow-emerald-900/5 ${active ? 'border-[#154212] shadow-xl shadow-emerald-900/5' : 'border-[#eff4ff] shadow-sm hover:border-[#154212]/40'}`}
    >
      <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center mb-6 ${active ? 'bg-[#154212] text-white' : 'bg-[#eff4ff] text-[#154212] group-hover:bg-[#154212] group-hover:text-white transition-all'}`}>
        {React.cloneElement(icon as React.ReactElement<any>, { size: 26 })}
      </div>
      <h4 className="text-lg font-bold text-[#0b1c30] mb-3">{title}</h4>
      <p className="text-sm text-[#42493e] leading-relaxed mb-6">{desc}</p>
      <div className={`text-xs font-bold uppercase tracking-widest flex items-center gap-2 ${active ? 'text-[#154212]' : 'text-[#42493e]/70 group-hover:text-[#154212] transition-all'}`}>
        Ajukan Sekarang <ChevronRight size={14} />
      </div>
    </Link>
  );
}

function CheckItem({ title, desc }: { title: string, desc: string }) {
  return (
    <div className="flex gap-4 p-5 bg-white rounded-2xl border border-[#eff4ff] shadow-sm">
      <CheckCircle2 className="text-[#154212] shrink-0" size={22} />
      <div>
        <h5 className="font-bold text-[#0b1c30] text-sm mb-1">{title}</h5>
        <p className="text-xs text-[#42493e] leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function AlurStep({ num, title, desc }: { num: string, title: string, desc: string }) {
  return (
    <div className="flex gap-5 sm:gap-8 relative z-10">
      <div className="w-10 h-10 rounded-full bg-[#154212] text-white flex items-center justify-center font-bold shrink-0 shadow-lg shadow-emerald-900/20">
        {num}
      </div>
      <div>
        <h5 className="font-bold text-[#0b1c30] mb-1.5">{title}</h5>
        <p className="text-sm text-[#42493e] leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function FormCard({ href, title, type }: { href: string; title: string; type: string }) {
  return (
    <Link
      href={href}
      className="bg-white p-5 sm:p-6 rounded-2xl border border-[#eff4ff] shadow-sm flex items-center justify-between gap-3 group hover:border-[#154212] transition-all"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="w-12 h-12 bg-[#ba1a1a]/10 text-[#ba1a1a] rounded-xl flex items-center justify-center shrink-0">
          <FileText size={22} />
        </div>
        <div className="min-w-0">
          <h5 className="font-bold text-[#0b1c30] text-sm truncate">{title}</h5>
          <p className="text-[10px] font-bold text-[#42493e]/60 uppercase tracking-widest truncate">{type}</p>
        </div>
      </div>
      <div className="w-10 h-10 bg-[#eff4ff] text-[#154212] rounded-full flex items-center justify-center group-hover:bg-[#154212] group-hover:text-white transition-all shrink-0">
        <Download size={18} />
      </div>
    </Link>
  );
}
