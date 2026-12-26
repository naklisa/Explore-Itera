import type { Metadata } from "next";
import { AdmissionsSection } from "@/components/AdmissionsSection";

export const metadata: Metadata = {
  title: "Jalur Masuk, Checklist Berkas PMB & Biaya Hidup Lampung",
  description:
    "Panduan lengkap SNBP, SNBT, SMMPTN-Barat, USMPK, checklist berkas resmi PMB & DIM ITERA, syarat buta warna, info beasiswa, dan estimasi biaya hidup di Lampung.",
};

export default function JalurMasukPage() {
  return <AdmissionsSection />;
}
