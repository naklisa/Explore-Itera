"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  Camera,
  CheckCircle2,
  Compass,
  FileCheck2,
  GraduationCap,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { SITE_CONFIG } from "@/data/config";
import { FACULTIES, PRODI_LIST, PRODI_STATS, type ProdiItem } from "@/data/prodi";
import { ProdiIcon } from "./ProdiIcon";
import { ProdiDetailModal } from "./ProdiDetailModal";

const MENU_CARDS = [
  {
    href: "/kuis",
    title: "Kuis Minat 18 Pertanyaan",
    subtitle: "Kurikulum Merdeka Fase F",
    description:
      "Cocokkan paket mapel pilihan kelas 12, gaya belajar, dan minat kariermu dengan seluruh 41 Prodi S1 ITERA.",
    badge: "Interaktif",
    icon: Compass,
    accent:
      "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  },
  {
    href: "/prodi",
    title: "Katalog 41 Prodi S1",
    subtitle: "FTI • FTIK • FS",
    description:
      "Cari berdasarkan nama prodi, akreditasi terbaru (Unggul s.d. Terakreditasi), mapel pendukung, dan syarat buta warna.",
    badge: "41 Prodi Lengkap",
    icon: BookOpen,
    accent: "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300",
  },
  {
    href: "/passing-grade",
    title: "Passing Grade & Keketatan",
    subtitle: "Daya Tampung & Simulator UTBK",
    description:
      "Cek kuota kursi SNBT, peta prodi terketat sampai peluang tinggi, dan uji skor tryout UTBK kamu di simulator.",
    badge: "Data & Estimasi",
    icon: BarChart3,
    accent:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  },
  {
    href: "/jalur-masuk",
    title: "Jalur Masuk, Berkas & Biaya",
    subtitle: "SNBP, SNBT, SMMPTN-Barat, USMPK",
    description:
      "Checklist lengkap berkas PMB ITERA (pendaftaran, DIM, VERBEK, UKT/KIP-K), info beasiswa, dan biaya hidup Lampung.",
    badge: "Checklist PMB",
    icon: FileCheck2,
    accent:
      "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300",
  },
  {
    href: "/kampus",
    title: "Vibe Kampus & Myth vs Fact",
    subtitle: "GKU, Embung, Kebun Raya, OAIL",
    description:
      "Intip suasana asli kehidupan mahasiswa di kampus 275 hektar sekaligus meluruskan mitos seputar ITERA.",
    badge: "Eksplorasi",
    icon: Camera,
    accent:
      "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  },
  {
    href: "/tanya-kating",
    title: "Tanya Kakak Tingkat",
    subtitle: "WhatsApp, Instagram & Grup Maba",
    description:
      "Masih bingung pilih prodi atau mau tanya pengalaman kuliah langsung? Hubungi kakak tingkat lewat kanal cepat.",
    badge: "Fast Response",
    icon: MessageCircle,
    accent:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  },
];

const FEATURED_PRODI_IDS = [
  "teknik-informatika",
  "teknik-pertambangan",
  "farmasi",
  "teknik-lingkungan",
  "sains-aktuaria",
  "sap",
];

export function HeroSection() {
  const [selectedProdi, setSelectedProdi] = useState<ProdiItem | null>(null);

  const featuredProdi = FEATURED_PRODI_IDS.map((id) =>
    PRODI_LIST.find((p) => p.id === id)
  ).filter((item): item is ProdiItem => Boolean(item));

  return (
    <>
      {/* HERO BANNER */}
      <section className="relative overflow-hidden bg-[#0F172A] text-white dark:border-b dark:border-slate-800/80 dark:bg-[#0B1222]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(248, 250, 252, 0.24) 1px, transparent 0)",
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

        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-7 sm:px-6 sm:pb-16 sm:pt-14">
          <div className="grid items-center gap-7 lg:grid-cols-12 lg:gap-10">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="lg:col-span-7"
            >
              {/* Official Logo + Event Badge */}
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-white p-1.5 shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={SITE_CONFIG.logoPath}
                    alt="Logo Resmi Institut Teknologi Sumatera (ITERA)"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-[#D4AF37]/15 px-3.5 py-1 text-xs font-bold tracking-wide text-[#FDE68A]">
                    <GraduationCap className="h-3.5 w-3.5 text-[#F59E0B]" />
                    {SITE_CONFIG.eventBadge}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
                    {SITE_CONFIG.eventName}
                  </span>
                </div>
              </div>

              <h1 className="font-display text-3xl font-extrabold leading-[1.14] tracking-tight text-white sm:text-4xl lg:text-5xl">
                Panduan Lengkap Masuk{" "}
                <span className="bg-gradient-to-r from-[#FDE68A] via-[#F59E0B] to-[#D4AF37] bg-clip-text text-transparent">
                  Institut Teknologi Sumatera
                </span>
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:mt-5 sm:text-lg">
                {SITE_CONFIG.heroSubtitle}
              </p>

              {/* 2 Primary CTAs */}
              <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center">
                <Link
                  href="/kuis"
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-[#F59E0B] px-6 py-3.5 text-sm font-extrabold text-[#0F172A] shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 active:scale-[0.98] sm:text-base"
                >
                  <Compass className="h-4 w-4" />
                  Mulai Kuis Prodi (18 Soal)
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/prodi"
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xs transition hover:border-[#F59E0B]/60 hover:bg-white/15 active:scale-[0.98] sm:text-base"
                >
                  <BookOpen className="h-4 w-4 text-[#FDE68A]" />
                  Eksplor 41 Prodi S1
                </Link>
              </div>
            </motion.div>

            {/* Right Key Facts Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-md dark:border-[#D4AF37]/25 sm:p-6">
                <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3.5">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#FDE68A]">
                      Profil Singkat PTN
                    </p>
                    <h2 className="font-display text-lg font-bold text-white">
                      Fakta Kunci ITERA 2027
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    PTN Resmi
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  {SITE_CONFIG.heroStats.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-white/10 bg-[#0F172A]/75 p-3.5"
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

                <ul className="mt-4 space-y-2 text-xs text-slate-200">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                    <span>
                      <strong className="text-white">
                        {PRODI_STATS.unggulCount} Prodi Berakreditasi Unggul
                      </strong>{" "}
                      dan {PRODI_STATS.baikSekaliCount} Prodi Baik Sekali dari BAN-PT &amp; LAM.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>
                      Ramah Kurikulum Merdeka: bebas pilih prodi sesuai paket mapel pilihan Fase F.
                    </span>
                  </li>
                </ul>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* BENTO MENU PINTAS KE SEMUA HALAMAN */}
      <section className="py-9 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
              <Building2 className="h-3.5 w-3.5 text-amber-700 dark:text-[#F59E0B]" />
              Eksplorasi Per Menu
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white sm:text-3xl">
              Mau Mulai Cari Tahu dari Mana?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
              Setiap panduan sudah dipisah ke halamannya masing-masing agar lebih
              ringkas, cepat dibuka di HP, dan enak dibaca.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MENU_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.href}
                  href={card.href}
                  className="group flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#D4AF37] hover:shadow-lg hover:shadow-slate-200/60 dark:border-slate-800 dark:bg-[#0F172A] dark:hover:border-[#D4AF37]/80 dark:hover:shadow-black/30"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-2xl ${card.accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {card.badge}
                      </span>
                    </div>
                    <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-[#B45309] dark:text-[#F59E0B]">
                      {card.subtitle}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-extrabold text-[#0F172A] dark:text-white">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                      {card.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-bold text-[#0F172A] dark:border-slate-800 dark:text-slate-200">
                    <span>Buka halaman</span>
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 transition group-hover:bg-[#0F172A] group-hover:text-[#F59E0B] dark:bg-slate-800 dark:group-hover:bg-[#F59E0B] dark:group-hover:text-[#0F172A]">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* CUPLIKAN PRODI UNGGUL & TERFAVORIT */}
      <section className="border-t border-slate-200/80 bg-white py-12 dark:border-slate-800/80 dark:bg-[#090F1E] sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-[#0F172A] dark:bg-slate-800 dark:text-slate-200">
                <Award className="h-3.5 w-3.5 text-[#D4AF37]" />
                Cuplikan Pilihan Prodi
              </span>
              <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white sm:text-3xl">
                Prodi Unggul &amp; Paling Banyak Diincar
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Tap kartu untuk melihat detail cepat, atau buka katalog untuk menjelajahi seluruh 41 prodi S1.
              </p>
            </div>
            <Link
              href="/prodi"
              className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-xl bg-[#0F172A] px-5 py-2.5 text-xs font-bold text-[#F59E0B] transition hover:bg-slate-800 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-amber-400 sm:text-sm"
            >
              Lihat Semua 41 Prodi S1
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProdi.map((prodi) => {
              const faculty = FACULTIES[prodi.faculty];
              return (
                <button
                  key={prodi.id}
                  type="button"
                  onClick={() => setSelectedProdi(prodi)}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 text-left transition hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-white hover:shadow-md dark:border-slate-800 dark:bg-[#0F172A] dark:hover:border-[#D4AF37]/80 dark:hover:bg-[#131C31]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F172A] text-[#F59E0B] dark:bg-slate-800">
                        <ProdiIcon name={prodi.iconName} className="h-5 w-5" />
                      </div>
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${faculty.badgeColor}`}
                        >
                          {prodi.faculty}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            prodi.akreditasi === "Unggul"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                              : "bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-300"
                          }`}
                        >
                          {prodi.akreditasi}
                        </span>
                      </div>
                    </div>
                    <h3 className="mt-3.5 font-display text-base font-extrabold text-[#0F172A] dark:text-white">
                      {prodi.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {prodi.tagline}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs font-bold text-[#0F172A] dark:border-slate-800 dark:text-slate-300">
                    <span>Daya tampung SNBT ±{prodi.dayaTampungSnbt}</span>
                    <span className="text-[#B45309] group-hover:underline dark:text-[#F59E0B]">
                      Detail
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <ProdiDetailModal
        prodi={selectedProdi}
        onClose={() => setSelectedProdi(null)}
      />
    </>
  );
}
