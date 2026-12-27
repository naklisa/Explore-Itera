import type { Metadata } from "next";
import { CampusVibeSection } from "@/components/CampusVibeSection";

export const metadata: Metadata = {
  title: "Peta 3D Kampus, UKM & Myth vs Fact ITERA",
  description:
    "Jelajahi peta 3D dan 5 mini-game kampus ITERA, buka katalog resmi UKM & organisasi mahasiswa (ORMAWA), serta luruskan mitos populer seputar kuliah di ITERA.",
};

export default function KampusPage() {
  return <CampusVibeSection />;
}
