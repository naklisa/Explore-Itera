"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  MessageCircle,
  X,
} from "lucide-react";
import { FACULTIES, type ProdiItem } from "@/data/prodi";
import { getWhatsAppUrl } from "@/data/config";
import { ProdiIcon } from "./ProdiIcon";

interface ProdiDetailModalProps {
  prodi: ProdiItem | null;
  onClose: () => void;
}

export function ProdiDetailModal({ prodi, onClose }: ProdiDetailModalProps) {
  useEffect(() => {
    if (!prodi) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [prodi, onClose]);

  const faculty = prodi ? FACULTIES[prodi.faculty] : null;

  return (
    <AnimatePresence>
      {prodi && faculty && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="prodi-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0F172A]/70 backdrop-blur-xs"
          />

          {/* Modal Sheet (Bottom sheet feel on mobile, centered card on desktop) */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
          >
            {/* Header */}
            <div className="relative bg-[#0F172A] px-5 pb-5 pt-5 text-white sm:px-7 sm:pt-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F59E0B]/15 text-[#F59E0B] ring-1 ring-[#F59E0B]/30">
                    <ProdiIcon name={prodi.iconName} className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-[#FDE68A]">
                        {faculty.code}
                      </span>
                      <span className="text-xs text-slate-300">
                        {faculty.name}
                      </span>
                    </div>
                    <h3
                      id="prodi-modal-title"
                      className="mt-1 font-display text-xl font-extrabold leading-tight sm:text-2xl"
                    >
                      {prodi.name}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup detail prodi"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-slate-200 transition hover:bg-white/20 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {prodi.summary}
              </p>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
              {/* Akreditasi Box */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">
                      Akreditasi Program Studi
                    </p>
                    <p className="text-sm font-extrabold text-[#0F172A]">
                      {prodi.akreditasi}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] text-slate-500">
                  {prodi.akreditasiNote}
                </span>
              </div>

              {/* Belajar Apa Aja? */}
              <div>
                <h4 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-[#0F172A]">
                  <BookOpen className="h-4 w-4 text-[#D4AF37]" />
                  Belajar Apa Aja?
                </h4>
                <ul className="space-y-2">
                  {prodi.belajarApaAja.map((topic) => (
                    <li
                      key={topic}
                      className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Prospek Kerja */}
              <div>
                <h4 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-[#0F172A]">
                  <Briefcase className="h-4 w-4 text-[#D4AF37]" />
                  Prospek Kerja Lulusan
                </h4>
                <div className="flex flex-wrap gap-2">
                  {prodi.prospekKerja.map((career) => (
                    <span
                      key={career}
                      className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs sm:text-sm"
                    >
                      {career}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Tutup
              </button>
              <a
                href={getWhatsAppUrl(
                  `Halo kak, aku dari Expo SMA mau tanya-tanya soal prodi ${prodi.name} di ITERA dong!`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
              >
                <MessageCircle className="h-4 w-4 text-[#F59E0B]" />
                Tanya Kating soal {prodi.shortName}
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
