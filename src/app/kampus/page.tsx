import type { Metadata } from "next";
import { CampusVibeSection } from "@/components/CampusVibeSection";

export const metadata: Metadata = {
  title: "Vibe Kampus & Myth vs Fact ITERA",
  description:
    "Jelajahi spot ikonik ITERA (GKU, Embung, Kebun Raya, OAIL, UKM & Himpunan) serta bongkar mitos populer seputar kuliah di Institut Teknologi Sumatera.",
};

export default function KampusPage() {
  return <CampusVibeSection />;
}
