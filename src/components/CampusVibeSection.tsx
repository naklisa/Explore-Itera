"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import {
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Loader2,
  Users,
} from "lucide-react";
import { Campus3DLauncher } from "./campus3d/Campus3DLauncher";

const OrmawaCatalogContent = dynamic(() => import("./OrmawaCatalogContent"), {
  ssr: false,
  loading: () => (
    <div className="mt-5 flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-[#F8FAFC] py-8 text-xs font-bold text-slate-500 dark:border-slate-800 dark:bg-[#131C31] dark:text-slate-400">
      <Loader2 className="h-4 w-4 animate-spin text-[#F59E0B]" />
      Memuat katalog UKM &amp; Organisasi ITERA...
    </div>
  ),
});

const MythFactContent = dynamic(() => import("./MythFactContent"), {
  ssr: false,
  loading: () => (
    <div className="mt-5 flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-[#F8FAFC] py-8 text-xs font-bold text-slate-500 dark:border-slate-800 dark:bg-[#131C31] dark:text-slate-400">
      <Loader2 className="h-4 w-4 animate-spin text-[#F59E0B]" />
      Memuat kartu Myth vs Fact ITERA...
    </div>
  ),
});

export function CampusVibeSection() {
  const [showOrmawa, setShowOrmawa] = useState(false);
  const [showMythFact, setShowMythFact] = useState(false);

  return (
    <section className="pb-24 pt-6 sm:pb-28 sm:pt-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* PART 0: MINIATUR 3D FULL CAMPUS & 5 MINI-GAME (ON-DEMAND LAZY LOAD) */}
        <div className="mb-6">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white sm:text-4xl">
            Peta 3D Kampus, UKM &amp; Myth vs Fact ITERA
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            Jelajahi miniatur 3D seluruh gedung ITERA sesuai denah asli, mainkan
            5 mini-game interaktif, lalu buka katalog UKM &amp; organisasi atau
            Myth vs Fact saat kamu membutuhkannya.
          </p>
        </div>

        <Campus3DLauncher />

        {/* PART 1: KATALOG UKM & ORGANISASI MAHASISWA (ON-DEMAND EXPANDABLE) */}
        <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition dark:border-slate-800 dark:bg-[#0F172A] sm:mt-10 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0F172A] text-[#F59E0B] dark:bg-slate-800">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-lg font-extrabold tracking-tight text-[#0F172A] dark:text-white sm:text-xl">
                    Katalog UKM &amp; Organisasi Mahasiswa (ORMAWA)
                  </h2>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-900 dark:bg-amber-950/70 dark:text-amber-300">
                    42 UKM &amp; 2 Lembaga KM
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                  Intip daftar lengkap UKM resmi KM ITERA berlogo — mulai dari
                  robotika, olahraga, bela diri, seni, pers, mapala, e-sports,
                  kerohanian, hingga paguyuban daerah.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowOrmawa((prev) => !prev)}
              aria-expanded={showOrmawa}
              className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-extrabold transition active:scale-[0.98] sm:text-sm ${
                showOrmawa
                  ? "border border-slate-200 bg-slate-100 text-[#0F172A] hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                  : "bg-[#0F172A] text-[#F59E0B] shadow-md hover:bg-slate-800 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-amber-400"
              }`}
            >
              {showOrmawa ? (
                <>
                  <span>Tutup</span>
                  <ChevronUp className="h-4 w-4" />
                </>
              ) : (
                <>
                  <span>Buka Katalog</span>
                  <ChevronDown className="h-4 w-4" />
                </>
              )}
            </button>
          </div>

          {showOrmawa && <OrmawaCatalogContent />}
        </div>

        {/* PART 2: MYTH VS FACT INTERAKTIF (ON-DEMAND EXPANDABLE) */}
        <div className="mt-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition dark:border-slate-800 dark:bg-[#0F172A] sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-[#B45309] dark:bg-amber-950/60 dark:text-[#F59E0B]">
                <HelpCircle className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-lg font-extrabold tracking-tight text-[#0F172A] dark:text-white sm:text-xl">
                    Meluruskan Mitos Populer Seputar ITERA
                  </h2>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                    6 Mitos vs Fakta
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                  Penasaran soal cuaca Lampung, jarak ke pusat kota, Kurikulum
                  Merdeka, atau biaya kuliah? Buka kartu interaktif untuk cek
                  fakta aslinya.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowMythFact((prev) => !prev)}
              aria-expanded={showMythFact}
              className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-extrabold transition active:scale-[0.98] sm:text-sm ${
                showMythFact
                  ? "border border-slate-200 bg-slate-100 text-[#0F172A] hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                  : "bg-[#0F172A] text-[#F59E0B] shadow-md hover:bg-slate-800 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-amber-400"
              }`}
            >
              {showMythFact ? (
                <>
                  <span>Tutup</span>
                  <ChevronUp className="h-4 w-4" />
                </>
              ) : (
                <>
                  <span>Buka Myth vs Fact</span>
                  <ChevronDown className="h-4 w-4" />
                </>
              )}
            </button>
          </div>

          {showMythFact && <MythFactContent />}
        </div>
      </div>
    </section>
  );
}
