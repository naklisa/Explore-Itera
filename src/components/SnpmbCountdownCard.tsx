"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Radio,
} from "lucide-react";
import {
  SMMPTN_BARAT_NOTE,
  SNPMB_2027_STAGES,
  SNPMB_OFFICIAL_URL,
  type SnpmbStage,
  type SnpmbTrack,
} from "@/data/snpmb";

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

type StageStatus = "done" | "active" | "upcoming";

function getStageStatus(stage: SnpmbStage, nowMs: number): StageStatus {
  const startMs = Date.parse(stage.startAt);
  const endMs = Date.parse(stage.endAt);
  if (nowMs > endMs) return "done";
  if (nowMs >= startMs && nowMs <= endMs) return "active";
  return "upcoming";
}

function getCountdownParts(targetMs: number, nowMs: number): CountdownParts {
  const diffSec = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;
  return { days, hours, minutes, seconds };
}

function pad2(val: number): string {
  return String(val).padStart(2, "0");
}

export function SnpmbCountdownCard() {
  const [activeTrack, setActiveTrack] = useState<SnpmbTrack>("snbp");
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [showAllStages, setShowAllStages] = useState(false);

  useEffect(() => {
    setNowMs(Date.now());
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const stages = SNPMB_2027_STAGES[activeTrack];

  const focusInfo = useMemo(() => {
    if (nowMs === null) {
      return {
        stage: stages[0],
        mode: "loading" as const,
        parts: null as CountdownParts | null,
      };
    }

    // Prioritaskan tahap yang sedang berlangsung (urutkan berdasarkan deadline terdekat!)
    const activeStages = stages
      .filter((s) => getStageStatus(s, nowMs) === "active")
      .sort((a, b) => Date.parse(a.endAt) - Date.parse(b.endAt));
    if (activeStages.length > 0) {
      const targetStage = activeStages[0];
      return {
        stage: targetStage,
        mode: "active" as const,
        parts: getCountdownParts(Date.parse(targetStage.endAt), nowMs),
      };
    }

    // Jika tidak ada yang berlangsung, pilih tahap terdekat berikutnya berdasarkan waktu mulai
    const upcomingStages = stages
      .filter((s) => getStageStatus(s, nowMs) === "upcoming")
      .sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));
    if (upcomingStages.length > 0) {
      const nextUpcoming = upcomingStages[0];
      return {
        stage: nextUpcoming,
        mode: "upcoming" as const,
        parts: getCountdownParts(Date.parse(nextUpcoming.startAt), nowMs),
      };
    }

    return {
      stage: stages[stages.length - 1],
      mode: "finished" as const,
      parts: { days: 0, hours: 0, minutes: 0, seconds: 0 },
    };
  }, [nowMs, stages]);

  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-md dark:border-[#D4AF37]/25 sm:p-5">
      {/* Header & Track Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FDE68A]">
            <CalendarClock className="h-3.5 w-3.5 text-[#F59E0B]" />
            Jadwal Resmi SNPMB 2027
          </p>
          <h2 className="mt-0.5 font-display text-base font-extrabold text-white sm:text-lg">
            Timeline &amp; Hitung Mundur
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Pilih jalur SNPMB 2027"
          className="inline-flex rounded-xl border border-white/15 bg-[#0F172A]/85 p-0.5"
        >
          {(
            [
              { id: "snbp", label: "SNBP" },
              { id: "snbt", label: "UTBK-SNBT" },
            ] as const
          ).map((tab) => {
            const selected = activeTrack === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTrack(tab.id)}
                className={`min-h-[32px] rounded-lg px-2.5 text-[11px] font-extrabold transition ${
                  selected
                    ? "bg-[#F59E0B] text-[#0F172A] shadow-xs"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Countdown Box */}
      <div className="mt-3.5 rounded-2xl border border-[#F59E0B]/30 bg-[#0F172A]/85 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#FDE68A]">
            {focusInfo.mode === "active" ? (
              <>
                <Radio className="h-3.5 w-3.5 animate-pulse text-emerald-400" />
                <span className="text-emerald-300">Sedang Berlangsung</span>
              </>
            ) : focusInfo.mode === "finished" ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-300">Rangkaian Selesai</span>
              </>
            ) : (
              <>
                <Clock className="h-3.5 w-3.5 text-[#F59E0B]" />
                <span>Agenda Terdekat</span>
              </>
            )}
          </span>
          <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-200">
            {focusInfo.stage.dateLabel}
          </span>
        </div>

        <p className="mt-1.5 font-display text-sm font-extrabold text-white">
          {focusInfo.mode === "active"
            ? `Sisa Waktu: ${focusInfo.stage.title}`
            : focusInfo.mode === "finished"
              ? `Seluruh tahap ${activeTrack === "snbp" ? "SNBP" : "UTBK-SNBT"} 2027 selesai`
              : `Menuju ${focusInfo.stage.title}`}
        </p>

        {/* 4 Kotak Hitung Mundur */}
        <div className="mt-3 grid grid-cols-4 gap-2">
          {(
            [
              { label: "Hari", value: focusInfo.parts?.days },
              { label: "Jam", value: focusInfo.parts?.hours },
              { label: "Menit", value: focusInfo.parts?.minutes },
              { label: "Detik", value: focusInfo.parts?.seconds },
            ] as const
          ).map((box) => (
            <div
              key={box.label}
              className="rounded-xl border border-white/10 bg-white/[0.06] px-1.5 py-2 text-center"
            >
              <div className="font-display text-lg font-extrabold tabular-nums text-[#F59E0B] sm:text-xl">
                {box.value === undefined ? "--" : pad2(box.value)}
              </div>
              <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
                {box.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tombol Expand-on-Click untuk Menampilkan / Menyembunyikan Semua Tahapan */}
      <button
        type="button"
        onClick={() => setShowAllStages((prev) => !prev)}
        aria-expanded={showAllStages}
        className="mt-3 flex min-h-[40px] w-full items-center justify-between gap-2 rounded-xl border border-white/15 bg-[#0F172A]/75 px-3.5 py-2 text-left text-xs font-extrabold text-[#FDE68A] transition hover:border-[#F59E0B]/60 hover:bg-[#0F172A]"
      >
        <span>
          {showAllStages
            ? "Sembunyikan Rincian Jadwal"
            : `Lihat Semua Jadwal Lengkap (${stages.length} Tahap)`}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#F59E0B] transition-transform duration-200 ${
            showAllStages ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Compact Timeline List (Baru Muncul Saat Diklik!) */}
      {showAllStages && (
        <div className="mt-3">
          <ol className="space-y-1.5">
            {stages.map((stage) => {
              const status: StageStatus =
                nowMs === null ? "upcoming" : getStageStatus(stage, nowMs);
              const isFocus = focusInfo.stage.id === stage.id;
              return (
                <li
                  key={stage.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-[11px] transition ${
                    status === "active"
                      ? "border-emerald-400/40 bg-emerald-500/10 text-white"
                      : isFocus
                        ? "border-[#F59E0B]/40 bg-amber-500/10 text-white"
                        : status === "done"
                          ? "border-white/5 bg-white/[0.03] text-slate-400"
                          : "border-white/5 bg-[#0F172A]/45 text-slate-200"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        status === "active"
                          ? "bg-emerald-400 shadow-[0_0_8px_#34D399]"
                          : status === "done"
                            ? "bg-emerald-500/60"
                            : isFocus
                              ? "bg-[#F59E0B]"
                              : "bg-slate-500"
                      }`}
                    />
                    <span
                      className={`truncate font-semibold ${
                        status === "done"
                          ? "line-through decoration-slate-500"
                          : ""
                      }`}
                    >
                      {stage.title}
                    </span>
                  </div>
                  <span
                    className={`shrink-0 font-bold tabular-nums ${
                      status === "active"
                        ? "text-emerald-300"
                        : isFocus
                          ? "text-[#FDE68A]"
                          : "text-slate-400"
                    }`}
                  >
                    {stage.dateLabel}
                  </span>
                </li>
              );
            })}
          </ol>

          <p className="mt-2.5 text-[11px] leading-relaxed text-slate-400">
            {SMMPTN_BARAT_NOTE} Batas waktu resmi pukul 15.00 WIB.
          </p>
        </div>
      )}

      {/* Footer Official Links */}
      <div className="mt-3 border-t border-white/10 pt-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/jalur-masuk"
            className="inline-flex items-center gap-1 text-xs font-extrabold text-[#F59E0B] hover:text-[#FDE68A]"
          >
            Cek Berkas &amp; UKT ITERA
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <a
            href={SNPMB_OFFICIAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-300 hover:text-white"
          >
            Sumber: snpmb.id
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
