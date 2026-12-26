"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  Bike,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  GraduationCap,
  Home,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Utensils,
  Wallet,
} from "lucide-react";
import {
  BEASISWA_LIST,
  BIAYA_HIDUP_LAMPUNG,
  JALUR_MASUK_LIST,
  type JalurMasukItem,
  type LivingCostItem,
} from "@/data/admissions";

const COST_ICON_MAP: Record<
  LivingCostItem["icon"],
  React.ComponentType<{ className?: string }>
> = {
  Home,
  Utensils,
  Bike,
  Sparkles,
};

export function AdmissionsSection() {
  const [activeJalurId, setActiveJalurId] =
    useState<JalurMasukItem["id"]>("snbp");

  const activeJalur =
    JALUR_MASUK_LIST.find((item) => item.id === activeJalurId) ??
    JALUR_MASUK_LIST[0];

  return (
    <section id="jalur-masuk" className="scroll-mt-28 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Section Heading */}
        <div className="mb-8 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-amber-900">
            <BookOpenCheck className="h-3.5 w-3.5 text-amber-700" />
            Cheat Sheet PMB &amp; Keuangan
          </span>
          <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
            Jalur Masuk, Beasiswa &amp; Biaya Hidup di Lampung
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            Biar persiapan kamu makin terarah — dan orang tua di rumah juga makin
            tenang — ini rangkuman praktis cara masuk ITERA sampai estimasi pengeluaran bulanannya!
          </p>
        </div>

        {/* PART 1: JALUR MASUK TABS (SNBP, SNBT, SMMPTN-Barat) */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-lg shadow-slate-200/40 sm:p-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="font-display text-lg font-extrabold text-[#0F172A] sm:text-xl">
              3 Jalur Utama Masuk ITERA
            </h3>

            {/* Tab Selector */}
            <div
              role="tablist"
              aria-label="Jalur masuk ITERA"
              className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100 p-1.5"
            >
              {JALUR_MASUK_LIST.map((jalur) => {
                const isActive = jalur.id === activeJalurId;
                return (
                  <button
                    key={jalur.id}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setActiveJalurId(jalur.id)}
                    className={`min-h-[40px] rounded-xl px-3 py-2 text-xs font-bold transition sm:px-4 sm:text-sm ${
                      isActive
                        ? "bg-[#0F172A] text-[#F59E0B] shadow-xs"
                        : "text-slate-600 hover:text-[#0F172A]"
                    }`}
                  >
                    {jalur.name}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeJalur.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-6"
            >
              {/* Jalur Header Info */}
              <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#0F172A] px-3 py-1 text-xs font-bold text-[#F59E0B]">
                    {activeJalur.badge}
                  </span>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                    {activeJalur.quotaHint}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
                    <CalendarClock className="h-3.5 w-3.5 text-slate-500" />
                    {activeJalur.timelineHint}
                  </span>
                </div>
                <h4 className="mt-3 font-display text-lg font-extrabold text-[#0F172A]">
                  {activeJalur.name} — {activeJalur.fullName}
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {activeJalur.summary}
                </p>
              </div>

              {/* Syarat & Tips Grid */}
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
                  <h5 className="mb-3 flex items-center gap-2 font-display text-sm font-extrabold uppercase tracking-wide text-[#0F172A]">
                    <BadgeCheck className="h-4 w-4 text-sky-600" />
                    Gambaran &amp; Syarat Utama
                  </h5>
                  <ul className="space-y-2.5">
                    {activeJalur.syaratUtama.map((syarat) => (
                      <li
                        key={syarat}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                        <span>{syarat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4 sm:p-5">
                  <h5 className="mb-3 flex items-center gap-2 font-display text-sm font-extrabold uppercase tracking-wide text-[#0F172A]">
                    <Lightbulb className="h-4 w-4 text-amber-600" />
                    Tips Persiapan Ala Kating
                  </h5>
                  <ul className="space-y-2.5">
                    {activeJalur.tipsLolos.map((tip) => (
                      <li
                        key={tip}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700 sm:text-sm"
                      >
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#F59E0B]" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <p className="mt-4 text-[11px] text-slate-500">
                *Catatan: Jadwal &amp; ketentuan teknis dapat menyesuaikan pengumuman resmi panitia SNPMB &amp; PMB ITERA 2027.
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* PART 2: INFO BEASISWA */}
        <div className="mt-8">
          <div className="mb-4 flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-[#D4AF37]" />
            <h3 className="font-display text-lg font-extrabold text-[#0F172A] sm:text-xl">
              Info Beasiswa Kuliah di ITERA
            </h3>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {BEASISWA_LIST.map((bea) => (
              <div
                key={bea.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-[#D4AF37]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200">
                      {bea.tag}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">
                      {bea.provider}
                    </span>
                  </div>
                  <h4 className="mt-3 font-display text-base font-extrabold text-[#0F172A]">
                    {bea.name}
                  </h4>
                  <p className="mt-1 text-xs font-bold text-[#B45309]">
                    {bea.benefit}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {bea.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* PART 3: HIGHLIGHT CARD ESTIMASI BIAYA HIDUP & KOSAN DI LAMPUNG */}
        <div className="mt-8 overflow-hidden rounded-3xl bg-[#0F172A] text-white shadow-xl">
          <div className="relative p-6 sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#F59E0B]/15 blur-3xl"
            />

            <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3 py-1 text-xs font-bold text-[#FDE68A]">
                  <Wallet className="h-3.5 w-3.5 text-[#F59E0B]" />
                  Ramah Buat Siswa &amp; Orang Tua
                </span>
                <h3 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {BIAYA_HIDUP_LAMPUNG.headline}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {BIAYA_HIDUP_LAMPUNG.subheadline}
                </p>
              </div>

              {/* Monthly Total Highlight Pill */}
              <div className="shrink-0 rounded-2xl border border-[#F59E0B]/40 bg-white/10 p-5 backdrop-blur-xs lg:text-right">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FDE68A]">
                  Rata-Rata Total Pengeluaran
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-[#F59E0B] sm:text-3xl">
                  {BIAYA_HIDUP_LAMPUNG.monthlyTotalRange}
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  {BIAYA_HIDUP_LAMPUNG.monthlyTotalNote}
                </p>
              </div>
            </div>

            {/* 4 Cost Breakdown Cards */}
            <div className="relative mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {BIAYA_HIDUP_LAMPUNG.breakdown.map((item) => {
                const Icon = COST_ICON_MAP[item.icon];
                return (
                  <div
                    key={item.category}
                    className="rounded-2xl border border-white/10 bg-white/[0.06] p-4"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F59E0B]/20 text-[#F59E0B]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h4 className="mt-3 text-sm font-bold text-white">
                      {item.category}
                    </h4>
                    <p className="mt-1 font-display text-sm font-extrabold text-[#FDE68A]">
                      {item.range}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      {item.detail}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Parent-Friendly Asrama Note */}
            <div className="relative mt-5 flex items-start gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <p className="text-xs leading-relaxed text-emerald-100 sm:text-sm">
                {BIAYA_HIDUP_LAMPUNG.asramaTip}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
