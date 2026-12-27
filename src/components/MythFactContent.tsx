"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, HelpCircle, RefreshCw } from "lucide-react";
import { MYTH_VS_FACT_LIST } from "@/data/campus";

export default function MythFactContent() {
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const toggleMythCard = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const allRevealed = MYTH_VS_FACT_LIST.every((item) => revealedIds[item.id]);

  const toggleAllMyths = () => {
    if (allRevealed) {
      setRevealedIds({});
    } else {
      const next: Record<string, boolean> = {};
      MYTH_VS_FACT_LIST.forEach((item) => {
        next[item.id] = true;
      });
      setRevealedIds(next);
    }
  };

  return (
    <div className="mt-5 border-t border-slate-200 pt-5 dark:border-slate-800">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
          Tap setiap kartu mitos di bawah ini untuk membuka fakta aslinya dari
          pengalaman kuliah di ITERA.
        </p>
        <button
          type="button"
          onClick={toggleAllMyths}
          className="inline-flex min-h-[38px] w-fit items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-1.5 text-xs font-bold text-[#0F172A] shadow-2xs transition hover:border-[#0F172A] dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-100 dark:hover:border-[#F59E0B]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {allRevealed ? "Tutup Semua Fakta" : "Buka Semua Fakta"}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MYTH_VS_FACT_LIST.map((item) => {
          const isFactVisible = Boolean(revealedIds[item.id]);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleMythCard(item.id)}
              aria-pressed={isFactVisible}
              className={`group relative flex min-h-[225px] w-full flex-col justify-between overflow-hidden rounded-3xl border p-5 text-left transition-all active:scale-[0.99] ${
                isFactVisible
                  ? "border-[#0F172A] bg-[#0F172A] text-white shadow-lg dark:border-[#F59E0B]/60 dark:bg-[#13203B]"
                  : "border-slate-200 bg-[#F8FAFC] text-[#0F172A] hover:border-[#D4AF37] hover:bg-white hover:shadow-md dark:border-slate-800 dark:bg-[#131C31] dark:text-white dark:hover:border-[#D4AF37]/80"
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                {!isFactVisible ? (
                  <motion.div
                    key="myth"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18 }}
                    className="flex h-full flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-rose-700 dark:bg-rose-950/70 dark:text-rose-300">
                          <HelpCircle className="h-3.5 w-3.5" />
                          Mitos
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {item.category}
                        </span>
                      </div>
                      <p className="mt-4 font-display text-base font-extrabold leading-snug text-[#0F172A] dark:text-white sm:text-lg">
                        {item.myth}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-slate-200/80 pt-3 text-xs font-bold text-[#B45309] dark:border-slate-800 dark:text-[#F59E0B]">
                      <span>Tap untuk cek faktanya</span>
                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] text-amber-900 transition group-hover:bg-[#F59E0B] group-hover:text-[#0F172A] dark:bg-amber-950/70 dark:text-amber-300">
                        Buka Fakta
                      </span>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="fact"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18 }}
                    className="flex h-full flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Fakta ITERA
                        </span>
                        <span className="text-[11px] font-medium text-slate-400">
                          {item.category}
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-sm font-extrabold text-[#F59E0B] sm:text-base">
                        {item.factTitle}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
                        {item.fact}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] font-semibold text-slate-400">
                      <span>Fakta terverifikasi</span>
                      <span className="text-[#FDE68A]">Tap untuk balik</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          );
        })}
      </div>
    </div>
  );
}
