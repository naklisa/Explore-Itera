"use client";

import { useMemo, useState } from "react";
import {
  Award,
  ChevronRight,
  Eye,
  FileCheck2,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  FACULTIES,
  PRODI_LIST,
  PRODI_STATS,
  type AccreditationGrade,
  type FacultyCode,
  type ProdiItem,
} from "@/data/prodi";
import { ProdiIcon } from "./ProdiIcon";
import { ProdiDetailModal } from "./ProdiDetailModal";

type FacultyFilter = "ALL" | FacultyCode;
type AccreditationFilter = "ALL" | AccreditationGrade;

const ACCREDITATION_ORDER: AccreditationGrade[] = [
  "Unggul",
  "Baik Sekali",
  "Baik",
  "Terakreditasi",
];

const QUICK_SEARCH_CHIPS = [
  { label: "Informatika / AI", query: "informatika" },
  { label: "Mapel Ekonomi", query: "ekonomi" },
  { label: "Mapel Geografi", query: "geografi" },
  { label: "Mapel Kimia", query: "kimia" },
  { label: "Mapel Biologi", query: "biologi" },
  { label: "Seni Budaya", query: "seni budaya" },
  { label: "Energi & Tambang", query: "energi" },
  { label: "Skincare & Obat", query: "skincare" },
];

function getAccBadgeClasses(grade: AccreditationGrade): string {
  switch (grade) {
    case "Unggul":
      return "bg-emerald-100 text-emerald-900 ring-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800";
    case "Baik Sekali":
      return "bg-amber-100 text-amber-900 ring-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:ring-amber-800";
    case "Baik":
      return "bg-sky-50 text-sky-800 ring-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:ring-sky-800";
    default:
      return "bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700";
  }
}

