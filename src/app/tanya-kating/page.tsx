import type { Metadata } from "next";
import { TanyaKatingSection } from "@/components/TanyaKatingSection";

export const metadata: Metadata = {
  title: "Tanya Kakak Tingkat & Portal Resmi ITERA",
  description:
    "Hubungi kakak tingkat panitia ITERA Goes to School 2027 lewat WhatsApp, Instagram, atau gabung Grup WA Calon Maba ITERA 2027 lintas sekolah.",
};

export default function TanyaKatingPage() {
  return <TanyaKatingSection />;
}
