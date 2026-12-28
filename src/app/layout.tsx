import type { Metadata, Viewport } from "next";
import { SITE_CONFIG } from "@/data/config";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('itera-expo-theme');var isDark=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(isDark){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`;

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  "https://explore-itera.vercel.app";

const OG_ALT =
  "ITERA Goes to School 2027 — 41 Prodi, Kuis Minat & Peta 3D Kampus";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_CONFIG.siteTitle,
    template: "%s | ITERA Goes to School 2027",
  },
  description: SITE_CONFIG.siteDescription,
  icons: {
    icon: SITE_CONFIG.logoPath,
    apple: "/images/logo-itera.png",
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
    url: "/",
    siteName: SITE_CONFIG.eventName,
    type: "website",
    locale: "id_ID",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: OG_ALT,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_CONFIG.siteTitle,
    description: SITE_CONFIG.siteDescription,
    images: ["/opengraph-image"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0F172A" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-[#F8FAFC] text-[#0F172A] antialiased dark:bg-[#020617] dark:text-slate-100">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
