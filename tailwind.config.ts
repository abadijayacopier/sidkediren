import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-jakarta)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["var(--font-lora)", "ui-serif", "Georgia", "serif"],
      },
      colors: {
        brand: {
          primary: "#1B4332",   // Hijau Sawah / Deep Forest
          secondary: "#2D6A4F", // Hijau Padi / Lush Leaf
          accent: "#C68B2C",    // Emas Panen / Harvest Amber
        },
        desa: {
          canvas: "#F6F2EA",    // Krem Gabah / Warm Linen
          surface: "#FFFDF8",   // Putih Gading / Warm Ivory
          sand: "#ECE5D8",      // Pasir Hangat
          border: "#E3DAC8",    // Garis Tanah Lembut
          forest: "#1B4332",    // Hijau Sawah Utama
          forestDark: "#122E22",// Hijau Kanopi Gelap
          leaf: "#2D6A4F",      // Hijau Daun Aktif
          sage: "#E6F0EA",      // Hijau Lembut / Active Pill
          harvest: "#C68B2C",   // Emas Panen
          harvestSoft: "#FBF3E0",
          clay: "#B8502A",      // Terakota Genteng Desa
          claySoft: "#FAEDE7",
          ink: "#26201B",       // Tinta Kayu Jati
          muted: "#6B6156",     // Cokelat Batu Hangat
        },
      },
    },
  },
  plugins: [],
};
export default config;
