"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowUpDown,
  BarChart3,
  CheckCircle2,
  ExternalLink,
  Flame,
  Info,
  Search,
  Target,
  TrendingUp,
  X,
} from "lucide-react";
import {
  FACULTIES,
  PRODI_LIST,
  PRODI_STATS,
  type FacultyCode,
  type ProdiItem,
  type TightnessLevel,
} from "@/data/prodi";
import { SITE_CONFIG } from "@/data/config";
import { ProdiDetailModal } from "./ProdiDetailModal";

type FacultyFilter = "ALL" | FacultyCode;
type TightnessFilter = "ALL" | TightnessLevel;
type SortOption = "score-desc" | "score-asc" | "quota-desc" | "name-asc";

function getTightnessBadge(level: TightnessLevel): string {
  switch (level) {
    case "Sangat Ketat":
      return "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800";
    case "Ketat":
      return "bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800";
    case "Moderat":
      return "bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800";
    default:
      return "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800";
  }
}

export function PassingGradeSection() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyFilter>("ALL");
  const [selectedTightness, setSelectedTightness] =
    useState<TightnessFilter>("ALL");
  const [sortBy, setSortBy] = useState<SortOption>("score-desc");
  const [tryoutScoreInput, setTryoutScoreInput] = useState<string>("");
  const [selectedProdi, setSelectedProdi] = useState<ProdiItem | null>(null);

  const parsedScore = useMemo(() => {
    const n = Number(tryoutScoreInput);
    if (!tryoutScoreInput.trim() || Number.isNaN(n) || n < 100 || n > 1000) {
      return null;
    }
    return n;
  }, [tryoutScoreInput]);

  const top5Competitive = useMemo(
    () =>
      PRODI_LIST.filter((p) => p.tingkatKeketatan === "Sangat Ketat").sort(
        (a, b) => b.estimasiSkorMax - a.estimasiSkorMax
      ),
    []
  );

  const scoreSummary = useMemo(() => {
    if (parsedScore === null) return null;
    let aman = 0;
    let kompetitif = 0;
    let butuhBoost = 0;
    for (const p of PRODI_LIST) {
      if (parsedScore >= p.estimasiSkorMax) aman += 1;
      else if (parsedScore >= p.estimasiSkorMin) kompetitif += 1;
      else butuhBoost += 1;
    }
    return { aman, kompetitif, butuhBoost };
  }, [parsedScore]);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODI_LIST.filter((prodi) => {
      if (selectedFaculty !== "ALL" && prodi.faculty !== selectedFaculty) {
        return false;
      }
      if (
        selectedTightness !== "ALL" &&
        prodi.tingkatKeketatan !== selectedTightness
      ) {
        return false;
      }
      if (!q) return true;
      return (
        prodi.name.toLowerCase().includes(q) ||
        prodi.faculty.toLowerCase().includes(q) ||
        prodi.akreditasi.toLowerCase().includes(q) ||
        prodi.tingkatKeketatan.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "score-desc") {
        return b.estimasiSkorMax - a.estimasiSkorMax;
      }
      if (sortBy === "score-asc") {
        return a.estimasiSkorMin - b.estimasiSkorMin;
      }
      if (sortBy === "quota-desc") {
        return b.dayaTampungSnbt - a.dayaTampungSnbt;
      }
      return a.name.localeCompare(b.name, "id");
    });
  }, [searchQuery, selectedFaculty, selectedTightness, sortBy]);

  return (
    <>
      <section className="py-6 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* Page Header */}
          <div className="mb-5 max-w-3xl sm:mb-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
              <BarChart3 className="h-3.5 w-3.5 text-amber-700 dark:text-[#F59E0B]" />
              Daya Tampung SNBT &amp; Estimasi Target Skor UTBK
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white sm:text-4xl">
              Peta Keketatan &amp; Passing Grade 41 Prodi ITERA
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
              Gunakan perbandingan{" "}
              <strong className="text-[#0F172A] dark:text-white">
                daya tampung resmi SNBT
              </strong>{" "}
              (~60% porsi penerimaan ITERA, total sekitar ±
              {PRODI_STATS.totalSnbtQuota.toLocaleString("id-ID")} kursi) dan{" "}
              <strong className="text-[#0F172A] dark:text-white">
                estimasi target skor belajar UTBK
              </strong>{" "}
              ini untuk menyusun strategi pilihan prodi 1 dan pilihan prodi 2.
            </p>
          </div>

          {/* TRANSPARENT CREDIBILITY DISCLAIMER */}
          <div className="mb-7 rounded-3xl border border-amber-300/80 bg-amber-50/70 p-5 dark:border-amber-800/70 dark:bg-amber-950/30">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-[#F59E0B]" />
                <div className="space-y-1 text-xs leading-relaxed text-amber-950 dark:text-amber-100 sm:text-sm">
                  <p className="font-bold">
                    Catatan Transparansi Data (Wajib Dibaca Calon Peserta SNBT):
                  </p>
                  <p>
                    Panitia resmi{" "}
                    <strong>
                      SNPMB maupun ITERA tidak pernah merilis angka passing grade resmi
                    </strong>{" "}
                    karena seleksi SNBT memakai sistem pemeringkatan IRT tiap tahun.
                    Kolom <strong>Daya Tampung &amp; Tren Peminat</strong> merujuk publikasi
                    resmi PMB ITERA dan SIDATA SNPMB, sedangkan kolom{" "}
                    <strong>Estimasi Target Skor UTBK</strong> adalah acuan belajar
                    (non-resmi) berbasis agregasi data historis persaingan prodi.
                  </p>
                </div>
              </div>
              <a
                href={SITE_CONFIG.officialLinks.sidataSnpmb}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-[#F59E0B] transition hover:bg-slate-800 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-amber-400"
              >
                Cek SIDATA SNPMB Resmi
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* INTERACTIVE TRYOUT SCORE SIMULATOR */}
          <div className="mb-8 rounded-3xl bg-[#0F172A] p-5 text-white shadow-xl dark:border dark:border-[#D4AF37]/30 dark:bg-[#0B1222] sm:p-7">
            <div className="grid items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-3 py-1 text-xs font-bold text-[#FDE68A]">
                  <Target className="h-3.5 w-3.5 text-[#F59E0B]" />
                  Simulator Cek Skor Tryout UTBK
                </span>
                <h2 className="mt-3 font-display text-xl font-extrabold sm:text-2xl">
                  Sudah Pernah Tryout? Cek Posisi Skormu Sekarang
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                  Masukkan rata-rata skor tryout UTBK-mu (rentang 300–800) untuk
                  melihat prodi mana yang masuk zona target aman, kompetitif, atau
                  perlu ditingkatkan lagi.
                </p>
              </div>

              <div className="lg:col-span-6">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <input
                      type="number"
                      min={300}
                      max={900}
                      step={5}
                      value={tryoutScoreInput}
                      onChange={(e) => setTryoutScoreInput(e.target.value)}
                      placeholder="Contoh: 560"
                      aria-label="Masukkan skor tryout UTBK"
                      className="w-full rounded-2xl border border-white/20 bg-white/10 px-4 py-3.5 font-display text-base font-bold text-white placeholder:text-slate-400 focus:border-[#F59E0B] focus:bg-white/15 focus:outline-none"
                    />
                    {tryoutScoreInput && (
                      <button
                        type="button"
                        onClick={() => setTryoutScoreInput("")}
                        aria-label="Hapus skor tryout"
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-1 text-slate-200 hover:bg-white/25"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {[500, 560, 630].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setTryoutScoreInput(String(preset))}
                        className="min-h-[46px] rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-bold text-[#FDE68A] transition hover:border-[#F59E0B] hover:bg-white/15"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                {scoreSummary ? (
                  <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                    <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 p-3">
                      <p className="font-display text-lg font-extrabold text-emerald-300">
                        {scoreSummary.aman}
                      </p>
                      <p className="text-[11px] font-semibold text-emerald-100">
                        Di Atas Target
                      </p>
                    </div>
                    <div className="rounded-2xl border border-amber-400/30 bg-amber-500/15 p-3">
                      <p className="font-display text-lg font-extrabold text-[#F59E0B]">
                        {scoreSummary.kompetitif}
                      </p>
                      <p className="text-[11px] font-semibold text-amber-100">
                        Zona Kompetitif
                      </p>
                    </div>
                    <div className="rounded-2xl border border-rose-400/30 bg-rose-500/15 p-3">
                      <p className="font-display text-lg font-extrabold text-rose-300">
                        {scoreSummary.butuhBoost}
                      </p>
                      <p className="text-[11px] font-semibold text-rose-100">
                        Perlu Boost Skor
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-400">
                    Tips: Coba klik tombol cepat 500, 560, atau 630 untuk simulasi
                    instan.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* TOP 5 PRODI TERKETAT ITERA */}
          <div className="mb-7">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                <h2 className="font-display text-base font-extrabold text-[#0F172A] dark:text-white sm:text-lg">
                  5 Prodi dengan Persaingan Terketat di ITERA
                </h2>
              </div>
              <span className="text-[11px] font-medium text-slate-400 sm:hidden">
                Geser
              </span>
            </div>
            <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-5">
              {top5Competitive.map((prodi, idx) => (
                <button
                  key={prodi.id}
                  type="button"
                  onClick={() => setSelectedProdi(prodi)}
                  className="w-[70vw] max-w-[240px] shrink-0 snap-start rounded-2xl border border-rose-200/80 bg-white p-4 text-left shadow-2xs transition hover:border-rose-400 hover:shadow-md dark:border-rose-900/60 dark:bg-[#0F172A] dark:hover:border-rose-500/70 sm:w-auto sm:max-w-none"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-rose-700 dark:text-rose-400">
                      Top #{idx + 1} Ketat
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {prodi.faculty}
                    </span>
                  </div>
                  <p className="mt-1.5 font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                    {prodi.name}
                  </p>
                  <p className="mt-2 font-display text-sm font-extrabold text-[#B45309] dark:text-[#F59E0B]">
                    Target {prodi.estimasiSkorMin}–{prodi.estimasiSkorMax}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Kuota SNBT ±{prodi.dayaTampungSnbt} kursi
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* FILTER & SORT CONTROLS */}
          <div className="mb-5 space-y-3 rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A] sm:p-5">
            <div className="grid gap-3 md:grid-cols-12">
              <div className="relative md:col-span-5">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama prodi atau fakultas..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0F172A] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#090F1E] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#F59E0B]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 md:col-span-4">
                {(["ALL", "FTI", "FTIK", "FS"] as FacultyFilter[]).map(
                  (fac) => (
                    <button
                      key={fac}
                      type="button"
                      onClick={() => setSelectedFaculty(fac)}
                      className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                        selectedFaculty === fac
                          ? "bg-[#0F172A] text-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0F172A]"
                          : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-300 dark:hover:bg-slate-800"
                      }`}
                    >
                      {fac === "ALL" ? "Semua" : fac}
                    </button>
                  )
                )}
              </div>

              <div className="flex items-center gap-2 md:col-span-3">
                <ArrowUpDown className="h-4 w-4 shrink-0 text-slate-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Urutkan daftar passing grade"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-[#0F172A] focus:border-[#0F172A] focus:outline-none dark:border-slate-700 dark:bg-[#090F1E] dark:text-white dark:focus:border-[#F59E0B]"
                >
                  <option value="score-desc">Target Skor Tertinggi</option>
                  <option value="score-asc">Peluang Paling Terbuka</option>
                  <option value="quota-desc">Daya Tampung Terbesar</option>
                  <option value="name-asc">Abjad A–Z</option>
                </select>
              </div>
            </div>

            {/* Tightness Filter Strip */}
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-t border-slate-100 pt-3 dark:border-slate-800">
              <span className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
                Level Keketatan:
              </span>
              {(
                [
                  "ALL",
                  "Sangat Ketat",
                  "Ketat",
                  "Moderat",
                  "Peluang Tinggi",
                ] as TightnessFilter[]
              ).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSelectedTightness(level)}
                  className={`shrink-0 rounded-full border px-3 py-1 text-xs font-bold transition ${
                    selectedTightness === level
                      ? "border-[#0F172A] bg-[#0F172A] text-white dark:border-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0F172A]"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {level === "ALL" ? "Semua Level" : level}
                </button>
              ))}
            </div>
          </div>

          {/* DATA TABLE (DESKTOP) & CARDS (MOBILE) */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0F172A]">
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-[#131C31] dark:text-slate-300">
                    <th className="px-5 py-3.5">Program Studi</th>
                    <th className="px-4 py-3.5">Akreditasi</th>
                    <th className="px-4 py-3.5">Daya Tampung SNBT</th>
                    <th className="px-4 py-3.5">Keketatan</th>
                    <th className="px-4 py-3.5">
                      Estimasi Target Skor (Non-Resmi)
                    </th>
                    {parsedScore !== null && (
                      <th className="px-4 py-3.5">Status Skormu</th>
                    )}
                    <th className="px-4 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredList.map((prodi) => {
                    const faculty = FACULTIES[prodi.faculty];
                    const simStatus =
                      parsedScore === null
                        ? null
                        : parsedScore >= prodi.estimasiSkorMax
                          ? "aman"
                          : parsedScore >= prodi.estimasiSkorMin
                            ? "kompetitif"
                            : "boost";

                    return (
                      <tr
                        key={prodi.id}
                        className="transition hover:bg-slate-50/80 dark:hover:bg-[#131C31]/70"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${faculty.badgeColor}`}
                            >
                              {prodi.faculty}
                            </span>
                            <span className="font-display font-bold text-[#0F172A] dark:text-white">
                              {prodi.name}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {prodi.peminatNote}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                          {prodi.akreditasi}
                        </td>
                        <td className="px-4 py-3.5 font-display text-sm font-bold text-[#0F172A] dark:text-slate-100">
                          ±{prodi.dayaTampungSnbt} kursi
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${getTightnessBadge(
                              prodi.tingkatKeketatan
                            )}`}
                          >
                            {prodi.tingkatKeketatan}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="font-display text-sm font-extrabold text-[#0F172A] dark:text-[#F59E0B]">
                            {prodi.estimasiSkorMin} – {prodi.estimasiSkorMax}
                          </span>
                        </td>
                        {parsedScore !== null && (
                          <td className="px-4 py-3.5">
                            {simStatus === "aman" && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Di Atas Target
                              </span>
                            )}
                            {simStatus === "kompetitif" && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900 dark:bg-amber-950/70 dark:text-amber-300">
                                <TrendingUp className="h-3.5 w-3.5" />
                                Kompetitif
                              </span>
                            )}
                            {simStatus === "boost" && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-800 dark:bg-rose-950/70 dark:text-rose-300">
                                <AlertCircle className="h-3.5 w-3.5" />
                                Perlu +{prodi.estimasiSkorMin - parsedScore}
                              </span>
                            )}
                          </td>
                        )}
                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedProdi(prodi)}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#0F172A] transition hover:border-[#0F172A] hover:bg-[#0F172A] hover:text-[#F59E0B] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-[#F59E0B] dark:hover:bg-[#F59E0B] dark:hover:text-[#0F172A]"
                          >
                            Detail
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800 md:hidden">
              {filteredList.map((prodi) => {
                const faculty = FACULTIES[prodi.faculty];
                const simStatus =
                  parsedScore === null
                    ? null
                    : parsedScore >= prodi.estimasiSkorMax
                      ? "aman"
                      : parsedScore >= prodi.estimasiSkorMin
                        ? "kompetitif"
                        : "boost";

                return (
                  <button
                    key={prodi.id}
                    type="button"
                    onClick={() => setSelectedProdi(prodi)}
                    className="block w-full p-4 text-left transition active:bg-slate-50 dark:active:bg-[#131C31]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${faculty.badgeColor}`}
                          >
                            {prodi.faculty}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${getTightnessBadge(
                              prodi.tingkatKeketatan
                            )}`}
                          >
                            {prodi.tingkatKeketatan}
                          </span>
                        </div>
                        <h3 className="mt-1.5 font-display text-base font-extrabold text-[#0F172A] dark:text-white">
                          {prodi.name}
                        </h3>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-semibold uppercase text-slate-400">
                          Target Skor
                        </p>
                        <p className="font-display text-sm font-extrabold text-[#B45309] dark:text-[#F59E0B]">
                          {prodi.estimasiSkorMin}–{prodi.estimasiSkorMax}
                        </p>
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        Kuota SNBT ±{prodi.dayaTampungSnbt} • Akreditasi{" "}
                        {prodi.akreditasi}
                      </span>
                      {simStatus === "aman" && (
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                          Di Atas Target
                        </span>
                      )}
                      {simStatus === "kompetitif" && (
                        <span className="font-bold text-amber-700 dark:text-[#F59E0B]">
                          Zona Kompetitif
                        </span>
                      )}
                      {simStatus === "boost" && parsedScore !== null && (
                        <span className="font-bold text-rose-700 dark:text-rose-400">
                          Perlu +{prodi.estimasiSkorMin - parsedScore}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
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
