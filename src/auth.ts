import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { skipCSRFCheck } from "@auth/core";
import { authConfig } from "./auth.config";

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  trustHost: true,
  skipCSRFCheck: skipCSRFCheck,
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "sid-kediren-auth-fallback-secret-2026",
  providers: [
    // Provider 1: Admin login (username + password)
    Credentials({
      id: "admin-login",
      name: "Admin",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null;

        const user = await prisma.pengguna.findUnique({
          where: { username: credentials.username as string },
        });

        if (!user || !user.isActive) return null;

        const isPasswordCorrect = await bcrypt.compare(
          credentials.password as string,
          user.passwordHash
        );

        if (!isPasswordCorrect) return null;

        await prisma.pengguna
          .update({ where: { id: user.id }, data: { lastLogin: new Date() } })
          .catch(() => {});

        return {
          id: user.id.toString(),
          name: user.namaPetugas,
          email: user.username,
          role: user.peran,
          loginType: "admin",
          aksesModul: (user as any).aksesModul || '[]',
          dusunAksesId: user.dusunAksesId ?? null,
          rtAksesId: user.rtAksesId ?? null,
        } as any;
      },
    }),

    // Provider 2: Warga login (NIK + PIN)
    Credentials({
      id: "warga-login",
      name: "Warga",
      credentials: {
        nik: { label: "NIK", type: "text" },
        pin: { label: "PIN", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.nik || !credentials?.pin) return null;

        const penduduk = await prisma.penduduk.findUnique({
          where: { nik: credentials.nik as string },
          include: { keluarga: true },
        });

        if (!penduduk || !penduduk.isHidup) return null;
        if (!(penduduk as any).pinHash) return null;

        const isPinCorrect = await bcrypt.compare(
          credentials.pin as string,
          (penduduk as any).pinHash
        );

        if (!isPinCorrect) return null;

        return {
          id: penduduk.nik,
          name: penduduk.namaLengkap,
          email: penduduk.nik,
          role: "Warga",
          loginType: "warga",
          nik: penduduk.nik,
          noKk: penduduk.noKk,
        } as any;
      },
    }),
  ],
} as any);
