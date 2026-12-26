"use client";

import { useState } from "react";
import { MotionConfig } from "framer-motion";
import type { ProdiItem } from "@/data/prodi";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { QuizSection } from "./QuizSection";
import { ProdiCatalogSection } from "./ProdiCatalogSection";
import { AdmissionsSection } from "./AdmissionsSection";
import { CampusVibeSection } from "./CampusVibeSection";
import { TanyaKatingSection } from "./TanyaKatingSection";
import { FloatingKatingFab } from "./FloatingKatingFab";
import { ProdiDetailModal } from "./ProdiDetailModal";

export function ExpoAppClient() {
  const [selectedProdi, setSelectedProdi] = useState<ProdiItem | null>(null);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] antialiased selection:bg-[#F59E0B]/30 selection:text-[#0F172A]">
        <Navbar />
        <main>
          <HeroSection />
          <QuizSection onSelectProdi={setSelectedProdi} />
          <ProdiCatalogSection onSelectProdi={setSelectedProdi} />
          <AdmissionsSection />
          <CampusVibeSection />
          <TanyaKatingSection />
        </main>
        <FloatingKatingFab />
        <ProdiDetailModal
          prodi={selectedProdi}
          onClose={() => setSelectedProdi(null)}
        />
      </div>
    </MotionConfig>
  );
}
