"use client";

import { useMemo, useState } from "react";
import { ExternalLink, Search, X } from "lucide-react";
import {
  ORMAWA_CATEGORIES,
  ORMAWA_LIST,
  ORMAWA_OFFICIAL_URL,
  type OrmawaCategory,
} from "@/data/ormawa";

export default function OrmawaCatalogContent() {
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | OrmawaCategory
  >("all");
  const [query, setQuery] = useState("");

  const normalizedQuery = query.trim().toLowerCase();

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: 0 };
    ORMAWA_CATEGORIES.forEach((cat) => {
      counts[cat.id] = 0;
    });

    ORMAWA_LIST.forEach((item) => {
      const matchesQuery =
        !normalizedQuery ||
        item.name.toLowerCase().includes(normalizedQuery) ||
        (item.shortName?.toLowerCase().includes(normalizedQuery) ?? false) ||
        item.focus.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery);
      if (matchesQuery) {
        counts.all += 1;
        counts[item.category] = (counts[item.category] ?? 0) + 1;
      }
    });
    return counts;
  }, [normalizedQuery]);

  const filteredItems = useMemo(() => {
    return ORMAWA_LIST.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" || item.category === selectedCategory;
      const matchesQuery =
        !normalizedQuery ||
        item.name.toLowerCase().includes(normalizedQuery) ||
        (item.shortName?.toLowerCase().includes(normalizedQuery) ?? false) ||
        item.focus.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, normalizedQuery]);

  const categoryMetaMap = useMemo(() => {
    return Object.fromEntries(
      ORMAWA_CATEGORIES.map((c) => [c.id, c])
    ) as Record<OrmawaCategory, (typeof ORMAWA_CATEGORIES)[number]>;
  }, []);

  return (
    <div className="mt-5 border-t border-slate-200 pt-5 dark:border-slate-800">
      {/* Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari UKM, hobi, atau organisasi (misal: robotika, basket, musik, pers, mapala, paguyuban)..."
          aria-label="Cari UKM dan organisasi mahasiswa ITERA"
          className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] py-2.5 pl-10 pr-10 text-sm text-[#0F172A] placeholder:text-slate-400 transition focus:border-[#F59E0B] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#131C31] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#F59E0B] dark:focus:bg-[#0B1222]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Hapus pencarian UKM"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Category Filter Pills (Thumb-friendly horizontal scroll) */}
      <div className="no-scrollbar mt-3 flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategory("all")}
          className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition ${
            selectedCategory === "all"
              ? "border-[#0F172A] bg-[#0F172A] text-[#F59E0B] dark:border-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0F172A]"
              : "border-slate-200 bg-white text-slate-700 hover:border-[#D4AF37] dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-200"
          }`}
        >
          <span>Semua</span>
          <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px]">
            {categoryCounts.all}
          </span>
        </button>

        {ORMAWA_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                active
                  ? "border-[#0F172A] bg-[#0F172A] text-[#F59E0B] dark:border-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0F172A]"
                  : "border-slate-200 bg-white text-slate-700 hover:border-[#D4AF37] dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-200"
              }`}
            >
              <span>{cat.label}</span>
              <span className="rounded-full bg-slate-500/15 px-1.5 py-0.5 text-[10px]">
                {categoryCounts[cat.id] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Results Grid (Gaya KM ITERA versi ringkas: logo resmi kecil rapi + info ringkas tanpa tombol Detail) */}
      {filteredItems.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-[#F8FAFC] p-6 text-center dark:border-slate-700 dark:bg-[#131C31]">
          <p className="text-sm font-bold text-[#0F172A] dark:text-white">
            Tidak ada UKM atau organisasi yang cocok dengan &ldquo;{query}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("all");
            }}
            className="mt-2 text-xs font-extrabold text-[#B45309] hover:underline dark:text-[#F59E0B]"
          >
            Reset filter &amp; pencarian
          </button>
        </div>
      ) : (
        <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const catMeta = categoryMetaMap[item.category];
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 transition hover:border-[#D4AF37] hover:bg-white dark:border-slate-800 dark:bg-[#131C31] dark:hover:border-[#D4AF37]/70 dark:hover:bg-[#162038]"
              >
                <div>
                  {/* Logo Ringkas + Nama + Badge Kategori */}
                  <div className="flex items-start gap-3">
                    <div className="flex h-13 w-13 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-1.5 shadow-xs ring-1 ring-slate-200/90 dark:ring-white/15">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.logoSrc}
                        alt={`Logo ${item.name}`}
                        width={48}
                        height={48}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${catMeta.badgeColor}`}
                        >
                          {catMeta.label}
                        </span>
                        <span className="rounded-full bg-slate-200/75 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {item.focus}
                        </span>
                      </div>

                      <h3 className="mt-1.5 font-display text-sm font-extrabold leading-snug text-[#0F172A] dark:text-white">
                        {item.name}
                      </h3>
                      {item.shortName && (
                        <p className="mt-0.5 text-[11px] font-bold text-[#B45309] dark:text-[#F59E0B]">
                          {item.shortName}
                        </p>
                      )}
                    </div>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Official Source Footer */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <span>
          Menampilkan{" "}
          <strong className="text-[#0F172A] dark:text-white">
            {filteredItems.length}
          </strong>{" "}
          dari {ORMAWA_LIST.length} daftar UKM &amp; lembaga resmi KM ITERA.
        </span>
        <a
          href={ORMAWA_OFFICIAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-bold text-[#B45309] hover:underline dark:text-[#F59E0B]"
        >
          Direktori Resmi KM ITERA
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
