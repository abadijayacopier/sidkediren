import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Lora } from "next/font/google";
import "./globals.css";

import { AuthProvider } from "@/components/providers/session-provider";
import PWARegister from "@/components/providers/PWARegister";
import SmartDesaChatWidget from "@/components/chat/SmartDesaChatWidget";
import { auth } from "@/auth";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-lora",
  display: "swap",
});

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Smart Desa Kediren — SID Terpadu",
  description: "Sistem Informasi Desa Terintegrasi untuk Pelayanan Publik dan Administrasi Desa Kediren.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/smart-desa-icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/smart-desa-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth().catch(() => null);

  return (
    <html lang="id" className={`${plusJakarta.variable} ${lora.variable}`}>
      <body className="antialiased font-sans">
        <AuthProvider session={session}>
          <PWARegister />
          {children}
          <SmartDesaChatWidget />
        </AuthProvider>
      </body>
    </html>
  );
}