export function ProdiCatalogSection() {
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyFilter>("ALL");
  const [selectedAccreditation, setSelectedAccreditation] =
    useState<AccreditationFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProdi, setSelectedProdi] = useState<ProdiItem | null>(null);

  const baseFilteredProdi = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODI_LIST.filter((prodi) => {
      if (selectedFaculty !== "ALL" && prodi.faculty !== selectedFaculty) {
        return false;
      }
      if (!q) return true;

      const facultyName = FACULTIES[prodi.faculty].name.toLowerCase();
      return (
        prodi.name.toLowerCase().includes(q) ||
        prodi.shortName.toLowerCase().includes(q) ||
        prodi.tagline.toLowerCase().includes(q) ||
        prodi.faculty.toLowerCase().includes(q) ||
        facultyName.includes(q) ||
        prodi.akreditasi.toLowerCase().includes(q) ||
        prodi.mapelPendukung.some((m) => m.toLowerCase().includes(q)) ||
        prodi.keywords.some((kw) => kw.toLowerCase().includes(q)) ||
        prodi.prospekKerja.some((job) => job.toLowerCase().includes(q))
      );
    });
  }, [selectedFaculty, searchQuery]);

  const filteredProdi = useMemo(() => {
    if (selectedAccreditation === "ALL") return baseFilteredProdi;
    return baseFilteredProdi.filter(
      (prodi) => prodi.akreditasi === selectedAccreditation
    );
  }, [baseFilteredProdi, selectedAccreditation]);

  const facultyTabs: { id: FacultyFilter; label: string; count: number }[] =
    useMemo(() => {
      const q = searchQuery.trim().toLowerCase();
      const matchingSearch = q
        ? PRODI_LIST.filter((prodi) => {
            const facultyName = FACULTIES[prodi.faculty].name.toLowerCase();
            return (
              prodi.name.toLowerCase().includes(q) ||
              prodi.shortName.toLowerCase().includes(q) ||
              prodi.tagline.toLowerCase().includes(q) ||
              prodi.faculty.toLowerCase().includes(q) ||
              facultyName.includes(q) ||
              prodi.akreditasi.toLowerCase().includes(q) ||
              prodi.mapelPendukung.some((m) => m.toLowerCase().includes(q)) ||
              prodi.keywords.some((kw) => kw.toLowerCase().includes(q)) ||
              prodi.prospekKerja.some((job) => job.toLowerCase().includes(q))
            );
          })
        : PRODI_LIST;

      return [
        { id: "ALL", label: "Semua Fakultas", count: matchingSearch.length },
        {
          id: "FTI",
          label: "FTI",
          count: matchingSearch.filter((p) => p.faculty === "FTI").length,
        },
        {
          id: "FTIK",
          label: "FTIK",
          count: matchingSearch.filter((p) => p.faculty === "FTIK").length,
        },
        {
          id: "FS",
          label: "FS",
          count: matchingSearch.filter((p) => p.faculty === "FS").length,
        },
      ];
    }, [searchQuery]);

  const accreditationTabs: {
    id: AccreditationFilter;
    label: string;
    count: number;
  }[] = useMemo(
    () => [
      {
        id: "ALL",
        label: "Semua Akreditasi",
        count: baseFilteredProdi.length,
      },
      ...ACCREDITATION_ORDER.map((grade) => ({
        id: grade as AccreditationFilter,
        label: grade,
        count: baseFilteredProdi.filter((p) => p.akreditasi === grade).length,
      })),
    ],
    [baseFilteredProdi]
  );

  const dynamicAccreditationSummary = useMemo(() => {
    if (filteredProdi.length === 0) return "0 prodi cocok";
    const parts = ACCREDITATION_ORDER.map((grade) => {
      const count = filteredProdi.filter((p) => p.akreditasi === grade).length;
      return count > 0 ? `${count} ${grade}` : null;
    }).filter((item): item is string => Boolean(item));
    return parts.join(" • ");
  }, [filteredProdi]);

  return (
    <>
      <section className="py-6 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* Header */}
          <div className="mb-5 flex flex-col justify-between gap-3 sm:mb-7 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                <SlidersHorizontal className="h-3.5 w-3.5 text-amber-700 dark:text-[#F59E0B]" />
                Katalog Lengkap • {PRODI_STATS.total} Prodi S1 ITERA
              </span>
              <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white sm:text-4xl">
                Seluruh 41 Program Studi S1 &amp; Akreditasi Terbaru
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
                Dilengkapi data akreditasi terbaru (sumber{" "}
                <span className="font-semibold text-[#0F172A] dark:text-slate-200">
                  penjamu.itera.ac.id
                </span>
                ), mata pelajaran pendukung Kurikulum Merdeka, serta ketentuan
                syarat buta warna tiap prodi.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-2xs dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300">
              <p>
                Menampilkan{" "}
                <strong className="text-[#0F172A] dark:text-white">
                  {filteredProdi.length}
                </strong>{" "}
                dari {PRODI_LIST.length} prodi S1
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {dynamicAccreditationSummary}
              </p>
            </div>
          </div>

          {/* Search & Quick Chips */}
          <div className="mb-5 space-y-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#0F172A] sm:p-5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari prodi, minat, atau mapel pilihan (cth: Informatika, Ekonomi, Kimia, Kosmetik, Kereta)..."
                aria-label="Cari program studi S1 ITERA"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-11 text-sm text-[#0F172A] placeholder:text-slate-400 transition focus:border-[#0F172A] focus:bg-white focus:outline-none focus:ring-4 focus:ring-amber-400/20 dark:border-slate-700 dark:bg-[#090F1E] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#F59E0B] dark:focus:bg-[#0B1222] sm:text-base"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Hapus kata kunci pencarian"
                  className="absolute right-3.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-slate-200/80 text-slate-600 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
              <span className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
                Cari cepat:
              </span>
              {QUICK_SEARCH_CHIPS.map((chip) => {
                const isActive =
                  searchQuery.trim().toLowerCase() === chip.query;
                return (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() =>
                      setSearchQuery(isActive ? "" : chip.query)
                    }
                    className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                      isActive
                        ? "border-[#0F172A] bg-[#0F172A] text-[#F59E0B] dark:border-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0F172A]"
                        : "border-slate-200 bg-slate-50 text-slate-600 hover:border-amber-400 hover:bg-amber-50 dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-300 dark:hover:border-[#F59E0B]/70 dark:hover:text-white"
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {/* Faculty Filter Tabs */}
            <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-3 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
              <div
                role="tablist"
                aria-label="Filter fakultas ITERA"
                className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
              >
                {facultyTabs.map((tab) => {
                  const isActive = selectedFaculty === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => setSelectedFaculty(tab.id)}
                      className={`min-h-[38px] shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition sm:px-3.5 sm:py-2 sm:text-sm ${
                        isActive
                          ? "bg-[#0F172A] text-white shadow-xs dark:bg-[#F59E0B] dark:text-[#0F172A]"
                          : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-300 dark:hover:bg-slate-800"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[11px] ${
                          isActive
                            ? "bg-[#F59E0B] text-[#0F172A] dark:bg-[#0F172A] dark:text-[#F59E0B]"
                            : "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Accreditation Filter Pills */}
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                {accreditationTabs.map((acc) => {
                  const isActive = selectedAccreditation === acc.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => setSelectedAccreditation(acc.id)}
                      className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                        isActive
                          ? "border-[#D4AF37] bg-amber-50 text-[#0F172A] dark:border-[#F59E0B] dark:bg-amber-950/50 dark:text-[#FDE68A]"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-300 dark:hover:bg-slate-800"
                      }`}
                    >
                      {acc.label} ({acc.count})
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Faculty Explanation Banner */}
          {selectedFaculty !== "ALL" ? (
            <div className="mb-6 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300 sm:text-sm">
              <strong className="text-[#0F172A] dark:text-white">
                {FACULTIES[selectedFaculty].code} —{" "}
                {FACULTIES[selectedFaculty].name}:
              </strong>{" "}
              {FACULTIES[selectedFaculty].shortDesc}
            </div>
          ) : (
            <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-400">
              <span>
                <strong className="text-sky-800 dark:text-sky-300">FTI</strong> = Fakultas
                Teknologi Industri (21 Prodi)
              </span>
              <span className="hidden text-slate-300 dark:text-slate-700 sm:inline">|</span>
              <span>
                <strong className="text-amber-800 dark:text-amber-300">FTIK</strong> = Fakultas
                Teknologi Infrastruktur &amp; Kewilayahan (11 Prodi)
              </span>
              <span className="hidden text-slate-300 dark:text-slate-700 sm:inline">|</span>
              <span>
                <strong className="text-emerald-800 dark:text-emerald-300">FS</strong> = Fakultas
                Sains (9 Prodi)
              </span>
            </div>
          )}

          {/* Grid Cards */}
          {filteredProdi.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProdi.map((prodi) => {
                const faculty = FACULTIES[prodi.faculty];
                return (
                  <button
                    key={prodi.id}
                    type="button"
                    onClick={() => setSelectedProdi(prodi)}
                    className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4AF37] hover:shadow-lg hover:shadow-slate-200/60 active:scale-[0.99] dark:border-slate-800 dark:bg-[#0F172A] dark:hover:border-[#D4AF37]/80 dark:hover:bg-[#131C31] dark:hover:shadow-black/30"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F172A] text-[#F59E0B] transition-transform duration-200 group-hover:scale-105 dark:bg-slate-800">
                          <ProdiIcon
                            name={prodi.iconName}
                            className="h-5 w-5"
                          />
                        </div>
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${faculty.badgeColor}`}
                          >
                            {prodi.faculty}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ${getAccBadgeClasses(
                              prodi.akreditasi
                            )}`}
                          >
                            <Award className="h-3 w-3" />
                            {prodi.akreditasi}
                          </span>
                        </div>
                      </div>

                      <h2 className="mt-4 font-display text-lg font-extrabold text-[#0F172A] dark:text-white">
                        {prodi.name}
                      </h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                        {prodi.tagline}
                      </p>

                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {prodi.mapelPendukung.slice(0, 2).map((mapel) => (
                          <span
                            key={mapel}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          >
                            {mapel}
                          </span>
                        ))}
                        {prodi.wajibPortofolio && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300">
                            <FileCheck2 className="h-3 w-3" />
                            Portofolio
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400">
                        <Eye className="h-3.5 w-3.5" />
                        Buta Warna: {prodi.statusButaWarna}
                      </span>
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-[#0F172A] transition-colors group-hover:bg-[#F59E0B] dark:bg-slate-800 dark:text-slate-200 dark:group-hover:bg-[#F59E0B] dark:group-hover:text-[#0F172A]">
                        <ChevronRight className="h-4 w-4" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-[#0F172A]">
              <p className="font-display text-base font-bold text-[#0F172A] dark:text-white">
                Tidak ditemukan program studi yang sesuai filter.
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Coba reset filter akreditasi/fakultas atau gunakan kata kunci
                lain.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedFaculty("ALL");
                  setSelectedAccreditation("ALL");
                }}
                className="mt-4 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-amber-400"
              >
                Reset Semua Filter
              </button>
            </div>
          )}
        </div>
      </section>

      <ProdiDetailModal
        prodi={selectedProdi}
        onClose={() => setSelectedProdi(null)}
      />
    </>
  );
}
