import type { Metadata, Viewport } from "next";
import { SITE_CONFIG } from "@/data/config";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: SITE_CONFIG.siteTitle,
    template: "%s | ITERA Goes to School 2027",
  },
  description: SITE_CONFIG.siteDescription,
  icons: {
    icon: SITE_CONFIG.logoPath,
    apple: SITE_CONFIG.logoPath,
  },
  keywords: [
    "ITERA",
    "Institut Teknologi Sumatera",
    "ITERA Goes to School 2027",
    "41 Prodi ITERA",
    "Akreditasi Prodi ITERA",
    "Kuis Prodi ITERA Kurikulum Merdeka",
    "Passing Grade ITERA",
    "Daya Tampung SNBT ITERA",
    "Syarat Berkas PMB ITERA",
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
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
