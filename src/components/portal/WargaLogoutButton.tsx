'use client';

import React from 'react';
import { signOut } from 'next-auth/react';
import { LogOut } from 'lucide-react';

export default function WargaLogoutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: '/login?tab=warga' })}
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold text-[#B8502A] bg-[#FAEDE7] hover:bg-[#B8502A] hover:text-white transition-colors cursor-pointer"
    >
      <LogOut size={15} />
      <span>Keluar</span>
    </button>
  );
}
