import type { Metadata, Viewport } from "next";
import { SITE_CONFIG } from "@/data/config";
import "./globals.css";

export const metadata: Metadata = {
  title: SITE_CONFIG.siteTitle,
  description: SITE_CONFIG.siteDescription,
  keywords: [
    "ITERA",
    "Institut Teknologi Sumatera",
    "Expo Kampus SMA",
    "ITERA Goes to School 2027",
    "Kuis Prodi ITERA",
    "SNBP ITERA",
    "SNBT ITERA",
    "SMMPTN-Barat",
    "Biaya Hidup Lampung",
  ],
  openGraph: {
    title: SITE_CONFIG.siteTitle,
    description: SITE_CONFIG.siteDescription,
    type: "website",
    locale: "id_ID",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F172A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#F8FAFC] text-[#0F172A] antialiased">
        {children}
      </body>
    </html>
  );
}
