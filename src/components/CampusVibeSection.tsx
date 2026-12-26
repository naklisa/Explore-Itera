"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  RefreshCw,
} from "lucide-react";
import { CAMPUS_GALLERY, MYTH_VS_FACT_LIST } from "@/data/campus";
import { Campus3DLauncher } from "./campus3d/Campus3DLauncher";

export function CampusVibeSection() {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const scrollGallery = (direction: "left" | "right") => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.78));
    el.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  const toggleMythCard = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const allRevealed = MYTH_VS_FACT_LIST.every((item) => revealedIds[item.id]);

  const toggleAllMyths = () => {
    if (allRevealed) {
      setRevealedIds({});
    } else {
      const next: Record<string, boolean> = {};
      MYTH_VS_FACT_LIST.forEach((item) => {
        next[item.id] = true;
      });
      setRevealedIds(next);
    }
  };

  return (
    <section className="pb-24 pt-6 sm:pb-28 sm:pt-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* PART 0: MINIATUR 3D FULL CAMPUS & 5 MINI-GAME (ON-DEMAND LAZY LOAD) */}
        <div className="mb-6">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white sm:text-4xl">
            Suasana Kampus, Peta 3D &amp; Myth vs Fact ITERA
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            Jelajahi miniatur 3D seluruh gedung ITERA sesuai denah asli, mainkan
            5 mini-game interaktif, lihat galeri foto asli kampus, dan cek fakta
            di balik mitos populer tentang ITERA.
          </p>
        </div>

        <Campus3DLauncher />

        {/* PART 1: GALERI SUASANA KAMPUS */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-xl font-extrabold tracking-tight text-[#0F172A] dark:text-white sm:text-2xl">
              Galeri Foto Asli Spot Ikonik ITERA
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Geser galeri untuk melihat suasana nyata di kawasan kampus 275
              hektar — mulai dari Gedung Kuliah Umum, Embung, Kebun Raya, hingga
              Observatorium Astronomi OAIL.
            </p>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={() => scrollGallery("left")}
              aria-label="Geser galeri ke kiri"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0F172A] shadow-2xs transition hover:border-[#0F172A] hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 dark:hover:border-[#F59E0B]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollGallery("right")}
              aria-label="Geser galeri ke kanan"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0F172A] shadow-2xs transition hover:border-[#0F172A] hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 dark:hover:border-[#F59E0B]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Horizontal Scroll-Snap Gallery */}
        <div
          ref={scrollContainerRef}
          className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0"
        >
          {CAMPUS_GALLERY.map((spot) => (
            <article
              key={spot.id}
              className="flex w-[84vw] max-w-[360px] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:border-[#D4AF37] dark:border-slate-800 dark:bg-[#0F172A] dark:hover:border-[#D4AF37]/80 sm:w-[340px]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0F172A]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={spot.imageSrc}
                  alt={spot.imageAlt}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 hover:scale-105"
                />
                <span className="absolute right-3 top-3 rounded-full bg-[#F59E0B] px-2.5 py-1 text-[11px] font-extrabold text-[#0F172A] shadow-xs">
                  {spot.badge}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#B45309] dark:text-[#F59E0B]">
                  {spot.subtitle}
                </p>
                <h2 className="mt-1 font-display text-lg font-extrabold text-[#0F172A] dark:text-white">
                  {spot.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                  {spot.description}
                </p>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-1 text-center text-xs text-slate-400 sm:hidden">
          Geser kartu ke samping untuk melihat spot lainnya
        </p>

        {/* PART 2: MYTH VS FACT INTERAKTIF */}
        <div className="mt-12 sm:mt-16">
          <div className="mb-6 flex flex-col items-start gap-3">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
                Meluruskan Mitos Populer Seputar ITERA
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Tap setiap kartu mitos di bawah ini untuk membuka fakta aslinya
                dari pengalaman kuliah di ITERA.
              </p>
            </div>

            <button
              type="button"
              onClick={toggleAllMyths}
              className="inline-flex min-h-[40px] w-fit items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#0F172A] shadow-2xs transition hover:border-[#0F172A] dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-100 dark:hover:border-[#F59E0B]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {allRevealed ? "Tutup Semua Fakta" : "Buka Semua Fakta"}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MYTH_VS_FACT_LIST.map((item) => {
              const isFactVisible = Boolean(revealedIds[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleMythCard(item.id)}
                  aria-pressed={isFactVisible}
                  className={`group relative flex min-h-[225px] w-full flex-col justify-between overflow-hidden rounded-3xl border p-5 text-left transition-all active:scale-[0.99] ${
                    isFactVisible
                      ? "border-[#0F172A] bg-[#0F172A] text-white shadow-lg dark:border-[#F59E0B]/60 dark:bg-[#13203B]"
                      : "border-slate-200 bg-white text-[#0F172A] hover:border-[#D4AF37] hover:shadow-md dark:border-slate-800 dark:bg-[#0F172A] dark:text-white dark:hover:border-[#D4AF37]/80"
                  }`}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {!isFactVisible ? (
                      <motion.div
                        key="myth"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.18 }}
                        className="flex h-full flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-rose-700 dark:bg-rose-950/70 dark:text-rose-300">
                              <HelpCircle className="h-3.5 w-3.5" />
                              Mitos
                            </span>
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                              {item.category}
                            </span>
                          </div>
                          <p className="mt-4 font-display text-base font-extrabold leading-snug text-[#0F172A] dark:text-white sm:text-lg">
                            {item.myth}
                          </p>
                        </div>

                        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-bold text-[#B45309] dark:border-slate-800 dark:text-[#F59E0B]">
                          <span>Tap untuk cek faktanya</span>
                          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] text-amber-900 transition group-hover:bg-[#F59E0B] group-hover:text-[#0F172A] dark:bg-amber-950/70 dark:text-amber-300">
                            Buka Fakta
                          </span>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="fact"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.18 }}
                        className="flex h-full flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-emerald-300">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Fakta ITERA
                            </span>
                            <span className="text-[11px] font-medium text-slate-400">
                              {item.category}
                            </span>
                          </div>
                          <h3 className="mt-3 font-display text-sm font-extrabold text-[#F59E0B] sm:text-base">
                            {item.factTitle}
                          </h3>
                          <p className="mt-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
                            {item.fact}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] font-semibold text-slate-400">
                          <span>Fakta terverifikasi</span>
                          <span className="text-[#FDE68A]">Tap untuk balik</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
