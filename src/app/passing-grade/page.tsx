import type { Metadata } from "next";
import { PassingGradeSection } from "@/components/PassingGradeSection";

export const metadata: Metadata = {
  title: "Passing Grade, Daya Tampung SNBT & Peta Keketatan",
  description:
    "Cek daya tampung SNBT, tingkat keketatan seluruh 41 prodi S1 ITERA, estimasi target skor belajar UTBK (non-resmi), dan simulator skor tryout.",
};

export default function PassingGradePage() {
  return <PassingGradeSection />;
}
