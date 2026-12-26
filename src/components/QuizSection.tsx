"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Check,
  Clock,
  Compass,
  Eye,
  GraduationCap,
  Layers,
  MessageCircle,
  Play,
  RotateCcw,
  Share2,
  Trophy,
} from "lucide-react";
import {
  QUIZ_QUESTIONS,
  QUIZ_STAGES,
  calculateQuizResults,
  type QuizRecommendation,
} from "@/data/quiz";
import { FACULTIES, type ProdiItem } from "@/data/prodi";
import { ProdiIcon, QuizIcon } from "./ProdiIcon";
import { ProdiDetailModal } from "./ProdiDetailModal";

export function QuizSection() {
  const [hasStarted, setHasStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [selectedProdi, setSelectedProdi] = useState<ProdiItem | null>(null);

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
    }, 190);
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
    setHasStarted(true);
    setShareFeedback(null);
  };

  const handleShare = async () => {
    if (results.length === 0) return;

    const topNames = results
      .map(
        (r, idx) =>
          `${idx + 1}. ${r.prodi.name} (${r.prodi.faculty} | Akreditasi ${r.prodi.akreditasi} | ${r.matchPercent}% cocok)`
      )
      .join("\n");

    const shareText = `Hasil Kuis Minat Prodi ITERA Goes to School 2027 (Kurikulum Merdeka):\n\nRekomendasi Top 3 Prodi S1 ITERA untukku:\n${topNames}\n\nCoba cek kecocokan prodimu di sini:`;
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";

    try {
      if (
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function"
      ) {
        await navigator.share({
          title: "Hasil Kuis Prodi ITERA 2027",
          text: shareText,
          url: shareUrl,
        });
        setShareFeedback("Hasil berhasil dibagikan.");
      } else if (
        typeof navigator !== "undefined" &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
        setShareFeedback("Hasil disalin ke clipboard.");
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = `${shareText}\n${shareUrl}`;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
        setShareFeedback("Hasil disalin ke clipboard.");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }
      setShareFeedback("Gagal menyalin otomatis — silakan screenshot hasilnya.");
    }

    window.setTimeout(() => setShareFeedback(null), 3200);
  };

  return (
    <>
      <section className="py-6 sm:py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          {/* Page Heading */}
          <div className="mb-5 text-center sm:mb-7">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white sm:text-4xl">
              Cocok Masuk Prodi ITERA Mana?
            </h1>
            <p className="mx-auto mt-2 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
              Dirancang khusus untuk siswa kelas 12 Kurikulum Merdeka (lintas paket
              mata pelajaran pilihan). Jawab 18 pertanyaan untuk memetakan
              kecocokanmu ke seluruh{" "}
              <strong className="text-[#0F172A] dark:text-white">
                41 Program Studi S1 ITERA
              </strong>
              .
            </p>
          </div>

          {!hasStarted ? (
            /* LAYAR PEMBUKA KUIS SEBELUM MULAI */
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-[#0F172A] dark:shadow-black/30"
            >
              <div className="bg-[#0F172A] px-6 py-7 text-center text-white dark:border-b dark:border-slate-800 dark:bg-[#0B1222] sm:px-8 sm:py-9">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F59E0B]/15 text-[#F59E0B] ring-1 ring-[#F59E0B]/35">
                  <Compass className="h-7 w-7" />
                </div>
                <h2 className="mt-4 font-display text-xl font-extrabold sm:text-2xl">
                  Siap Cek Kecocokan Jurusanmu di ITERA?
                </h2>
                <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-slate-300 sm:text-sm">
                  Tidak ada jawaban benar atau salah. Jawab santai sesuai mata
                  pelajaran pilihan, gaya belajar, dan karier impianmu agar hasil
                  rekomendasi Top 3 Prodi makin akurat.
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-slate-200">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5">
                    <Layers className="h-3.5 w-3.5 text-[#F59E0B]" />
                    18 Pertanyaan (4 Tahap)
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#F59E0B]" />
                    Estimasi 2–3 Menit
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5">
                    <GraduationCap className="h-3.5 w-3.5 text-[#F59E0B]" />
                    Hasil Top 3 dari 41 Prodi
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <p className="text-center text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Gambaran 4 Tahap Kuis
                </p>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {QUIZ_STAGES.map((stage) => (
                    <div
                      key={stage.number}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#131C31]"
                    >
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#B45309] dark:text-[#F59E0B]">
                        <span>Tahap {stage.number}</span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {stage.range}
                        </span>
                      </div>
                      <p className="mt-1 font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                        {stage.title}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-7 flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => setHasStarted(true)}
                    className="inline-flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#F59E0B] px-8 py-3.5 font-display text-base font-extrabold text-[#0F172A] shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 active:scale-[0.98] sm:w-auto sm:min-w-[240px]"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Ayo Mulai
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <p className="mt-2.5 text-center text-[11px] text-slate-500 dark:text-slate-400">
                    Gratis tanpa login — hasil bisa langsung dibagikan atau
                    diulangi kapan saja.
                  </p>
                </div>
              </div>
            </motion.div>
          ) : (
            <>
              {/* 4-Stage Stepper Pills */}
              <div className="mb-4 grid grid-cols-4 gap-1.5 sm:mb-5 sm:gap-2">
                {QUIZ_STAGES.map((stage) => {
                  const isCurrent =
                    !isFinished && currentQuestion.stageNumber === stage.number;
                  const isDone =
                    isFinished || currentQuestion.stageNumber > stage.number;
                  return (
                    <div
                      key={stage.number}
                      className={`rounded-xl border px-2 py-2 text-center transition sm:rounded-2xl sm:px-3 sm:py-2.5 sm:text-left ${
                        isCurrent
                          ? "border-[#0F172A] bg-[#0F172A] text-white shadow-xs dark:border-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0F172A]"
                          : isDone
                            ? "border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-300"
                            : "border-slate-200 bg-white text-slate-500 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-400"
                      }`}
                    >
                      <div className="flex items-center justify-center text-[10px] font-bold uppercase tracking-wider sm:justify-between">
                        <span>Tahap {stage.number}</span>
                        <span className="hidden sm:inline">{stage.range}</span>
                      </div>
                      <p className="mt-0.5 hidden truncate text-xs font-extrabold sm:block">
                        {stage.title}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Quiz Card */}
              <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-[#0F172A] dark:shadow-black/30">
            {/* Progress Bar Header */}
            <div className="border-b border-slate-100 bg-slate-50/90 px-5 py-4 dark:border-slate-800 dark:bg-[#0B1222] sm:px-8">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-2">
                  {isFinished ? (
                    <>
                      <Trophy className="h-4 w-4 text-[#D4AF37]" />
                      <span className="font-bold text-[#0F172A] dark:text-white">
                        Analisis Selesai — Rekomendasi Siap
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#0F172A] text-[11px] font-bold text-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0F172A]">
                        {currentIndex + 1}
                      </span>
                      <span>
                        Pertanyaan {currentIndex + 1} dari {totalQuestions}
                      </span>
                    </>
                  )}
                </span>
                <span className="font-display font-bold text-[#0F172A] dark:text-[#F59E0B]">
                  {progressPercent}%
                </span>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#0F172A] via-[#D4AF37] to-[#F59E0B] dark:from-[#D4AF37] dark:to-[#F59E0B]"
                  initial={false}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                />
              </div>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-8">
              <AnimatePresence mode="wait">
                {!isFinished ? (
                  <motion.div
                    key={currentQuestion.id}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-[#B45309] dark:text-[#F59E0B]">
                      Tahap {currentQuestion.stageNumber} — {currentQuestion.stage}
                    </p>
                    <h2 className="mt-1.5 font-display text-lg font-extrabold leading-snug text-[#0F172A] dark:text-white sm:text-2xl">
                      {currentQuestion.question}
                    </h2>
                    <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                      {currentQuestion.helperText}
                    </p>

                    {/* Options */}
                    <div className="mt-5 grid gap-3">
                      {currentQuestion.options.map((option) => {
                        const isSelected =
                          answers[currentQuestion.id] === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() =>
                              handleSelectOption(currentQuestion.id, option.id)
                            }
                            className={`group flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-all active:scale-[0.99] ${
                              isSelected
                                ? "border-[#0F172A] bg-[#0F172A] text-white shadow-md dark:border-[#F59E0B] dark:bg-[#F59E0B]/15 dark:text-white"
                                : "border-slate-200 bg-white text-[#0F172A] hover:border-[#F59E0B] hover:bg-amber-50/40 dark:border-slate-800 dark:bg-[#131C31] dark:text-slate-100 dark:hover:border-[#F59E0B]/70 dark:hover:bg-[#18233C]"
                            }`}
                          >
                            <span
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                                isSelected
                                  ? "bg-[#F59E0B] text-[#0F172A]"
                                  : "bg-slate-100 text-[#0F172A] group-hover:bg-amber-100 dark:bg-slate-800 dark:text-[#F59E0B] dark:group-hover:bg-amber-950/60"
                              }`}
                            >
                              <QuizIcon name={option.icon} className="h-5 w-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p
                                className={`text-sm font-bold leading-snug sm:text-base ${
                                  isSelected
                                    ? "text-white"
                                    : "text-[#0F172A] dark:text-white"
                                }`}
                              >
                                {option.label}
                              </p>
                              <p
                                className={`mt-0.5 text-xs leading-relaxed sm:text-sm ${
                                  isSelected
                                    ? "text-slate-300"
                                    : "text-slate-500 dark:text-slate-400"
                                }`}
                              >
                                {option.sublabel}
                              </p>
                            </div>
                            <span
                              className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
                                isSelected
                                  ? "border-[#F59E0B] bg-[#F59E0B] text-[#0F172A]"
                                  : "border-slate-300 text-transparent group-hover:border-[#F59E0B] dark:border-slate-600"
                              }`}
                            >
                              <Check className="h-3.5 w-3.5" />
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Controls */}
                    <div className="mt-6 flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={handlePrev}
                        disabled={currentIndex === 0}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800 sm:text-sm"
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
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-amber-400 sm:text-sm"
                        >
                          {currentIndex + 1 === totalQuestions
                            ? "Lihat Hasil"
                            : "Lanjut"}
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
                    {/* Top Result Banner */}
                    <div className="mb-6 rounded-2xl bg-[#0F172A] p-5 text-white dark:border dark:border-[#D4AF37]/30 dark:bg-[#0B1222] sm:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
                            Rekomendasi Top 3 dari 41 Prodi S1 ITERA
                          </p>
                          <h2 className="mt-1 font-display text-xl font-extrabold sm:text-2xl">
                            Paling Cocok: {results[0]?.prodi.name}
                          </h2>
                        </div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B] px-3.5 py-1.5 text-xs font-extrabold text-[#0F172A]">
                          <Trophy className="h-3.5 w-3.5" />
                          {results[0]?.matchPercent}% Match
                        </span>
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                        Pemetaan ini membandingkan 18 jawabanmu terhadap profil
                        mata pelajaran pilihan Kurikulum Merdeka, gaya belajar, dan
                        fokus karier dari seluruh 41 program studi S1 ITERA.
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
                                ? "border-[#D4AF37] bg-amber-50/35 ring-1 ring-[#D4AF37]/30 dark:border-[#D4AF37]/60 dark:bg-amber-950/20"
                                : "border-slate-200 bg-white dark:border-slate-800 dark:bg-[#131C31]"
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="flex items-start gap-3">
                                <div
                                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                                    isTop
                                      ? "bg-[#0F172A] text-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0F172A]"
                                      : "bg-slate-100 text-[#0F172A] dark:bg-slate-800 dark:text-[#F59E0B]"
                                  }`}
                                >
                                  <ProdiIcon
                                    name={rec.prodi.iconName}
                                    className="h-5 w-5"
                                  />
                                </div>
                                <div>
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-xs font-extrabold text-[#B45309] dark:text-[#F59E0B]">
                                      #{index + 1} Rekomendasi
                                    </span>
                                    <span
                                      className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${faculty.badgeColor}`}
                                    >
                                      {rec.prodi.faculty}
                                    </span>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-[#0F172A] dark:bg-slate-800 dark:text-slate-200">
                                      <Award className="h-3 w-3 text-[#D4AF37]" />
                                      {rec.prodi.akreditasi}
                                    </span>
                                    <span className="rounded-full bg-[#0F172A] px-2 py-0.5 text-[11px] font-bold text-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0F172A]">
                                      {rec.matchPercent}% Cocok
                                    </span>
                                  </div>
                                  <h3 className="mt-1 font-display text-lg font-extrabold text-[#0F172A] dark:text-white">
                                    {rec.prodi.name}
                                  </h3>
                                </div>
                              </div>
                            </div>

                            <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                              {rec.reason}
                            </p>

                            {/* Mapel Pendukung SNBP */}
                            <div className="mt-3 flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                                <GraduationCap className="h-3.5 w-3.5 text-[#D4AF37]" />
                                Mapel Pendukung SNBP:
                              </span>
                              {rec.prodi.mapelPendukung.map((mapel) => (
                                <span
                                  key={mapel}
                                  className="rounded-md bg-amber-100/80 px-2 py-0.5 text-[11px] font-bold text-amber-950 dark:bg-amber-950/60 dark:text-amber-300"
                                >
                                  {mapel}
                                </span>
                              ))}
                            </div>

                            {/* Prospek Kerja */}
                            <div className="mt-3.5">
                              <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                <Briefcase className="h-3.5 w-3.5 text-[#D4AF37]" />
                                Prospek Kerja Utama
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {rec.prodi.prospekKerja.slice(0, 3).map((job) => (
                                  <span
                                    key={job}
                                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                  >
                                    {job}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <div className="mt-4 flex flex-wrap items-center gap-2.5 pt-1">
                              <button
                                type="button"
                                onClick={() => setSelectedProdi(rec.prodi)}
                                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-amber-400 sm:text-sm"
                              >
                                <Eye className="h-4 w-4 text-[#F59E0B] dark:text-[#0F172A]" />
                                Lihat Detail Prodi
                              </button>
                              <Link
                                href="/tanya-kating"
                                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-emerald-600 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300 sm:text-sm"
                              >
                                <MessageCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                Tanya Kating
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Result Bottom Controls */}
                    <div className="mt-6 flex flex-col gap-2.5 border-t border-slate-100 pt-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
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
                          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          <RotateCcw className="h-4 w-4" />
                          Ulangi Kuis
                        </button>
                      </div>

                      {shareFeedback && (
                        <span
                          role="status"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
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
            </>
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
