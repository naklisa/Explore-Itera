import type { Metadata } from "next";
import { QuizSection } from "@/components/QuizSection";

export const metadata: Metadata = {
  title: "Kuis Minat Prodi (18 Pertanyaan Kurikulum Merdeka)",
  description:
    "Temukan rekomendasi Top 3 dari 41 Program Studi S1 ITERA yang paling sesuai dengan paket mata pelajaran pilihan Kurikulum Merdeka Fase F dan minat kariermu.",
};

export default function KuisPage() {
  return <QuizSection />;
}
