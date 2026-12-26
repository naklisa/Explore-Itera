"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Eye,
  FileCheck2,
  GraduationCap,
  MessageCircle,
  X,
} from "lucide-react";
import {
  FACULTIES,
  type AccreditationGrade,
  type ColorBlindPolicy,
  type ProdiItem,
} from "@/data/prodi";
import { getWhatsAppUrl } from "@/data/config";
import { ProdiIcon } from "./ProdiIcon";

function getAccreditationStyle(grade: AccreditationGrade): string {
  switch (grade) {
    case "Unggul":
      return "bg-emerald-100 text-emerald-900 border-emerald-300";
    case "Baik Sekali":
      return "bg-amber-100 text-amber-900 border-amber-300";
    case "Baik":
      return "bg-sky-100 text-sky-900 border-sky-300";
    default:
      return "bg-slate-200 text-slate-800 border-slate-300";
  }
}

function getColorBlindStyle(policy: ColorBlindPolicy): string {
  switch (policy) {
    case "Wajib Normal":
      return "bg-rose-50 text-rose-800 border-rose-200";
    case "Boleh Parsial":
      return "bg-amber-50 text-amber-800 border-amber-200";
    default:
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
  }
}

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

          {/* Modal Sheet */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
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

            {/* Scrollable Content */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
              {/* Key Official Metadata Grid: Akreditasi, Buta Warna, Daya Tampung */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <Award className="h-3.5 w-3.5 text-[#D4AF37]" />
                    Akreditasi Resmi
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${getAccreditationStyle(
                        prodi.akreditasi
                      )}`}
                    >
                      {prodi.akreditasi}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-snug text-slate-500">
                    {prodi.akreditasiNote}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <Eye className="h-3.5 w-3.5 text-[#D4AF37]" />
                    Syarat Kesehatan &amp; Portofolio
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${getColorBlindStyle(
                        prodi.statusButaWarna
                      )}`}
                    >
                      Buta Warna: {prodi.statusButaWarna}
                    </span>
                    {prodi.wajibPortofolio && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
                        <FileCheck2 className="h-3 w-3" />
                        Wajib Portofolio
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-[11px] leading-snug text-slate-500">
                    Mengacu ketentuan PMB ITERA (pmb.itera.ac.id)
                  </p>
                </div>
              </div>

              {/* Mapel Pendukung Kurikulum Merdeka + Info Keketatan */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-900">
                    <GraduationCap className="h-3.5 w-3.5 text-amber-700" />
                    Mapel Pendukung SNBP (Kurikulum Merdeka)
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {prodi.mapelPendukung.map((mapel) => (
                      <span
                        key={mapel}
                        className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#0F172A] ring-1 ring-amber-200"
                      >
                        {mapel}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <BarChart3 className="h-3.5 w-3.5 text-[#D4AF37]" />
                    Daya Tampung &amp; Keketatan SNBT
                  </p>
                  <p className="mt-1.5 text-xs font-bold text-[#0F172A]">
                    ±{prodi.dayaTampungSnbt} kursi • {prodi.tingkatKeketatan}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Estimasi target belajar UTBK (non-resmi):{" "}
                    <strong className="text-[#0F172A]">
                      {prodi.estimasiSkorMin}–{prodi.estimasiSkorMax}
                    </strong>
                  </p>
                </div>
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
                  `Halo kak, aku mau tanya-tanya lebih lanjut soal prodi ${prodi.name} di ITERA dong!`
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
