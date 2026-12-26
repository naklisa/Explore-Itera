"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import {
  AlertTriangle,
  Box,
  Compass,
  ExternalLink,
  Gamepad2,
  Loader2,
  MapPin,
  Play,
} from "lucide-react";
import {
  CAMPUS_ZONES,
  MINI_GAMES,
  type GameMode,
  type TimeOfDay,
} from "@/data/campus3d";

/**
 * Lazy-loaded Three.js + React Three Fiber bundle (ssr: false).
 * Tidak diunduh maupun dirender sama sekali sampai user menekan tombol Mulai!
 */
const Campus3DExperience = dynamic(() => import("./Campus3DExperience"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[500px] flex-col items-center justify-center rounded-3xl border border-slate-200 bg-[#0F172A] px-6 text-center text-white dark:border-slate-800 sm:h-[580px]">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F59E0B]/15 text-[#F59E0B] ring-1 ring-[#F59E0B]/40">
        <Loader2 className="h-7 w-7 animate-spin" />
      </div>
      <p className="mt-4 font-display text-lg font-extrabold">
        Memuat Peta 3D &amp; 5 Permainan Kampus ITERA...
      </p>
      <p className="mt-1 max-w-md text-xs text-slate-300">
        Menyiapkan miniatur seluruh gedung ITERA sesuai denah asli (Gerbang,
        Gedung A–F, GKU, Labtek, Embung, PLTS, Asrama, Kebun Raya, &amp; OAIL).
      </p>
    </div>
  ),
});

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") ||
          canvas.getContext("webgl") ||
          canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export function Campus3DLauncher() {
  const [isActive, setIsActive] = useState(false);
  const [launchMode, setLaunchMode] = useState<GameMode>("explore");
  const [launchTime, setLaunchTime] = useState<TimeOfDay>("day");
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  const handleLaunch = (mode: GameMode) => {
    if (!detectWebGLSupport()) {
      setWebglUnsupported(true);
      return;
    }
    const isDarkDoc =
      typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark");
    setLaunchTime(
      mode === "energy-night"
        ? "night"
        : mode === "scooter-race"
          ? "sunset"
          : isDarkDoc
            ? "night"
            : "day"
    );
    setLaunchMode(mode);
    setIsActive(true);
  };

  // Fallback otomatis bila perangkat lawas tidak mendukung WebGL
  if (webglUnsupported) {
    return (
      <div className="mb-12 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0F172A] sm:p-8">
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/35 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-[#F59E0B]" />
          <div>
            <p className="font-bold">Mode Ringan Aktif (WebGL Tidak Tersedia)</p>
            <p className="mt-0.5">
              Perangkat atau browser kamu belum mengaktifkan WebGL untuk 3D.
              Tenang, kamu tetap bisa melihat daftar 10 zona utama kampus ITERA
              di bawah ini!
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CAMPUS_ZONES.map((zone) => (
            <div
              key={zone.id}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#131C31]"
            >
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#B45309] dark:text-[#F59E0B]">
                {zone.category}
              </p>
              <h3 className="mt-1 font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                {zone.name}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {zone.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Aktif: Muat & Render 3D Campus Experience (on-demand)
  if (isActive) {
    return (
      <div className="mb-12">
        <Campus3DExperience
          initialTimeOfDay={launchTime}
          initialGameMode={launchMode}
          onClose={() => setIsActive(false)}
        />
      </div>
    );
  }

  // State Awal (Ringan 0 KB Three.js): Kartu Undangan "Mulai Peta 3D & Permainan"
  return (
    <div className="mb-12 overflow-hidden rounded-3xl border border-slate-200 bg-[#0F172A] text-white shadow-xl shadow-slate-900/15 dark:border-[#D4AF37]/30 dark:bg-[#0B1222]">
      <div className="relative p-6 sm:p-8 lg:p-10">
        {/* Decorative Subtle Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#F59E0B]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-10 h-56 w-56 rounded-full bg-sky-500/15 blur-3xl"
        />

        <div className="relative grid items-center gap-7 lg:grid-cols-12">
          {/* Left Copy & Main Launch Button */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#FDE68A]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-3 py-1">
                <Box className="h-3.5 w-3.5 text-[#F59E0B]" />
                Miniatur 3D Sesuai Denah Asli ITERA
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-slate-300">
                <Gamepad2 className="h-3.5 w-3.5 text-[#F59E0B]" />5 Mini-Game
                Interaktif
              </span>
            </div>

            <h2 className="mt-4 font-display text-2xl font-extrabold leading-tight sm:text-3xl">
              Jelajahi Peta 3D Full Campus &amp; Mainkan 5 Permainan Seru
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              Mulai dari Gerbang Utama di Jl. Terusan Ryacudu, Gedung A–F, GKU 1
              &amp; 2, Kompleks Labtek (1–3 &amp; OZT), Deretan Embung, PLTS 1
              MWp, Asrama TB 1–5, Masjid Kampus, Kebun Raya, hingga Observatorium
              OAIL — semuanya dimodelkan 3D ringan langsung di browser tanpa
              install aplikasi.
            </p>

            {/* Primary CTA Buttons */}
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => handleLaunch("explore")}
                className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-2xl bg-[#F59E0B] px-6 py-3.5 font-display text-sm font-extrabold text-[#0F172A] shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 active:scale-[0.98] sm:text-base"
              >
                <Play className="h-4 w-4 fill-current" />
                Mulai Peta 3D &amp; Permainan
              </button>

              <a
                href="https://peta.itera.ac.id"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/5 px-5 py-3 text-xs font-bold text-slate-200 transition hover:border-[#F59E0B]/60 hover:bg-white/10 hover:text-white sm:text-sm"
              >
                <Compass className="h-4 w-4 text-[#F59E0B]" />
                Buka peta.itera.ac.id
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <p className="mt-2.5 text-[11px] text-slate-400">
              Mode hemat kuota &amp; baterai: mesin 3D baru dimuat saat kamu
              menekan tombol Mulai, dan bisa ditutup kapan saja.
            </p>
          </div>

          {/* Right Quick-Launch 5 Mini-Games Preview */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xs">
              <div className="mb-3 flex items-center justify-between">
                <p className="font-display text-xs font-extrabold uppercase tracking-wider text-[#FDE68A]">
                  Langsung Main Salah Satu Game:
                </p>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                  <MapPin className="h-3 w-3 text-[#F59E0B]" />
                  10 Zona ITERA
                </span>
              </div>
              <div className="space-y-2">
                {MINI_GAMES.map((game, idx) => (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => handleLaunch(game.id)}
                    className="group flex w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0F172A]/80 px-3.5 py-2.5 text-left transition hover:border-[#F59E0B] hover:bg-[#131C31]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-display text-xs font-extrabold text-white group-hover:text-[#F59E0B] sm:text-sm">
                        {idx + 1}. {game.title}
                      </p>
                      <p className="truncate text-[11px] text-slate-400">
                        {game.controlHint}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-white/10 px-2.5 py-1 text-[10px] font-extrabold text-[#FDE68A] group-hover:bg-[#F59E0B] group-hover:text-[#0F172A]">
                      Main
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
