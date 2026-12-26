"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  Eye,
  MessageCircle,
  RotateCcw,
  Share2,
  Sparkles,
  Trophy,
} from "lucide-react";
import {
  QUIZ_QUESTIONS,
  calculateQuizResults,
  type QuizRecommendation,
} from "@/data/quiz";
import { FACULTIES, type ProdiItem } from "@/data/prodi";
import { getWhatsAppUrl } from "@/data/config";
import { ProdiIcon } from "./ProdiIcon";

interface QuizSectionProps {
  onSelectProdi: (prodi: ProdiItem) => void;
}

export function QuizSection({ onSelectProdi }: QuizSectionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const totalQuestions = QUIZ_QUESTIONS.length;
  const currentQuestion = QUIZ_QUESTIONS[currentIndex];
  const progressPercent = isFinished
    ? 100
    : Math.round(((currentIndex + 1) / totalQuestions) * 100);

  const results: QuizRecommendation[] = useMemo(() => {
    if (!isFinished) return [];
    return calculateQuizResults(answers);
  }, [answers, isFinished]);

  const handleSelectOption = (questionId: string, optionId: string) => {
    if (isTransitioning) return;

    const updatedAnswers = { ...answers, [questionId]: optionId };
    setAnswers(updatedAnswers);
    setIsTransitioning(true);

    window.setTimeout(() => {
      if (currentIndex + 1 < totalQuestions) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        setIsFinished(true);
      }
      setIsTransitioning(false);
    }, 200);
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleRestart = () => {
    setAnswers({});
    setCurrentIndex(0);
    setIsFinished(false);
    setShareFeedback(null);
  };

  const handleShare = async () => {
    if (results.length === 0) return;

    const topNames = results
      .map((r, idx) => `${idx + 1}. ${r.prodi.name} (${r.prodi.faculty} — ${r.matchPercent}% cocok)`)
      .join("\n");

    const shareText = `Aku baru aja ikut Kuis Prodi ITERA Goes to School 2027! 🎓✨\n\nRekomendasi prodi ITERA yang paling cocok buat aku:\n${topNames}\n\nCobain kuisnya juga yuk!`;
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";

    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({
          title: "Hasil Kuis Prodi ITERA 2027",
          text: shareText,
          url: shareUrl,
        });
        setShareFeedback("Berhasil dibagikan!");
      } else if (
        typeof navigator !== "undefined" &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
        setShareFeedback("Hasil disalin ke clipboard!");
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = `${shareText}\n${shareUrl}`;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
        setShareFeedback("Hasil disalin ke clipboard!");
      }
    } catch (error) {
      // Abaikan jika user membatalkan native share dialog
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }
      setShareFeedback("Gagal menyalin otomatis — coba screenshot hasilnya ya!");
    }

    window.setTimeout(() => setShareFeedback(null), 3200);
  };

  return (
    <section id="kuis" className="scroll-mt-28 py-14 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Section Heading */}
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-amber-900">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            Kuis Interaktif • 6 Pertanyaan Santai
          </span>
          <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
            Cocok Masuk Prodi ITERA Mana?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Bingung pilih jurusan setelah lulus SMA? Jawab 6 pertanyaan ringan ini biar
            kita bantu cariin 3 rekomendasi prodi ITERA yang paling nyambung sama gaya kamu!
          </p>
        </div>

        {/* Quiz Container Card */}
        <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl shadow-slate-200/50">
          {/* Progress Header Bar */}
          <div className="border-b border-slate-100 bg-slate-50/90 px-5 py-4 sm:px-8">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <span className="flex items-center gap-2">
                {isFinished ? (
                  <>
                    <Trophy className="h-4 w-4 text-[#D4AF37]" />
                    <span className="text-[#0F172A]">Hasil Rekomendasimu Siap!</span>
                  </>
                ) : (
                  <>
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#0F172A] text-[11px] font-bold text-[#F59E0B]">
                      {currentIndex + 1}
                    </span>
                    <span>
                      Pertanyaan {currentIndex + 1} dari {totalQuestions}
                    </span>
                  </>
                )}
              </span>
              <span className="font-display font-bold text-[#0F172A]">
                {isFinished ? "100% Selesai" : currentQuestion.stepLabel}
              </span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#0F172A] via-[#D4AF37] to-[#F59E0B]"
                initial={false}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              />
            </div>
          </div>

          {/* Body: Active Question OR Results */}
          <div className="p-5 sm:p-8">
            <AnimatePresence mode="wait">
              {!isFinished ? (
                <motion.div
                  key={currentQuestion.id}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                >
                  <h3 className="font-display text-lg font-extrabold leading-snug text-[#0F172A] sm:text-2xl">
                    {currentQuestion.question}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
                    {currentQuestion.helperText}
                  </p>

                  {/* Options List (Thumb-Friendly Tap Cards) */}
                  <div className="mt-5 grid gap-3">
                    {currentQuestion.options.map((option) => {
                      const isSelected = answers[currentQuestion.id] === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() =>
                            handleSelectOption(currentQuestion.id, option.id)
                          }
                          className={`group flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-all active:scale-[0.99] ${
                            isSelected
                              ? "border-[#0F172A] bg-[#0F172A] text-white shadow-md"
                              : "border-slate-200 bg-white text-[#0F172A] hover:border-[#F59E0B] hover:bg-amber-50/40"
                          }`}
                        >
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl transition ${
                              isSelected
                                ? "bg-white/15"
                                : "bg-slate-100 group-hover:bg-amber-100"
                            }`}
                            aria-hidden="true"
                          >
                            {option.emoji}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-sm font-bold leading-snug sm:text-base ${
                                isSelected ? "text-white" : "text-[#0F172A]"
                              }`}
                            >
                              {option.label}
                            </p>
                            <p
                              className={`mt-0.5 text-xs leading-relaxed sm:text-sm ${
                                isSelected ? "text-slate-300" : "text-slate-500"
                              }`}
                            >
                              {option.sublabel}
                            </p>
                          </div>
                          <span
                            className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
                              isSelected
                                ? "border-[#F59E0B] bg-[#F59E0B] text-[#0F172A]"
                                : "border-slate-300 text-transparent group-hover:border-[#F59E0B]"
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Bottom Controls */}
                  <div className="mt-6 flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={handlePrev}
                      disabled={currentIndex === 0}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Sebelumnya
                    </button>

                    {answers[currentQuestion.id] && (
                      <button
                        type="button"
                        onClick={() => {
                          if (currentIndex + 1 < totalQuestions) {
                            setCurrentIndex((prev) => prev + 1);
                          } else {
                            setIsFinished(true);
                          }
                        }}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800 sm:text-sm"
                      >
                        {currentIndex + 1 === totalQuestions ? "Lihat Hasil" : "Lanjut"}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="quiz-results"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  {/* Result Banner */}
                  <div className="mb-6 rounded-2xl bg-[#0F172A] p-5 text-white sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
                          Rekomendasi Top 3 Prodi ITERA Buatmu
                        </p>
                        <h3 className="mt-1 font-display text-xl font-extrabold sm:text-2xl">
                          Paling Cocok: {results[0]?.prodi.name}
                        </h3>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B] px-3.5 py-1.5 text-xs font-extrabold text-[#0F172A]">
                        <Trophy className="h-3.5 w-3.5" />
                        {results[0]?.matchPercent}% Match
                      </span>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                      Ini 3 jurusan lintas fakultas di ITERA yang paling nyambung sama
                      minat, gaya belajar, dan karier impianmu. Klik tiap prodi buat
                      intip mata kuliah & prospek kerjanya!
                    </p>
                  </div>

                  {/* Top 3 Recommendation Cards */}
                  <div className="space-y-4">
                    {results.map((rec, index) => {
                      const faculty = FACULTIES[rec.prodi.faculty];
                      const isTop = index === 0;
                      return (
                        <div
                          key={rec.prodi.id}
                          className={`rounded-2xl border p-4 transition sm:p-5 ${
                            isTop
                              ? "border-[#D4AF37] bg-amber-50/35 ring-1 ring-[#D4AF37]/30"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div
                                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                                  isTop
                                    ? "bg-[#0F172A] text-[#F59E0B]"
                                    : "bg-slate-100 text-[#0F172A]"
                                }`}
                              >
                                <ProdiIcon
                                  name={rec.prodi.iconName}
                                  className="h-5 w-5"
                                />
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs font-extrabold text-[#D4AF37]">
                                    #{index + 1} Rekomendasi
                                  </span>
                                  <span
                                    className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${faculty.badgeColor}`}
                                  >
                                    {rec.prodi.faculty}
                                  </span>
                                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-[#0F172A]">
                                    {rec.matchPercent}% Cocok
                                  </span>
                                </div>
                                <h4 className="mt-1 font-display text-lg font-extrabold text-[#0F172A]">
                                  {rec.prodi.name}
                                </h4>
                              </div>
                            </div>
                          </div>

                          <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
                            {rec.reason}
                          </p>

                          {/* Prospek Kerja Preview */}
                          <div className="mt-3.5">
                            <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                              <Briefcase className="h-3.5 w-3.5 text-[#D4AF37]" />
                              Prospek Kerja Populer
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {rec.prodi.prospekKerja.slice(0, 3).map((job) => (
                                <span
                                  key={job}
                                  className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                                >
                                  {job}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center gap-2.5 pt-1">
                            <button
                              type="button"
                              onClick={() => onSelectProdi(rec.prodi)}
                              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800 sm:text-sm"
                            >
                              <Eye className="h-4 w-4 text-[#F59E0B]" />
                              Lihat Detail Prodi
                            </button>
                            <a
                              href={getWhatsAppUrl(
                                `Halo kak, aku habis ikut kuis Expo SMA dan cocok di ${rec.prodi.name} ITERA! Boleh tanya-tanya soal prodi ini?`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800 sm:text-sm"
                            >
                              <MessageCircle className="h-4 w-4 text-emerald-600" />
                              Tanya Kating
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Result Action Buttons: Bagikan Hasil & Ulangi Kuis */}
                  <div className="mt-6 flex flex-col gap-2.5 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-col gap-2.5 sm:flex-row">
                      <button
                        type="button"
                        onClick={handleShare}
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-2.5 text-sm font-extrabold text-[#0F172A] shadow-sm transition hover:bg-amber-400 active:scale-[0.98]"
                      >
                        <Share2 className="h-4 w-4" />
                        Bagikan Hasil
                      </button>
                      <button
                        type="button"
                        onClick={handleRestart}
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98]"
                      >
                        <RotateCcw className="h-4 w-4" />
                        Ulangi Kuis
                      </button>
                    </div>

                    {shareFeedback && (
                      <span
                        role="status"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700"
                      >
                        <Check className="h-4 w-4" />
                        {shareFeedback}
                      </span>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
