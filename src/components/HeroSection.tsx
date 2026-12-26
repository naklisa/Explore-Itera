"use client";

import { motion } from "framer-motion";
import { ArrowRight, Compass, MapPin, Sparkles } from "lucide-react";
import { SITE_CONFIG } from "@/data/config";

export function HeroSection() {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#0F172A] text-white"
    >
      {/* Lightweight Decorative Background Glow & Subtle Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(248, 250, 252, 0.25) 1px, transparent 0)",
          backgroundSize: "28px 28px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[#F59E0B]/20 blur-3xl sm:h-[420px] sm:w-[420px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-sky-500/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Main Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="lg:col-span-7"
          >
            {/* Event Badge */}
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#FDE68A]">
                <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
                {SITE_CONFIG.eventBadge}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-[#F59E0B]" />
                {SITE_CONFIG.eventName} • {SITE_CONFIG.schoolName}
              </span>
            </div>

            {/* Headline */}
            <h1 className="font-display text-3xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-5xl">
              Kenalan Sama{" "}
              <span className="bg-gradient-to-r from-[#FDE68A] via-[#F59E0B] to-[#D4AF37] bg-clip-text text-transparent">
                ITERA
              </span>
              , Kampus Teknologi Seru di Sumatera!
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:mt-5 sm:text-lg">
              {SITE_CONFIG.heroSubtitle}
            </p>

            {/* Primary & Secondary CTAs (Thumb-Friendly Full-Width on Small Mobile) */}
            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center">
              <a
                href="#kuis"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-[#F59E0B] px-6 py-3.5 text-sm font-extrabold text-[#0F172A] shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 active:scale-[0.98] sm:text-base"
              >
                <Sparkles className="h-4 w-4" />
                Mulai Kuis Prodi
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#prodi"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xs transition hover:border-[#F59E0B]/60 hover:bg-white/15 active:scale-[0.98] sm:text-base"
              >
                <Compass className="h-4 w-4 text-[#FDE68A]" />
                Eksplor Prodi
              </a>
            </div>

            {/* Quick Reassurance Micro-Copy */}
            <p className="mt-4 text-xs text-slate-400">
              Cuma 1 menit buat cek kecocokan jurusanku • 100% gratis, tanpa login
            </p>
          </motion.div>

          {/* Right Highlight Card — Quick Campus Snapshot */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
            className="lg:col-span-5"
          >
            <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-md sm:p-6">
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3.5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
                    Panduan Cepat Maba 2027
                  </p>
                  <h2 className="font-display text-lg font-bold text-white">
                    Kenapa Banyak Anak SMA Incar ITERA?
                  </h2>
                </div>
                <span className="rounded-xl bg-[#D4AF37]/20 px-2.5 py-1 text-xs font-bold text-[#FDE68A]">
                  PTN
                </span>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                {SITE_CONFIG.heroStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/10 bg-[#0F172A]/70 p-3 text-center"
                  >
                    <div className="font-display text-base font-extrabold text-[#F59E0B] sm:text-lg">
                      {stat.value}
                    </div>
                    <div className="mt-1 text-[11px] leading-snug text-slate-300">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* 3 Quick Highlight Bullets */}
              <ul className="mt-4 space-y-2.5 text-xs text-slate-200 sm:text-sm">
                <li className="flex items-start gap-2.5">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#F59E0B]" />
                  <span>
                    <strong className="text-white">3 Fakultas Keren:</strong>{" "}
                    FTI, FTIK, dan FS — terbuka untuk anak IPA maupun lintas minat IPS.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-sky-400" />
                  <span>
                    <strong className="text-white">Fasilitas Unik:</strong>{" "}
                    Punya Kebun Raya, 6 Embung estetik, sampai Observatorium Astronomi!
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                  <span>
                    <strong className="text-white">Ramah Kantong:</strong>{" "}
                    Kosan & kuliner Lampung terjangkau, plus banyak jalur beasiswa.
                  </span>
                </li>
              </ul>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
