'use client';

import React, { useState, useTransition } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  Shield,
  User,
  Clock,
  Check,
  X,
  Search,
  LayoutGrid,
  Table2,
  MapPin,
} from 'lucide-react';
import { createPengguna, updatePengguna, deletePengguna } from '@/app/actions/pengguna';
import Swal from 'sweetalert2';

const VILLAGE_ROLES = [
  'Admin',
  'Kepala Desa',
  'Sekretaris Desa',
  'Kaur Keuangan',
  'Kaur Umum & TU',
  'Kaur Perencanaan',
  'Kasi Pemerintahan',
  'Kasi Kesejahteraan',
  'Kasi Pelayanan',
  'Kepala Dusun',
  'Ketua RT',
  'Operator',
];

const MODUL_OPTIONS = [
  { id: 'penduduk', label: 'Data Kependudukan' },
  { id: 'surat', label: 'Layanan Surat' },
  { id: 'keuangan', label: 'Keuangan Kas Desa/RT/PKK' },
  { id: 'lapor', label: 'Lapor Warga' },
  { id: 'chat_ai', label: 'Chat AI & Inbox Admin' },
  { id: 'transparansi', label: 'Transparansi & APBDes' },
  { id: 'gis', label: 'Pemetaan GIS' },
  { id: 'potensi', label: 'UMKM & Potensi' },
  { id: 'pkk', label: 'Kegiatan PKK' },
  { id: 'posyandu', label: 'Posyandu & e-KMS' },
  { id: 'pengaturan', label: 'Pengaturan Sistem' },
];

