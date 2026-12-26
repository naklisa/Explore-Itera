"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Award, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import {
  FACULTIES,
  PRODI_LIST,
  type FacultyCode,
  type ProdiItem,
} from "@/data/prodi";
import { ProdiIcon } from "./ProdiIcon";

type FacultyFilter = "ALL" | FacultyCode;

const QUICK_SEARCH_CHIPS = [
  { label: "Coding & AI", query: "coding" },
  { label: "Desain & Gambar", query: "desain" },
  { label: "Ramah Anak IPS", query: "ips" },
  { label: "Kesehatan & Obat", query: "obat" },
  { label: "Astronomi", query: "astronomi" },
  { label: "Bisnis & Keuangan", query: "bisnis" },
];

interface ProdiCatalogSectionProps {
  onSelectProdi: (prodi: ProdiItem) => void;
}

export function ProdiCatalogSection({
  onSelectProdi,
}: ProdiCatalogSectionProps) {
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const facultyTabs: { id: FacultyFilter; label: string; count: number }[] =
    useMemo(
      () => [
        { id: "ALL", label: "Semua", count: PRODI_LIST.length },
        {
          id: "FTI",
          label: "FTI",
          count: PRODI_LIST.filter((p) => p.faculty === "FTI").length,
        },
        {
          id: "FTIK",
          label: "FTIK",
          count: PRODI_LIST.filter((p) => p.faculty === "FTIK").length,
        },
        {
          id: "FS",
          label: "FS",
          count: PRODI_LIST.filter((p) => p.faculty === "FS").length,
        },
      ],
      []
    );

  const filteredProdi = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODI_LIST.filter((prodi) => {
      const matchesFaculty =
        selectedFaculty === "ALL" || prodi.faculty === selectedFaculty;
      if (!matchesFaculty) return false;
      if (!q) return true;

      const facultyName = FACULTIES[prodi.faculty].name.toLowerCase();
      return (
        prodi.name.toLowerCase().includes(q) ||
        prodi.shortName.toLowerCase().includes(q) ||
        prodi.tagline.toLowerCase().includes(q) ||
        prodi.faculty.toLowerCase().includes(q) ||
        facultyName.includes(q) ||
        prodi.keywords.some((kw) => kw.toLowerCase().includes(q)) ||
        prodi.prospekKerja.some((job) => job.toLowerCase().includes(q))
      );
    });
  }, [selectedFaculty, searchQuery]);

  return (
    <section
      id="prodi"
      className="scroll-mt-28 border-y border-slate-200/80 bg-white py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-[#0F172A]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#D4AF37]" />
              Katalog Prodi Populer ITERA
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
              Eksplor 15 Prodi Unggulan Lintas 3 Fakultas
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Ketik nama prodi atau minatmu (misalnya{" "}
              <span className="font-semibold text-[#0F172A]">
                &ldquo;coding&rdquo;, &ldquo;gambar&rdquo;, &ldquo;skincare&rdquo;,
                atau &ldquo;ips&rdquo;
              </span>
              ), lalu tap kartunya untuk lihat mata kuliah, akreditasi, & prospek kerja!
            </p>
          </div>
          <p className="text-xs font-semibold text-slate-500">
            Menampilkan{" "}
            <span className="font-bold text-[#0F172A]">
              {filteredProdi.length}
            </span>{" "}
            dari {PRODI_LIST.length} prodi pilihan
          </p>
        </div>

        {/* Search Input + Quick Minat Chips */}
        <div className="mb-5 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari prodi atau minat (cth: Informatika, desain, obat, bisnis, astronomi)..."
              aria-label="Cari program studi ITERA berdasarkan nama atau minat"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-11 text-sm text-[#0F172A] placeholder:text-slate-400 transition focus:border-[#0F172A] focus:bg-white focus:outline-none focus:ring-4 focus:ring-amber-400/20 sm:text-base"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Hapus pencarian"
                className="absolute right-3.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-slate-200/80 text-slate-600 hover:bg-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Quick Filter Interest Chips */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            <span className="shrink-0 text-xs font-semibold text-slate-500">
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
                      ? "border-[#0F172A] bg-[#0F172A] text-[#F59E0B]"
                      : "border-slate-200 bg-white text-slate-600 hover:border-amber-400 hover:bg-amber-50"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Faculty Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter fakultas ITERA"
          className="mb-4 flex flex-wrap gap-2"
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
                className={`relative min-h-[42px] rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  isActive
                    ? "bg-[#0F172A] text-white shadow-sm"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[11px] ${
                    isActive
                      ? "bg-[#F59E0B] text-[#0F172A]"
                      : "bg-slate-200/80 text-slate-600"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Faculty Context Banner */}
        {selectedFaculty !== "ALL" ? (
          <div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 sm:text-sm">
            <strong className="text-[#0F172A]">
              {FACULTIES[selectedFaculty].code} — {FACULTIES[selectedFaculty].name}:
            </strong>{" "}
            {FACULTIES[selectedFaculty].shortDesc}
          </div>
        ) : (
          <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-2xl border border-slate-100 bg-slate-50/80 px-4 py-2.5 text-xs text-slate-600">
            <span>
              <strong className="text-sky-800">FTI</strong> = Teknologi Industri
            </span>
            <span className="hidden text-slate-300 sm:inline">•</span>
            <span>
              <strong className="text-amber-800">FTIK</strong> = Teknologi Infrastruktur &amp; Kewilayahan
            </span>
            <span className="hidden text-slate-300 sm:inline">•</span>
            <span>
              <strong className="text-emerald-800">FS</strong> = Fakultas Sains
            </span>
          </div>
        )}

        {/* Prodi Cards Grid */}
        {filteredProdi.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProdi.map((prodi) => {
              const faculty = FACULTIES[prodi.faculty];
              return (
                <motion.button
                  key={prodi.id}
                  layout="position"
                  type="button"
                  onClick={() => onSelectProdi(prodi)}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 text-left transition hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-white hover:shadow-lg hover:shadow-slate-200/60 active:scale-[0.99]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F172A] text-[#F59E0B] shadow-xs transition group-hover:scale-105">
                        <ProdiIcon name={prodi.iconName} className="h-5 w-5" />
                      </div>
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${faculty.badgeColor}`}
                        >
                          {prodi.faculty}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                          <Award className="h-3 w-3 text-[#D4AF37]" />
                          {prodi.akreditasi}
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-4 font-display text-lg font-extrabold text-[#0F172A] group-hover:text-slate-900">
                      {prodi.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {prodi.tagline}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-200/70 pt-3.5 text-xs font-bold text-[#0F172A]">
                    <span>Belajar apa &amp; prospek kerja</span>
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#0F172A] ring-1 ring-slate-200 transition group-hover:bg-[#F59E0B] group-hover:ring-[#F59E0B]">
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
            <p className="font-display text-base font-bold text-[#0F172A]">
              Wah, belum ketemu prodi untuk kata kunci &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Coba hapus filter fakultas atau cari kata lain seperti &ldquo;data&rdquo;,
              &ldquo;desain&rdquo;, &ldquo;energi&rdquo;, atau &ldquo;kesehatan&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedFaculty("ALL");
              }}
              className="mt-4 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              Reset Filter &amp; Pencarian
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
