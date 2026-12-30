"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Heart,
  Layers,
  Loader2,
  MessageSquarePlus,
  Quote,
  RefreshCw,
  RotateCcw,
  Send,
  Shuffle,
  Sparkles,
} from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import {
  formatCooldownLabel,
  STUDENT_MSG_COOLDOWN_MS,
  STUDENT_MSG_MAX_BODY,
  STUDENT_MSG_MAX_NAME,
  STUDENT_MSG_MAX_TAG,
  validateStudentMessageInput,
} from "@/lib/studentMessages";

export interface StudentMessageRow {
  id: string;
  author_name: string;
  school_or_target: string | null;
  message: string;
  created_at: string;
}

const PAGE_SIZE = 12;
const MAX_NAME_LEN = STUDENT_MSG_MAX_NAME;
const MAX_TAG_LEN = STUDENT_MSG_MAX_TAG;
const MAX_MSG_LEN = STUDENT_MSG_MAX_BODY;
const COOLDOWN_MS = STUDENT_MSG_COOLDOWN_MS;
const COOLDOWN_STORAGE_KEY = "explore_itera_wall_cooldown_until";
const CHEERS_STORAGE_KEY = "explore_itera_wall_cheers";

interface NoteTheme {
  paper: string;
  rolledBar: string;
  dogEar: string;
  pinBg: string;
  avatar: string;
  tag: string;
  quote: string;
}

const NOTE_THEMES: NoteTheme[] = [
  {
    paper:
      "border-amber-300/90 bg-[#FEF9C3] text-[#1E293B] shadow-amber-900/10 dark:border-amber-400/40 dark:bg-[#2A2210] dark:text-amber-50",
    rolledBar:
      "border-amber-300 bg-gradient-to-b from-[#FEF08A] to-[#FDE047] text-[#451A03] dark:border-amber-500/50 dark:from-[#423214] dark:to-[#291F0C] dark:text-amber-200",
    dogEar: "border-b-amber-300/90 dark:border-b-amber-500/45",
    pinBg: "from-rose-400 to-rose-600",
    avatar: "from-amber-400 to-orange-500 text-[#0F172A]",
    tag: "bg-amber-500/20 text-amber-950 dark:bg-amber-400/20 dark:text-amber-200",
    quote: "text-amber-600/12 dark:text-amber-300/10",
  },
  {
    paper:
      "border-sky-300/90 bg-[#E0F2FE] text-[#0F172A] shadow-sky-900/10 dark:border-sky-400/40 dark:bg-[#0E2438] dark:text-sky-50",
    rolledBar:
      "border-sky-300 bg-gradient-to-b from-[#BAE6FD] to-[#7DD3FC] text-[#0C4A6E] dark:border-sky-500/50 dark:from-[#163854] dark:to-[#0C2033] dark:text-sky-200",
    dogEar: "border-b-sky-300/90 dark:border-b-sky-500/45",
    pinBg: "from-amber-300 to-amber-500",
    avatar: "from-sky-500 to-blue-600 text-white",
    tag: "bg-sky-500/20 text-sky-950 dark:bg-sky-400/20 dark:text-sky-200",
    quote: "text-sky-600/12 dark:text-sky-300/10",
  },
  {
    paper:
      "border-emerald-300/90 bg-[#DCFCE7] text-[#0F172A] shadow-emerald-900/10 dark:border-emerald-400/40 dark:bg-[#0F2A22] dark:text-emerald-50",
    rolledBar:
      "border-emerald-300 bg-gradient-to-b from-[#BBF7D0] to-[#86EFAC] text-[#064E3B] dark:border-emerald-500/50 dark:from-[#164234] dark:to-[#0C261E] dark:text-emerald-200",
    dogEar: "border-b-emerald-300/90 dark:border-b-emerald-500/45",
    pinBg: "from-sky-400 to-blue-600",
    avatar: "from-emerald-500 to-teal-600 text-white",
    tag: "bg-emerald-500/20 text-emerald-950 dark:bg-emerald-400/20 dark:text-emerald-200",
    quote: "text-emerald-600/12 dark:text-emerald-300/10",
  },
  {
    paper:
      "border-violet-300/90 bg-[#EDE9FE] text-[#0F172A] shadow-violet-900/10 dark:border-violet-400/40 dark:bg-[#1E1738] dark:text-violet-50",
    rolledBar:
      "border-violet-300 bg-gradient-to-b from-[#DDD6FE] to-[#C4B5FD] text-[#3B0764] dark:border-violet-500/50 dark:from-[#2F2359] dark:to-[#1B1435] dark:text-violet-200",
    dogEar: "border-b-violet-300/90 dark:border-b-violet-500/45",
    pinBg: "from-emerald-400 to-emerald-600",
    avatar: "from-violet-500 to-indigo-600 text-white",
    tag: "bg-violet-500/20 text-violet-950 dark:bg-violet-400/20 dark:text-violet-200",
    quote: "text-violet-600/12 dark:text-violet-300/10",
  },
  {
    paper:
      "border-rose-300/90 bg-[#FFE4E6] text-[#0F172A] shadow-rose-900/10 dark:border-rose-400/40 dark:bg-[#2F1522] dark:text-rose-50",
    rolledBar:
      "border-rose-300 bg-gradient-to-b from-[#FECDD3] to-[#FDA4AF] text-[#881337] dark:border-rose-500/50 dark:from-[#4C2034] dark:to-[#2C111E] dark:text-rose-200",
    dogEar: "border-b-rose-300/90 dark:border-b-rose-500/45",
    pinBg: "from-violet-400 to-purple-600",
    avatar: "from-rose-500 to-pink-600 text-white",
    tag: "bg-rose-500/20 text-rose-950 dark:bg-rose-400/20 dark:text-rose-200",
    quote: "text-rose-600/12 dark:text-rose-300/10",
  },
];

