import { getPengguna } from '@/app/actions/pengguna';
import prisma from '@/lib/prisma';
import UserManagementClient from './UserManagementClient';
import { ShieldAlert } from 'lucide-react';

export const metadata = {
  title: 'Manajemen Pengguna & Peran Desa - SID Kediren',
};

export default async function UserManagementPage() {
  const [users, dusunList, rtList] = await Promise.all([
    getPengguna(),
    prisma.wilayahDusun.findMany({ orderBy: { nama: 'asc' } }).catch(() => []),
    prisma.wilayahRt
      .findMany({
        include: { dusun: { select: { nama: true } } },
        orderBy: [{ dusunId: 'asc' }, { rt: 'asc' }],
      })
      .catch(() => []),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#26201B]">
          Manajemen Pengguna, Kaur, Kasi &amp; RT/Kasun
        </h1>
        <p className="text-[#6B6156] text-sm mt-1">
          Atur akun perangkat desa, Kepala Dusun, dan Ketua RT beserta hak akses modul serta cakupan
          wilayahnya.
        </p>
      </div>

      <div className="bg-[#FBF3E0] border border-[#C68B2C]/35 rounded-2xl p-4 sm:p-5 flex gap-3 items-start">
        <ShieldAlert className="text-[#9A6714] shrink-0 mt-0.5" size={20} />
        <div>
          <h3 className="font-bold text-[#26201B] text-sm">Routing Otomatis Berdasarkan Peran</h3>
          <ul className="list-disc list-inside text-xs text-[#6B6156] mt-1.5 space-y-1">
            <li>
              <strong className="text-[#26201B]">Admin / Kepala Desa / Sekdes / Kaur / Kasi:</strong>{' '}
              Otomatis diarahkan ke Panel Administrasi (<code>/admin</code>) sesuai modul yang
              dicentang.
            </li>
            <li>
              <strong className="text-[#26201B]">Ketua RT &amp; Kepala Dusun:</strong> Otomatis
              diarahkan ke <strong>Workspace RT &amp; Kasun</strong> (<code>/rt</code>) untuk
              mengelola data warga wilayah, Buku Kas RT, serta tanggapan laporan warga.
            </li>
            <li>
              <strong className="text-[#26201B]">Warga Desa:</strong> Login melalui tab Warga di{' '}
              <code>/login</code> menggunakan NIK + PIN dan diarahkan ke <code>/portal</code>.
            </li>
          </ul>
        </div>
      </div>

      <UserManagementClient
        initialUsers={users}
        dusunList={dusunList}
        rtList={rtList}
      />
    </div>
  );
}
