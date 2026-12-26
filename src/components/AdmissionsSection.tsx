"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  Banknote,
  Bike,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Eye,
  FileText,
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
  COLOR_BLIND_SUMMARY,
  JALUR_MASUK_LIST,
  OFFICIAL_BERKAS_STAGES,
  UKT_ITERA_DATA,
  type JalurMasukItem,
  type LivingCostItem,
  type UktGroupItem,
} from "@/data/admissions";
import { SITE_CONFIG } from "@/data/config";

type AdmissionsTabId = JalurMasukItem["id"] | "ukt";

function getUktTierBadge(tier: UktGroupItem["tier"]): string {
  switch (tier) {
    case "Rendah":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300";
    case "Menengah":
      return "bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300";
    default:
      return "bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-300";
  }
}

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
  const [activeTabId, setActiveTabId] = useState<AdmissionsTabId>("snbp");
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});

  const activeJalur =
    activeTabId === "ukt"
      ? null
      : (JALUR_MASUK_LIST.find((item) => item.id === activeTabId) ??
        JALUR_MASUK_LIST[0]);

  const totalDocs = OFFICIAL_BERKAS_STAGES.reduce(
    (sum, stage) => sum + stage.items.length,
    0
  );
  const completedDocs = Object.values(checkedDocs).filter(Boolean).length;

  const toggleDoc = (key: string) => {
    setCheckedDocs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section className="py-6 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Page Heading */}
        <div className="mb-6 max-w-3xl sm:mb-8">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white sm:text-4xl">
            Jalur Masuk, Sebaran UKT &amp; Berkas PMB ITERA
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            Panduan terstruktur mulai dari persiapan 4 jalur seleksi masuk ITERA,
            sebaran 12 golongan UKT, berkas daftar ulang resmi (DIM &amp;
            VERBEK), ketentuan buta warna, peluang beasiswa, hingga estimasi
            biaya hidup di Lampung.
          </p>
        </div>

        {/* PART 1: 4 JALUR MASUK + SEBARAN UKT TABS */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-lg shadow-slate-200/40 dark:border-slate-800 dark:bg-[#0F172A] dark:shadow-black/30 sm:p-7">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="font-display text-lg font-extrabold text-[#0F172A] dark:text-white sm:text-xl">
              Jalur Seleksi &amp; Sebaran UKT S1 ITERA
            </h2>

            <div
              role="tablist"
              aria-label="Jalur masuk dan sebaran UKT ITERA"
              className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1.5 dark:bg-[#090F1E] sm:grid-cols-5"
            >
              {JALUR_MASUK_LIST.map((jalur) => {
                const isActive = jalur.id === activeTabId;
                return (
                  <button
                    key={jalur.id}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setActiveTabId(jalur.id)}
                    className={`min-h-[40px] rounded-xl px-3 py-2 text-xs font-bold transition sm:text-sm ${
                      isActive
                        ? "bg-[#0F172A] text-[#F59E0B] shadow-xs dark:bg-[#F59E0B] dark:text-[#0F172A]"
                        : "text-slate-600 hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white"
                    }`}
                  >
                    {jalur.name}
                  </button>
                );
              })}
              <button
                role="tab"
                type="button"
                aria-selected={activeTabId === "ukt"}
                onClick={() => setActiveTabId("ukt")}
                className={`col-span-2 min-h-[40px] rounded-xl px-3 py-2 text-xs font-bold transition sm:col-span-1 sm:text-sm ${
                  activeTabId === "ukt"
                    ? "bg-[#0F172A] text-[#F59E0B] shadow-xs dark:bg-[#F59E0B] dark:text-[#0F172A]"
                    : "text-slate-600 hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                Sebaran UKT
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {activeJalur ? (
              <motion.div
                key={activeJalur.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="mt-6"
              >
                <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-[#131C31] sm:p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#0F172A] px-3 py-1 text-xs font-bold text-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0F172A]">
                      {activeJalur.badge}
                    </span>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                      {activeJalur.quotaHint}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
                      <CalendarClock className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                      {activeJalur.timelineHint}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-extrabold text-[#0F172A] dark:text-white">
                    {activeJalur.name} — {activeJalur.fullName}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {activeJalur.summary}
                  </p>
                </div>

                {/* 3-Column Details */}
                <div className="mt-4 grid gap-4 lg:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-[#131C31] sm:p-5">
                    <h4 className="mb-3 flex items-center gap-2 font-display text-xs font-extrabold uppercase tracking-wider text-[#0F172A] dark:text-white">
                      <BadgeCheck className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                      Syarat &amp; Ketentuan Umum
                    </h4>
                    <ul className="space-y-2.5">
                      {activeJalur.syaratUtama.map((syarat) => (
                        <li
                          key={syarat}
                          className="flex items-start gap-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                          <span>{syarat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/35 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/25 sm:p-5">
                    <h4 className="mb-3 flex items-center gap-2 font-display text-xs font-extrabold uppercase tracking-wider text-[#0F172A] dark:text-emerald-200">
                      <FileText className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                      Berkas Tahap Pendaftaran
                    </h4>
                    <ul className="space-y-2.5">
                      {activeJalur.berkasPendaftaran.map((doc) => (
                        <li
                          key={doc}
                          className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200 sm:text-sm"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4 dark:border-amber-900/60 dark:bg-amber-950/25 sm:p-5">
                    <h4 className="mb-3 flex items-center gap-2 font-display text-xs font-extrabold uppercase tracking-wider text-[#0F172A] dark:text-amber-200">
                      <Lightbulb className="h-4 w-4 text-amber-600 dark:text-[#F59E0B]" />
                      Strategi Persiapan
                    </h4>
                    <ul className="space-y-2.5">
                      {activeJalur.tipsLolos.map((tip) => (
                        <li
                          key={tip}
                          className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200 sm:text-sm"
                        >
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#F59E0B]" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            ) : (
              /* TAB KE-5: SEBARAN 12 GOLONGAN UKT ITERA */
              <motion.div
                key="ukt"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="mt-6 space-y-5"
              >
                <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-[#131C31] sm:p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-3 py-1 text-xs font-bold text-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0F172A]">
                      <Banknote className="h-3.5 w-3.5" />
                      {UKT_ITERA_DATA.badge}
                    </span>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                      {UKT_ITERA_DATA.rangeLabel}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                      {UKT_ITERA_DATA.kipLabel}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-extrabold text-[#0F172A] dark:text-white">
                    {UKT_ITERA_DATA.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {UKT_ITERA_DATA.summary}
                  </p>
                </div>

                {/* Grid 12 Golongan dari Paling Kecil ke Paling Besar */}
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {UKT_ITERA_DATA.groups.map((item) => {
                    const widthPct = Math.max(
                      8,
                      Math.round((item.nominal / UKT_ITERA_DATA.maxNominal) * 100)
                    );
                    return (
                      <div
                        key={item.golongan}
                        className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-[#131C31]"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              {item.label}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${getUktTierBadge(
                                item.tier
                              )}`}
                            >
                              {item.tier}
                            </span>
                          </div>
                          <p className="mt-1.5 font-display text-lg font-extrabold text-[#0F172A] dark:text-white">
                            Rp {item.nominal.toLocaleString("id-ID")}
                            <span className="ml-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                              / sem
                            </span>
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            {item.note}
                          </p>
                        </div>

                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#0F172A] via-[#D4AF37] to-[#F59E0B] dark:from-[#D4AF37] dark:to-[#F59E0B]"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 3 Catatan Penting + Link Resmi */}
                <div className="grid gap-3.5 md:grid-cols-3">
                  {UKT_ITERA_DATA.highlights.map((hl) => (
                    <div
                      key={hl.title}
                      className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-[#131C31]"
                    >
                      <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#0F172A] dark:text-[#F59E0B]">
                        {hl.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {hl.detail}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4 dark:border-amber-900/60 dark:bg-amber-950/25 sm:flex-row sm:items-center">
                  <p className="text-xs leading-relaxed text-amber-950 dark:text-amber-200">
                    Nominal per golongan dapat memiliki sedikit penyesuaian antar
                    program studi mengikuti Keputusan Rektor ITERA tahun akademik
                    berjalan.
                  </p>
                  <a
                    href={SITE_CONFIG.officialLinks.pmb}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-[#F59E0B] transition hover:bg-slate-800 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-amber-400"
                  >
                    Cek Tabel Resmi di PMB ITERA
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* PART 2: CHECKLIST BERKAS RESMI DAFTAR ULANG PMB ITERA */}
        <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0F172A] sm:p-7">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-800 md:flex-row md:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-[#0F172A] dark:bg-slate-800 dark:text-slate-200">
                <ClipboardCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
                Referensi Resmi pmb.itera.ac.id &amp; dim.itera.ac.id
              </span>
              <h2 className="mt-2.5 font-display text-xl font-extrabold text-[#0F172A] dark:text-white sm:text-2xl">
                Checklist Berkas Daftar Ulang Semua Jalur (DIM &amp; VERBEK)
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                Setelah dinyatakan lulus SNBP, SNBT, SMMPTN-Barat, maupun USMPK,
                calon mahasiswa wajib melengkapi pengisian DIM online dan
                verifikasi berkas fisik di kampus. Centang dokumen yang sudah
                kamu siapkan:
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <div className="rounded-xl bg-[#0F172A] px-4 py-2.5 text-center text-white dark:border dark:border-slate-700 dark:bg-[#131C31]">
                <p className="font-display text-base font-extrabold text-[#F59E0B]">
                  {completedDocs} / {totalDocs}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                  Berkas Siap
                </p>
              </div>
              <a
                href={SITE_CONFIG.officialLinks.pmb}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-[#0F172A] transition hover:border-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-[#F59E0B]"
              >
                Unduh Form di PMB ITERA
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="mt-6 space-y-6">
            {OFFICIAL_BERKAS_STAGES.map((stage) => (
              <div key={stage.id}>
                <h3 className="font-display text-base font-extrabold text-[#0F172A] dark:text-white">
                  {stage.stageTitle}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                  {stage.subtitle}
                </p>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {stage.items.map((doc) => {
                    const key = `${stage.id}:${doc.name}`;
                    const isChecked = Boolean(checkedDocs[key]);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleDoc(key)}
                        aria-pressed={isChecked}
                        className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                          isChecked
                            ? "border-emerald-300 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/35"
                            : "border-slate-200 bg-[#F8FAFC] hover:border-[#D4AF37] hover:bg-white dark:border-slate-800 dark:bg-[#131C31] dark:hover:border-[#D4AF37]/70"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                            isChecked
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : "border-slate-300 bg-white text-transparent dark:border-slate-600 dark:bg-slate-800"
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <p
                              className={`text-sm font-bold ${
                                isChecked
                                  ? "text-emerald-950 line-through dark:text-emerald-300"
                                  : "text-[#0F172A] dark:text-white"
                              }`}
                            >
                              {doc.name}
                            </p>
                            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
                              {doc.requiredNote}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            {doc.detail}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* PART 3: KETENTUAN STATUS BUTA WARNA PER PRODI */}
        <div className="mt-8">
          <div className="mb-4 flex items-center gap-2">
            <Eye className="h-5 w-5 text-[#D4AF37]" />
            <h2 className="font-display text-lg font-extrabold text-[#0F172A] dark:text-white sm:text-xl">
              Syarat Kesehatan: Status Buta Warna per Prodi ITERA
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {COLOR_BLIND_SUMMARY.map((item) => (
              <div
                key={item.policy}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-[#0F172A]"
              >
                <span
                  className={`inline-flex rounded-full border px-3 py-1 text-xs font-extrabold ${item.badgeClass}`}
                >
                  {item.policy}
                </span>
                <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                  {item.description}
                </p>
                <p className="mt-3 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:text-slate-300">
                  <strong className="text-[#0F172A] dark:text-white">
                    Daftar Prodi:
                  </strong>{" "}
                  {item.examples}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* PART 4: INFO BEASISWA */}
        <div className="mt-8">
          <div className="mb-4 flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-[#D4AF37]" />
            <h2 className="font-display text-lg font-extrabold text-[#0F172A] dark:text-white sm:text-xl">
              Info Beasiswa Kuliah di ITERA
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {BEASISWA_LIST.map((bea) => (
              <div
                key={bea.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-[#D4AF37] dark:border-slate-800 dark:bg-[#0F172A] dark:hover:border-[#D4AF37]/80"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800">
                      {bea.tag}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {bea.provider}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-base font-extrabold text-[#0F172A] dark:text-white">
                    {bea.name}
                  </h3>
                  <p className="mt-1 text-xs font-bold text-[#B45309] dark:text-[#F59E0B]">
                    {bea.benefit}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                    {bea.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* PART 5: HIGHLIGHT CARD ESTIMASI BIAYA HIDUP & KOSAN DI LAMPUNG */}
        <div className="mt-8 overflow-hidden rounded-3xl bg-[#0F172A] text-white shadow-xl dark:border dark:border-[#D4AF37]/30 dark:bg-[#0B1222]">
          <div className="relative p-6 sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#F59E0B]/15 blur-3xl"
            />

            <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3 py-1 text-xs font-bold text-[#FDE68A]">
                  <Wallet className="h-3.5 w-3.5 text-[#F59E0B]" />
                  Panduan Biaya untuk Siswa &amp; Orang Tua
                </span>
                <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {BIAYA_HIDUP_LAMPUNG.headline}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {BIAYA_HIDUP_LAMPUNG.subheadline}
                </p>
              </div>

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
                    <h3 className="mt-3 text-sm font-bold text-white">
                      {item.category}
                    </h3>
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