interface NotePlacement {
  theme: NoteTheme;
  fastener: "tape" | "pin";
  tapeRotDeg: number;
  cardRotDeg: number;
  offsetClass: string;
}

const BOARD_OFFSETS = [
  "sm:translate-x-1 sm:translate-y-0",
  "sm:-translate-x-2 sm:translate-y-3",
  "sm:translate-x-2 sm:-translate-y-1",
  "sm:-translate-x-1 sm:translate-y-2",
  "sm:translate-x-3 sm:-translate-y-2",
  "sm:-translate-x-2 sm:translate-y-1",
];

function getNotePlacement(id: string, index: number): NotePlacement {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  const theme = NOTE_THEMES[hash % NOTE_THEMES.length];
  const fastener: "tape" | "pin" = hash % 2 === 0 ? "tape" : "pin";
  const tapeRotDeg = ((hash >> 3) % 9) - 4; // -4..+4 deg
  const rotSteps = [-2.8, 2.2, -1.6, 2.9, -2.1, 1.5, -0.9, 2.4];
  const cardRotDeg = rotSteps[(hash + index) % rotSteps.length];
  const offsetClass = BOARD_OFFSETS[(hash + index) % BOARD_OFFSETS.length];
  return { theme, fastener, tapeRotDeg, cardRotDeg, offsetClass };
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "M";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function formatRelativeTime(isoDate: string): string {
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return "Baru saja";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} mnt lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} hari lalu`;
  return new Date(ts).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

interface StudentWallSectionProps {
  madingEnabled?: boolean;
}

export function StudentWallSection({
  madingEnabled = true,
}: StudentWallSectionProps) {
  const supabase = useMemo(() => createBrowserSupabaseClient(), []);

  const [messages, setMessages] = useState<StudentMessageRow[]>([]);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Urutan, reaksi Semangat, & daftar note yang sedang dilipat/digulung ke atas
  const [sortMode, setSortMode] = useState<"latest" | "random">("latest");
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [cheeredIds, setCheeredIds] = useState<string[]>([]);
  const [foldedIds, setFoldedIds] = useState<string[]>([]);

  // Form states
  const [authorName, setAuthorName] = useState("");
  const [schoolOrTarget, setSchoolOrTarget] = useState("");
  const [messageText, setMessageText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [cooldownLeftSec, setCooldownLeftSec] = useState(0);

  // Muat daftar pesan yang pernah disemangati di perangkat ini
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CHEERS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        setCheeredIds(parsed.filter((x): x is string => typeof x === "string"));
      }
    } catch {
      // Abaikan jika browser memblokir localStorage
    }
  }, []);

  // Cek cooldown tersimpan di localStorage agar tidak bisa spam beruntun
  useEffect(() => {
    const syncCooldown = () => {
      try {
        const raw = window.localStorage.getItem(COOLDOWN_STORAGE_KEY);
        const until = raw ? Number(raw) : 0;
        const left = Math.max(0, Math.ceil((until - Date.now()) / 1000));
        setCooldownLeftSec(left);
      } catch {
        setCooldownLeftSec(0);
      }
    };
    syncCooldown();
    const timer = window.setInterval(syncCooldown, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const fetchMessages = useCallback(
    async (offset = 0, append = false) => {
      if (!supabase) {
        setLoading(false);
        setLoadError(null);
        return;
      }

      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setLoadError(null);

      try {
        const { data, error, count } = await supabase
          .from("student_messages")
          .select("id, author_name, school_or_target, message, created_at", {
            count: "exact",
          })
          .eq("is_visible", true)
          .order("created_at", { ascending: false })
          .range(offset, offset + PAGE_SIZE);

        if (error) {
          setLoadError(
            "Papan pesan belum aktif atau sedang memuat ulang. Coba beberapa saat lagi."
          );
          return;
        }

        const rows = (data ?? []) as StudentMessageRow[];
        const nextHasMore = rows.length > PAGE_SIZE;
        const sliced = nextHasMore ? rows.slice(0, PAGE_SIZE) : rows;

        if (typeof count === "number") {
          setTotalCount(count);
        }
        setHasMore(nextHasMore);
        setMessages((prev) => (append ? [...prev, ...sliced] : sliced));
      } catch {
        setLoadError("Gagal memuat pesan siswa. Periksa koneksi internetmu.");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [supabase]
  );

  useEffect(() => {
    void fetchMessages(0, false);
  }, [fetchMessages]);

  const toggleCheer = (id: string) => {
    setCheeredIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        window.localStorage.setItem(CHEERS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Abaikan jika localStorage diblokir
      }
      return next;
    });
  };

  const toggleFoldNote = (id: string) => {
    setFoldedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const displayedMessages = useMemo(() => {
    if (sortMode === "latest") return messages;
    const copy = [...messages];
    let s = (shuffleSeed + 1) * 2654435761;
    for (let i = copy.length - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const j = s % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [messages, sortMode, shuffleSeed]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!supabase) {
      setFormError(
        "Fitur papan pesan membutuhkan koneksi Supabase yang aktif."
      );
      return;
    }

    if (cooldownLeftSec > 0) {
      setFormError(
        `Tunggu ${formatCooldownLabel(cooldownLeftSec)} lagi sebelum mengirim pesan berikutnya.`
      );
      return;
    }

    const validation = validateStudentMessageInput({
      author_name: authorName,
      school_or_target: schoolOrTarget,
      message: messageText,
    });

    if (!validation.ok) {
      setFormError(validation.error);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/student-messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(validation.value),
      });

      const result = (await response.json().catch(() => ({}))) as {
        data?: StudentMessageRow;
        error?: string;
        retryAfterSec?: number;
      };

      if (!response.ok) {
        if (response.status === 429 && typeof result.retryAfterSec === "number") {
          const retryMs = Math.max(1, result.retryAfterSec) * 1000;
          try {
            window.localStorage.setItem(
              COOLDOWN_STORAGE_KEY,
              String(Date.now() + retryMs)
            );
          } catch {
            // Abaikan jika browser memblokir localStorage
          }
          setCooldownLeftSec(Math.max(1, Math.ceil(result.retryAfterSec)));
        }
        setFormError(
          result.error ??
            "Gagal mengirim pesan saat ini. Pastikan tabel papan pesan di Supabase sudah aktif."
        );
        return;
      }

      if (result.data) {
        setMessages((prev) => [result.data as StudentMessageRow, ...prev]);
        setTotalCount((prev) => (typeof prev === "number" ? prev + 1 : 1));
        setSortMode("latest");
      } else {
        void fetchMessages(0, false);
      }

      setAuthorName("");
      setSchoolOrTarget("");
      setMessageText("");
      setFormSuccess("Pesanmu berhasil ditempel di Papan Mading ITERA!");

      try {
        window.localStorage.setItem(
          COOLDOWN_STORAGE_KEY,
          String(Date.now() + COOLDOWN_MS)
        );
        setCooldownLeftSec(Math.ceil(COOLDOWN_MS / 1000));
      } catch {
        // Abaikan jika browser memblokir localStorage
      }
    } catch {
      setFormError("Terjadi gangguan jaringan saat mengirim pesan.");
    } finally {
      setSubmitting(false);
    }
  };

  const countLabel = totalCount ?? messages.length;

  return (
    <section className="border-t border-slate-200/80 bg-[#F8FAFC] pb-24 pt-12 dark:border-slate-800/80 dark:bg-[#0B1222] sm:pb-28 sm:pt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Heading */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#B45309] dark:text-[#F59E0B]">
              <Sparkles className="h-3.5 w-3.5" />
              Papan Mading Harapan Calon Maba ITERA 2027
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white sm:text-3xl">
              Tulis Pesan, Doa, atau Target Jurusanmu
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Tempel catatanmu di papan mading digital bareng teman-teman SMA
              lainnya. Klik kertas mana saja untuk melipat &amp; mengintip
              catatan di bawahnya.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void fetchMessages(0, false)}
            disabled={loading}
            className="inline-flex min-h-[40px] w-fit items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0F172A] shadow-2xs transition hover:border-[#0F172A] disabled:opacity-60 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 dark:hover:border-[#F59E0B]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Segarkan Mading
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Form Kirim Pesan */}
          <div className="lg:sticky lg:top-24 lg:col-span-4">
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0F172A] sm:p-6"
            >
              <div className="mb-4 flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0F172A] text-[#F59E0B] dark:bg-slate-800">
                  <MessageSquarePlus className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-extrabold text-[#0F172A] dark:text-white">
                    Tempel Catatanmu
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {madingEnabled
                      ? "Langsung ditempel di papan mading"
                      : "Ditutup sementara oleh panitia"}
                  </p>
                </div>
              </div>

              {!madingEnabled ? (
                <div className="rounded-2xl border border-amber-300/70 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-200">
                  <p className="font-extrabold">
                    Pengiriman Pesan Sedang Ditutup Sementara
                  </p>
                  <p className="mt-1">
                    Panitia sedang menonaktifkan pengiriman pesan baru untuk
                    sementara waktu. Kamu tetap bisa membaca dan melipat seluruh
                    catatan harapan yang sudah tertempel di papan mading.
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5">
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor="wall-author-name"
                      className="text-xs font-bold text-[#0F172A] dark:text-slate-200"
                    >
                      Nama / Panggilan <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[11px] text-slate-400">
                      {authorName.length}/{MAX_NAME_LEN}
                    </span>
                  </div>
                  <input
                    id="wall-author-name"
                    type="text"
                    required
                    maxLength={MAX_NAME_LEN}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Contoh: Raka"
                    className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition focus:border-[#F59E0B] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#131C31] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#F59E0B] dark:focus:bg-[#0B1222]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor="wall-school-target"
                      className="text-xs font-bold text-[#0F172A] dark:text-slate-200"
                    >
                      Asal SMA / Prodi Impian{" "}
                      <span className="font-normal text-slate-400">
                        (opsional)
                      </span>
                    </label>
                    <span className="text-[11px] text-slate-400">
                      {schoolOrTarget.length}/{MAX_TAG_LEN}
                    </span>
                  </div>
                  <input
                    id="wall-school-target"
                    type="text"
                    maxLength={MAX_TAG_LEN}
                    value={schoolOrTarget}
                    onChange={(e) => setSchoolOrTarget(e.target.value)}
                    placeholder="Contoh: SMAN 1 • Teknik Informatika"
                    className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition focus:border-[#F59E0B] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#131C31] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#F59E0B] dark:focus:bg-[#0B1222]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor="wall-message-text"
                      className="text-xs font-bold text-[#0F172A] dark:text-slate-200"
                    >
                      Isi Pesan / Harapan{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[11px] text-slate-400">
                      {messageText.length}/{MAX_MSG_LEN}
                    </span>
                  </div>
                  <textarea
                    id="wall-message-text"
                    required
                    rows={3}
                    maxLength={MAX_MSG_LEN}
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Contoh: Bismillah lolos SNBP Teknik Informatika ITERA 2027!"
                    className="w-full resize-none rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition focus:border-[#F59E0B] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#131C31] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#F59E0B] dark:focus:bg-[#0B1222]"
                  />
                </div>

                {formError && (
                  <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {formSuccess && (
                  <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{formSuccess}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || cooldownLeftSec > 0 || !supabase}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0F172A] px-5 py-2.5 text-sm font-extrabold text-[#F59E0B] shadow-md transition hover:bg-slate-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-amber-400"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Menempel catatan...
                    </>
                  ) : cooldownLeftSec > 0 ? (
                    <>Tunggu {formatCooldownLabel(cooldownLeftSec)}...</>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Tempel di Papan Mading
                    </>
                  )}
                </button>
                </div>
              )}
            </form>
          </div>

          {/* ================================================================= */}
          {/* PAPAN TULIS MADING BERBINGKAI + KERTAS ACAK BISA DILIPAT/DIGULUNG */}
          {/* ================================================================= */}
          <div className="lg:col-span-8">
            <div className="relative overflow-hidden rounded-[26px] border-[6px] border-[#92400E]/85 bg-white shadow-xl shadow-slate-900/10 dark:border-slate-700 dark:bg-[#0D1629] dark:shadow-black/40">
              {/* Tekstur Papan Tulis Samar (Whiteboard Light / Chalkboard Dark) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-50 dark:opacity-30"
                style={{
                  backgroundImage:
                    "radial-gradient(circle, rgba(148,163,184,0.28) 1px, transparent 1px)",
                  backgroundSize: "22px 22px",
                }}
              />

              {/* Header Bingkai Papan Mading */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200/90 bg-slate-50/90 px-4 py-3 backdrop-blur-xs dark:border-slate-800 dark:bg-[#090F1E]/90 sm:px-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 font-display text-xs font-extrabold uppercase tracking-wider text-[#0F172A] dark:text-[#FDE68A]">
                      <Layers className="h-3.5 w-3.5 text-[#D4AF37]" />
                      Papan Mading ITERA 2027
                    </span>
                    {supabase && !loading && !loadError && (
                      <span className="rounded-full bg-[#0F172A] px-2 py-0.5 text-[10px] font-extrabold text-[#F59E0B] dark:bg-[#F59E0B]/20 dark:text-[#FDE68A]">
                        {countLabel.toLocaleString("id-ID")} Catatan
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Tip: Klik kertas untuk melipat/menggulung &amp; membaca
                    harapan yang ketimbun di bawahnya.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {foldedIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setFoldedIds([])}
                      className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-extrabold text-amber-900 transition hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Buka Semua ({foldedIds.length})
                    </button>
                  )}

                  {supabase && !loading && !loadError && messages.length > 1 && (
                    <div className="flex items-center gap-0.5 rounded-xl border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900">
                      <button
                        type="button"
                        onClick={() => setSortMode("latest")}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-extrabold transition ${
                          sortMode === "latest"
                            ? "bg-[#0F172A] text-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0F172A]"
                            : "text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white"
                        }`}
                      >
                        <Clock className="h-3 w-3" />
                        Terbaru
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSortMode("random");
                          setShuffleSeed((prev) => prev + 1);
                        }}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-extrabold transition ${
                          sortMode === "random"
                            ? "bg-[#0F172A] text-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0F172A]"
                            : "text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white"
                        }`}
                      >
                        <Shuffle className="h-3 w-3" />
                        Acak
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Area Permukaan Papan Tulis */}
              <div className="relative z-10 min-h-[300px] px-4 py-6 sm:px-6 sm:py-8">
                {!supabase ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-slate-700 dark:bg-[#0F172A]/60">
                    <p className="text-sm font-bold text-[#0F172A] dark:text-white">
                      Papan mading siap diaktifkan
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Hubungkan environment Supabase agar catatan pengunjung
                      tersimpan secara real-time.
                    </p>
                  </div>
                ) : loading ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {Array.from({ length: 4 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="h-36 animate-pulse rounded-xl border border-slate-200 bg-slate-100/80 p-4 dark:border-slate-800 dark:bg-slate-800/60"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-700" />
                          <div className="space-y-1.5">
                            <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-700" />
                            <div className="h-2.5 w-32 rounded bg-slate-200/70 dark:bg-slate-700/70" />
                          </div>
                        </div>
                        <div className="mt-4 h-3 w-full rounded bg-slate-200/70 dark:bg-slate-700/70" />
                        <div className="mt-2 h-3 w-3/4 rounded bg-slate-200/70 dark:bg-slate-700/70" />
                      </div>
                    ))}
                  </div>
                ) : loadError ? (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-6 text-center dark:border-amber-500/30 dark:bg-amber-950/30">
                    <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                      {loadError}
                    </p>
                    <p className="mt-1 text-xs text-amber-800/80 dark:text-amber-300/80">
                      Pastikan skrip SQL tabel{" "}
                      <code className="rounded bg-amber-200/60 px-1 py-0.5 dark:bg-amber-900/60">
                        student_messages
                      </code>{" "}
                      sudah aktif di Supabase.
                    </p>
                  </div>
                ) : displayedMessages.length === 0 ? (
                  <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-8 text-center dark:border-slate-700 dark:bg-[#0F172A]/40">
                    <p className="font-display text-base font-extrabold text-[#0F172A] dark:text-white">
                      Papan mading masih kosong
                    </p>
                    <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
                      Jadilah siswa pertama yang menempel catatan doa, salam,
                      atau prodi incaran ITERA 2027 di formulir samping!
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Sebaran Acak & Tumpukan Ringan (Beneran Seperti Mading Sekolah!) */}
                    <div
                      className="grid grid-cols-1 gap-x-2 gap-y-0 sm:grid-cols-2 md:grid-cols-3"
                      style={{ perspective: "1000px" }}
                    >
                      {displayedMessages.map((item, idx) => {
                        const {
                          theme,
                          fastener,
                          tapeRotDeg,
                          cardRotDeg,
                          offsetClass,
                        } = getNotePlacement(item.id, idx);
                        const isCheered = cheeredIds.includes(item.id);
                        const isFolded = foldedIds.includes(item.id);
                        // Overlap organik ringan (kartu berikutnya agak menimpa ujung kartu sebelumnya!)
                        const overlapMargin =
                          idx === 0
                            ? "mt-1"
                            : idx === 1
                              ? "-mt-3 sm:mt-2"
                              : idx === 2
                                ? "-mt-3 sm:-mt-3 md:mt-1"
                                : "-mt-3.5 sm:-mt-4";

                        return (
                          <div
                            key={item.id}
                            className={`relative transition-[z-index] duration-200 ${overlapMargin} ${offsetClass} ${
                              isFolded ? "z-0" : "hover:z-30"
                            }`}
                            style={{
                              zIndex: isFolded ? 1 : 10 + (idx % 12),
                            }}
                          >
                            <motion.article
                              layout="position"
                              initial={false}
                              animate={{
                                rotate: isFolded ? cardRotDeg * 0.35 : cardRotDeg,
                              }}
                              whileHover={
                                isFolded ? undefined : { rotate: 0, y: -3 }
                              }
                              transition={{
                                type: "spring",
                                stiffness: 320,
                                damping: 26,
                              }}
                              onClick={() => toggleFoldNote(item.id)}
                              role="button"
                              tabIndex={0}
                              aria-expanded={!isFolded}
                              aria-label={
                                isFolded
                                  ? `Buka lipatan catatan dari ${item.author_name}`
                                  : `Lipat catatan dari ${item.author_name} untuk melihat catatan di bawahnya`
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  toggleFoldNote(item.id);
                                }
                              }}
                              style={{ transformOrigin: "top center" }}
                              className={`group relative cursor-pointer select-none rounded-sm border shadow-md transition-shadow hover:shadow-xl ${
                                isFolded ? theme.rolledBar : theme.paper
                              }`}
                            >
                              {/* Perekat Atas Tengah: Lakban Bening Buram ATAU Paku Mading Bulat 3D */}
                              {fastener === "tape" ? (
                                <span
                                  aria-hidden="true"
                                  style={{
                                    transform: `translateX(-50%) rotate(${tapeRotDeg}deg)`,
                                  }}
                                  className="pointer-events-none absolute -top-2.5 left-1/2 z-20 h-4 w-14 rounded-[2px] border border-slate-300/60 bg-white/60 shadow-2xs backdrop-blur-[1px] dark:border-white/20 dark:bg-white/20"
                                />
                              ) : (
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute -top-2 left-1/2 z-20 -translate-x-1/2"
                                >
                                  <span
                                    className={`relative block h-4 w-4 rounded-full bg-gradient-to-br shadow-[0_3px_4px_rgba(0,0,0,0.35)] ring-1 ring-black/15 ${theme.pinBg}`}
                                  >
                                    <span className="absolute left-1 top-0.5 h-1.5 w-1.5 rounded-full bg-white/75" />
                                  </span>
                                </span>
                              )}

                              {/* STATE TERLIPAT / TERGULUNG KE ATAS */}
                              {isFolded ? (
                                <motion.div
                                  initial={{ rotateX: -55, opacity: 0.6 }}
                                  animate={{ rotateX: 0, opacity: 1 }}
                                  transition={{
                                    type: "spring",
                                    stiffness: 340,
                                    damping: 24,
                                  }}
                                  className="flex items-center justify-between gap-2 px-3 pb-2 pt-3"
                                >
                                  <span className="truncate text-[11px] font-extrabold">
                                    Terlipat: {item.author_name}
                                  </span>
                                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-black/10 px-2 py-0.5 text-[10px] font-bold dark:bg-white/15">
                                    Buka
                                    <ChevronDown className="h-3 w-3" />
                                  </span>
                                </motion.div>
                              ) : (
                                /* STATE TERBUKA PENUH */
                                <motion.div
                                  initial={{
                                    rotateX: 42,
                                    scaleY: 0.72,
                                    opacity: 0.5,
                                  }}
                                  animate={{
                                    rotateX: 0,
                                    scaleY: 1,
                                    opacity: 1,
                                  }}
                                  transition={{
                                    type: "spring",
                                    stiffness: 290,
                                    damping: 24,
                                  }}
                                  style={{ transformOrigin: "top center" }}
                                  className="relative p-3.5 pt-4"
                                >
                                  {/* Tanda Kutip Besar Samar */}
                                  <Quote
                                    aria-hidden="true"
                                    className={`pointer-events-none absolute right-2.5 top-2.5 h-8 w-8 ${theme.quote}`}
                                  />

                                  <div className="relative">
                                    <div className="flex items-start justify-between gap-2">
                                      <div className="flex min-w-0 items-center gap-2">
                                        <div
                                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-display text-[11px] font-extrabold shadow-xs ${theme.avatar}`}
                                        >
                                          {getInitials(item.author_name)}
                                        </div>
                                        <div className="min-w-0">
                                          <h4 className="truncate font-display text-xs font-extrabold sm:text-sm">
                                            {item.author_name}
                                          </h4>
                                          <time
                                            dateTime={item.created_at}
                                            className="block text-[10px] font-semibold opacity-65"
                                          >
                                            {formatRelativeTime(
                                              item.created_at
                                            )}
                                          </time>
                                        </div>
                                      </div>

                                      <span
                                        title="Klik kertas untuk melipat ke atas"
                                        className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-black/5 px-1.5 py-0.5 text-[9px] font-bold opacity-65 transition group-hover:opacity-100 dark:bg-white/10"
                                      >
                                        Lipat
                                        <ChevronUp className="h-2.5 w-2.5" />
                                      </span>
                                    </div>

                                    {item.school_or_target && (
                                      <span
                                        className={`mt-2 inline-block max-w-full truncate rounded-full px-2 py-0.5 text-[10px] font-bold ${theme.tag}`}
                                      >
                                        {item.school_or_target}
                                      </span>
                                    )}

                                    <p className="mt-2 break-words text-xs leading-relaxed opacity-90">
                                      &ldquo;{item.message}&rdquo;
                                    </p>

                                    <div className="mt-3 flex items-center justify-between border-t border-black/10 pt-2 dark:border-white/10">
                                      <span className="text-[9px] font-semibold opacity-55">
                                        Klik untuk lipat
                                      </span>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          toggleCheer(item.id);
                                        }}
                                        aria-pressed={isCheered}
                                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-extrabold transition active:scale-90 ${
                                          isCheered
                                            ? "border-rose-400 bg-rose-500 text-white shadow-xs"
                                            : "border-black/15 bg-white/70 text-slate-800 hover:border-rose-400 hover:text-rose-600 dark:border-white/15 dark:bg-white/10 dark:text-slate-100 dark:hover:text-rose-300"
                                        }`}
                                      >
                                        <Heart
                                          className={`h-2.5 w-2.5 ${
                                            isCheered ? "fill-current" : ""
                                          }`}
                                        />
                                        {isCheered
                                          ? "Disemangati!"
                                          : "Semangat!"}
                                      </button>
                                    </div>
                                  </div>

                                  {/* Aksen Sudut Kertas Terkelupas (Dog-Ear) */}
                                  <span
                                    aria-hidden="true"
                                    className={`pointer-events-none absolute bottom-0 right-0 h-0 w-0 border-b-[12px] border-l-[12px] border-l-transparent opacity-80 ${theme.dogEar}`}
                                  />
                                </motion.div>
                              )}
                            </motion.article>
                          </div>
                        );
                      })}
                    </div>

                    {hasMore && (
                      <div className="mt-8 flex justify-center">
                        <button
                          type="button"
                          onClick={() =>
                            void fetchMessages(messages.length, true)
                          }
                          disabled={loadingMore}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2 text-xs font-extrabold text-[#0F172A] shadow-xs transition hover:border-[#0F172A] disabled:opacity-60 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 dark:hover:border-[#F59E0B]"
                        >
                          {loadingMore ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              Memuat catatan...
                            </>
                          ) : (
                            "Muat Lebih Banyak Catatan"
                          )}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Aksen Rak Spidol / Penghapus Papan Tulis di Bagian Bawah */}
              <div
                aria-hidden="true"
                className="relative z-10 flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-100/90 px-5 py-1.5 dark:border-slate-800 dark:bg-slate-900/90"
              >
                <span className="h-1.5 w-10 rounded-full bg-slate-700 dark:bg-slate-500" />
                <span className="h-1.5 w-8 rounded-full bg-[#F59E0B]" />
                <span className="h-2.5 w-12 rounded-sm border border-slate-300 bg-slate-800 dark:border-slate-600 dark:bg-slate-700" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
