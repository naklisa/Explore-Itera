import type { Metadata } from "next";
import { ProdiCatalogSection } from "@/components/ProdiCatalogSection";

export const metadata: Metadata = {
  title: "Katalog 41 Program Studi S1 & Akreditasi Terbaru",
  description:
    "Daftar lengkap seluruh 41 Program Studi S1 Institut Teknologi Sumatera (FTI, FTIK, FS) lengkap dengan akreditasi terbaru, mapel pendukung SNBP, syarat buta warna, dan prospek kerja.",
};

export default function ProdiPage() {
  return <ProdiCatalogSection />;
}
