import type { Metadata, Viewport } from "next";
import { SITE_CONFIG } from "@/data/config";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('itera-expo-theme');var isDark=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(isDark){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`;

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