export default function UserManagementClient({
  initialUsers,
  dusunList = [],
  rtList = [],
}: {
  initialUsers: any[];
  dusunList?: { id: number; nama: string }[];
  rtList?: { id: number; rt: string; rw: string; dusun?: { nama: string } }[];
}) {
  const [users] = useState(initialUsers);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [selectedRole, setSelectedRole] = useState<string>('Operator');
  const [isPending, startTransition] = useTransition();
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');
  const [selectedModules, setSelectedModules] = useState<string[]>([]);

  const filteredUsers = users.filter(
    (u: any) =>
      u.namaPetugas.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.peran.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const parseModules = (raw?: string | null): string[] => {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const handleOpenModal = (user: any = null) => {
    setEditingUser(user);
    setSelectedRole(user?.peran || 'Operator');
    if (user && user.aksesModul) {
      setSelectedModules(parseModules(user.aksesModul));
    } else {
      setSelectedModules(MODUL_OPTIONS.map((m) => m.id));
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    setSelectedModules([]);
  };

  const handleModuleToggle = (modulId: string) => {
    setSelectedModules((prev) =>
      prev.includes(modulId) ? prev.filter((id) => id !== modulId) : [...prev, modulId]
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    if (editingUser) {
      formData.append('id', editingUser.id.toString());
    }
    formData.append('aksesModul', JSON.stringify(selectedModules));

    startTransition(async () => {
      const result = editingUser
        ? await updatePengguna(formData)
        : await createPengguna(formData);

      if (result.error) {
        Swal.fire('Gagal', result.error, 'error');
      } else {
        Swal.fire({
          icon: 'success',
          title: editingUser ? 'Pengguna berhasil diperbarui' : 'Pengguna berhasil ditambahkan',
          showConfirmButton: false,
          timer: 1400,
        }).then(() => {
          handleCloseModal();
          window.location.reload();
        });
      }
    });
  };

  const handleDelete = async (id: number) => {
    Swal.fire({
      title: 'Hapus pengguna?',
      text: 'Data akun pengguna ini akan dihapus permanen.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#B8502A',
      cancelButtonColor: '#6B6156',
      confirmButtonText: 'Ya, Hapus!',
      cancelButtonText: 'Batal',
    }).then((result) => {
      if (result.isConfirmed) {
        startTransition(async () => {
          const res = await deletePengguna(id);
          if (res.error) {
            Swal.fire('Gagal', res.error, 'error');
          } else {
            Swal.fire({
              icon: 'success',
              title: 'Pengguna berhasil dihapus',
              showConfirmButton: false,
              timer: 1400,
            }).then(() => window.location.reload());
          }
        });
      }
    });
  };

  const isWilayahRole = selectedRole === 'Kepala Dusun' || selectedRole === 'Ketua RT';

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-[#FFFDF8] p-4 sm:p-5 rounded-3xl border border-[#E3DAC8] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B7F72]" size={16} />
          <input
            type="text"
            placeholder="Cari nama petugas, username, atau peran..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl text-xs font-semibold text-[#26201B] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F]"
          />
        </div>

        <div className="flex items-center gap-2 justify-between sm:justify-end">
          <div className="inline-flex items-center p-1 rounded-xl bg-[#F6F2EA] border border-[#E3DAC8]">
            <button
              type="button"
              onClick={() => setViewMode('card')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                viewMode === 'card' ? 'bg-[#1B4332] text-[#FFFDF8]' : 'text-[#6B6156]'
              }`}
            >
              <LayoutGrid size={14} /> Kartu
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                viewMode === 'table' ? 'bg-[#1B4332] text-[#FFFDF8]' : 'text-[#6B6156]'
              }`}
            >
              <Table2 size={14} /> Tabel
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleOpenModal()}
            className="flex items-center gap-1.5 bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] px-4 py-2.5 rounded-xl text-xs font-bold transition-colors shadow-sm cursor-pointer"
          >
            <Plus size={16} />
            Tambah Pengguna
          </button>
        </div>
      </div>

      {/* Card Grid vs Table */}
      {filteredUsers.length === 0 ? (
        <div className="bg-[#FFFDF8] p-12 rounded-3xl border border-[#E3DAC8] text-center text-sm text-[#6B6156]">
          Tidak ada akun pengguna yang sesuai pencarian.
        </div>
      ) : viewMode === 'card' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredUsers.map((u: any) => {
            const mods =
              u.peran === 'Admin' || u.username === 'admin'
                ? MODUL_OPTIONS.map((m) => m.label)
                : parseModules(u.aksesModul).map(
                    (id) => MODUL_OPTIONS.find((m) => m.id === id)?.label || id
                  );

            const wilayahBadge = u.wilayahRt
              ? `RT ${u.wilayahRt.rt}/RW ${u.wilayahRt.rw}`
              : u.wilayahDusun
                ? `Dusun ${u.wilayahDusun.nama}`
                : null;

            return (
              <div
                key={u.id}
                className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] hover:border-[#2D6A4F]/60 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
              >
                <div className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-2xl bg-[#1B4332] text-[#FBF3E0] flex items-center justify-center shrink-0">
                        <User size={20} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-[#26201B] truncate">{u.namaPetugas}</p>
                        <p className="text-[11px] font-mono text-[#6B6156]">@{u.username}</p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        u.isActive
                          ? 'bg-[#E6F0EA] text-[#1B4332]'
                          : 'bg-[#FAEDE7] text-[#B8502A]'
                      }`}
                    >
                      {u.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-2xl bg-[#F6F2EA] border border-[#ECE5D8] text-xs gap-2">
                    <span className="inline-flex items-center gap-1.5 font-bold text-[#1B4332] truncate">
                      <Shield size={14} className="text-[#C68B2C] shrink-0" />
                      {u.peran}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#6B6156] shrink-0">
                      <Clock size={12} />
                      {u.lastLogin
                        ? new Date(u.lastLogin).toLocaleDateString('id-ID')
                        : 'Belum login'}
                    </span>
                  </div>

                  {wilayahBadge && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#FBF3E0] text-[#9A6714] text-[11px] font-bold">
                      <MapPin size={12} />
                      Wilayah: {wilayahBadge}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold text-[#8B7F72] uppercase tracking-wider">
                      Hak Akses Modul ({mods.length})
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {mods.slice(0, 4).map((m) => (
                        <span
                          key={m}
                          className="px-2 py-0.5 rounded-md bg-[#E6F0EA] text-[#1B4332] text-[10px] font-semibold"
                        >
                          {m}
                        </span>
                      ))}
                      {mods.length > 4 && (
                        <span className="px-2 py-0.5 rounded-md bg-[#FBF3E0] text-[#9A6714] text-[10px] font-bold">
                          +{mods.length - 4} modul
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-4 py-3 bg-[#FAF6EE] border-t border-[#ECE5D8] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenModal(u)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#FFFDF8] hover:bg-[#E6F0EA] text-[#1B4332] border border-[#E3DAC8] text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Edit2 size={13} /> Edit &amp; Akses
                  </button>

                  {u.username !== 'admin' && (
                    <button
                      type="button"
                      onClick={() => handleDelete(u.id)}
                      disabled={isPending}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FAEDE7] hover:bg-[#B8502A] text-[#B8502A] hover:text-white text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Trash2 size={13} /> Hapus
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-[#FFFDF8] rounded-3xl shadow-sm border border-[#E3DAC8] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-[#F6F2EA] border-b border-[#E3DAC8] text-[#6B6156]">
                <tr>
                  <th className="px-5 py-3.5 text-xs font-bold uppercase">Nama Petugas</th>
                  <th className="px-5 py-3.5 text-xs font-bold uppercase">Username</th>
                  <th className="px-5 py-3.5 text-xs font-bold uppercase">Peran</th>
                  <th className="px-5 py-3.5 text-xs font-bold uppercase">Wilayah</th>
                  <th className="px-5 py-3.5 text-xs font-bold uppercase">Status</th>
                  <th className="px-5 py-3.5 text-xs font-bold uppercase text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E9DC]">
                {filteredUsers.map((u: any) => (
                  <tr key={u.id} className="hover:bg-[#FAF6EE]">
                    <td className="px-5 py-3.5 font-bold text-[#26201B]">{u.namaPetugas}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#6B6156]">{u.username}</td>
                    <td className="px-5 py-3.5 text-xs font-bold text-[#1B4332]">{u.peran}</td>
                    <td className="px-5 py-3.5 text-xs text-[#6B6156]">
                      {u.wilayahRt
                        ? `RT ${u.wilayahRt.rt}/RW ${u.wilayahRt.rw}`
                        : u.wilayahDusun
                          ? `Dusun ${u.wilayahDusun.nama}`
                          : 'Desa'}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          u.isActive
                            ? 'bg-[#E6F0EA] text-[#1B4332]'
                            : 'bg-[#FAEDE7] text-[#B8502A]'
                        }`}
                      >
                        {u.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenModal(u)}
                          className="p-2 rounded-lg text-[#1B4332] hover:bg-[#E6F0EA] cursor-pointer"
                        >
                          <Edit2 size={15} />
                        </button>
                        {u.username !== 'admin' && (
                          <button
                            type="button"
                            onClick={() => handleDelete(u.id)}
                            disabled={isPending}
                            className="p-2 rounded-lg text-[#B8502A] hover:bg-[#FAEDE7] cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Tambah/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-[#122E22]/55 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#FFFDF8] rounded-3xl border border-[#E3DAC8] shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-[#1B4332] text-[#FFFDF8] flex items-center justify-between shrink-0">
              <h3 className="font-serif text-base font-bold">
                {editingUser ? 'Edit Akun Perangkat / RT' : 'Tambah Akun Perangkat / RT Baru'}
              </h3>
              <button
                type="button"
                onClick={handleCloseModal}
                className="text-[#D8E8DF] hover:text-white p-1 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-[#6B6156] mb-1.5">
                  Nama Lengkap / Jabatan
                </label>
                <input
                  type="text"
                  name="namaPetugas"
                  defaultValue={editingUser?.namaPetugas}
                  required
                  className="w-full px-3.5 py-2.5 bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl text-xs font-semibold text-[#26201B]"
                  placeholder="Contoh: Sutrisno (Ketua RT 02)"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#6B6156] mb-1.5">Username</label>
                  <input
                    type="text"
                    name="username"
                    defaultValue={editingUser?.username}
                    required
                    disabled={editingUser?.username === 'admin'}
                    className="w-full px-3.5 py-2.5 bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl text-xs font-semibold text-[#26201B] disabled:opacity-60"
                    placeholder="Contoh: rt02.kediren"
                  />
                  {editingUser?.username === 'admin' && (
                    <input type="hidden" name="username" value="admin" />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#6B6156] mb-1.5">
                    Password{' '}
                    {editingUser && <span className="font-normal text-[#8B7F72]">(opsional)</span>}
                  </label>
                  <input
                    type="password"
                    name="password"
                    required={!editingUser}
                    className="w-full px-3.5 py-2.5 bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl text-xs font-semibold text-[#26201B]"
                    placeholder="Password login"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B6156] mb-1.5">
                  Hak Akses / Peran Pemerintahan Desa
                </label>
                <select
                  name="peran"
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  disabled={editingUser?.username === 'admin'}
                  className="w-full px-3.5 py-2.5 bg-[#F6F2EA] border border-[#E3DAC8] rounded-xl text-xs font-bold text-[#26201B] disabled:opacity-60"
                >
                  {VILLAGE_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
                {editingUser?.username === 'admin' && (
                  <input type="hidden" name="peran" value="Admin" />
                )}
              </div>

              {/* Optional Wilayah Assignment for Ketua RT / Kepala Dusun */}
              {isWilayahRole && (
                <div className="p-4 rounded-2xl bg-[#FBF3E0]/70 border border-[#C68B2C]/30 grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#9A6714] mb-1">
                      Cakupan Dusun
                    </label>
                    <select
                      name="dusunAksesId"
                      defaultValue={editingUser?.dusunAksesId || ''}
                      className="w-full px-3 py-2 bg-[#FFFDF8] border border-[#E3DAC8] rounded-xl text-xs font-semibold text-[#26201B]"
                    >
                      <option value="">-- Semua Dusun --</option>
                      {dusunList.map((d) => (
                        <option key={d.id} value={d.id}>
                          Dusun {d.nama}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#9A6714] mb-1">
                      Cakupan RT / RW
                    </label>
                    <select
                      name="rtAksesId"
                      defaultValue={editingUser?.rtAksesId || ''}
                      className="w-full px-3 py-2 bg-[#FFFDF8] border border-[#E3DAC8] rounded-xl text-xs font-semibold text-[#26201B]"
                    >
                      <option value="">-- Semua RT --</option>
                      {rtList.map((r) => (
                        <option key={r.id} value={r.id}>
                          RT {r.rt}/RW {r.rw} {r.dusun ? `(${r.dusun.nama})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#6B6156] mb-2">Akses Modul</label>
                <div className="grid grid-cols-2 gap-2.5 p-3.5 bg-[#F6F2EA] border border-[#E3DAC8] rounded-2xl max-h-44 overflow-y-auto">
                  {MODUL_OPTIONS.map((modul) => (
                    <label key={modul.id} className="flex items-center gap-2 cursor-pointer">
                      <div
                        className={`w-4 h-4 rounded flex items-center justify-center border transition-colors shrink-0 ${
                          selectedModules.includes(modul.id)
                            ? 'bg-[#1B4332] border-[#1B4332] text-white'
                            : 'bg-[#FFFDF8] border-[#D6CBB8] text-transparent'
                        }`}
                      >
                        <Check size={12} />
                      </div>
                      <input
                        type="checkbox"
                        className="hidden"
                        checked={selectedModules.includes(modul.id)}
                        onChange={() => handleModuleToggle(modul.id)}
                        disabled={editingUser?.username === 'admin'}
                      />
                      <span className="text-[11px] font-semibold text-[#26201B]">
                        {modul.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-3 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  name="isActive"
                  value="true"
                  defaultChecked={editingUser ? editingUser.isActive : true}
                  disabled={editingUser?.username === 'admin'}
                  className="w-4 h-4 accent-[#1B4332]"
                />
                <span className="text-xs font-bold text-[#26201B]">Akun Aktif</span>
              </label>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-[#ECE5D8]">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-[#6B6156] hover:bg-[#F6F2EA] rounded-xl text-xs font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex items-center gap-1.5 bg-[#1B4332] hover:bg-[#2D6A4F] text-[#FFFDF8] px-5 py-2.5 rounded-xl text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <Check size={15} />
                  Simpan Pengguna
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
