"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Heart,
  Loader2,
  MessageSquarePlus,
  Quote,
  RefreshCw,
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

const PAGE_SIZE = 10;
const MAX_NAME_LEN = STUDENT_MSG_MAX_NAME;
const MAX_TAG_LEN = STUDENT_MSG_MAX_TAG;
const MAX_MSG_LEN = STUDENT_MSG_MAX_BODY;
const COOLDOWN_MS = STUDENT_MSG_COOLDOWN_MS;
const COOLDOWN_STORAGE_KEY = "explore_itera_wall_cooldown_until";
const CHEERS_STORAGE_KEY = "explore_itera_wall_cheers";

interface NoteTheme {
  card: string;
  tape: string;
  avatar: string;
  tag: string;
  quote: string;
  tilt: string;
}

const NOTE_THEMES: NoteTheme[] = [
  {
    card: "border-amber-200/90 bg-amber-50/80 dark:border-amber-500/25 dark:bg-amber-950/25",
    tape: "bg-amber-400/75 dark:bg-amber-400/50",
    avatar: "from-amber-400 to-orange-500 text-[#0F172A]",
    tag: "bg-amber-500/15 text-amber-900 dark:bg-amber-400/15 dark:text-amber-300",
    quote: "text-amber-500/15 dark:text-amber-400/10",
    tilt: "sm:-rotate-[0.75deg]",
  },
  {
    card: "border-sky-200/90 bg-sky-50/80 dark:border-sky-500/25 dark:bg-sky-950/25",
    tape: "bg-sky-400/75 dark:bg-sky-400/50",
    avatar: "from-sky-500 to-blue-600 text-white",
    tag: "bg-sky-500/15 text-sky-900 dark:bg-sky-400/15 dark:text-sky-300",
    quote: "text-sky-500/15 dark:text-sky-400/10",
    tilt: "sm:rotate-[0.7deg]",
  },
  {
    card: "border-emerald-200/90 bg-emerald-50/80 dark:border-emerald-500/25 dark:bg-emerald-950/25",
    tape: "bg-emerald-400/75 dark:bg-emerald-400/50",
    avatar: "from-emerald-500 to-teal-600 text-white",
    tag: "bg-emerald-500/15 text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-300",
    quote: "text-emerald-500/15 dark:text-emerald-400/10",
    tilt: "sm:-rotate-[0.45deg]",
  },
  {
    card: "border-violet-200/90 bg-violet-50/80 dark:border-violet-500/25 dark:bg-violet-950/25",
    tape: "bg-violet-400/75 dark:bg-violet-400/50",
    avatar: "from-violet-500 to-indigo-600 text-white",
    tag: "bg-violet-500/15 text-violet-900 dark:bg-violet-400/15 dark:text-violet-300",
    quote: "text-violet-500/15 dark:text-violet-400/10",
    tilt: "sm:rotate-[0.8deg]",
  },
  {
    card: "border-rose-200/90 bg-rose-50/80 dark:border-rose-500/25 dark:bg-rose-950/25",
    tape: "bg-rose-400/75 dark:bg-rose-400/50",
    avatar: "from-rose-500 to-pink-600 text-white",
    tag: "bg-rose-500/15 text-rose-900 dark:bg-rose-400/15 dark:text-rose-300",
    quote: "text-rose-500/15 dark:text-rose-400/10",
    tilt: "sm:-rotate-[0.6deg]",
  },
];

function getThemeForId(id: string): NoteTheme {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return NOTE_THEMES[hash % NOTE_THEMES.length];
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

export function StudentWallSection() {
  const supabase = useMemo(() => createBrowserSupabaseClient(), []);

  const [messages, setMessages] = useState<StudentMessageRow[]>([]);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Urutan tampilan & reaksi ringan Semangat (tersimpan di perangkat)
  const [sortMode, setSortMode] = useState<"latest" | "random">("latest");
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [cheeredIds, setCheeredIds] = useState<string[]>([]);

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

  const displayedMessages = useMemo(() => {
    if (sortMode === "latest") return messages;
    const copy = [...messages];
    // Deterministic Fisher-Yates shuffle berdasarkan shuffleSeed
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
      setFormSuccess("Pesanmu berhasil ditempel di Mading Calon Maba ITERA!");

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
              Mading Harapan Calon Maba ITERA 2027
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white sm:text-3xl">
              Tulis Pesan, Doa, atau Target Jurusanmu
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Tempel catatan semangatmu di mading digital bareng teman-teman SMA
              lainnya. Tidak perlu login — cukup tulis nama dan pesan singkatmu.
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
                    Langsung tampil publik di mading ini
                  </p>
                </div>
              </div>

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
                      Tempel di Mading Harapan
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Mading Sticky Notes Masonry */}
          <div className="lg:col-span-8">
            {/* Bar Statistik + Switch Urutan (Terbaru / Acak) */}
            {supabase && !loading && !loadError && messages.length > 0 && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-2.5 shadow-2xs dark:border-slate-800 dark:bg-[#0F172A]/85">
                <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  <strong className="font-display text-sm font-extrabold text-[#0F172A] dark:text-[#F59E0B]">
                    {countLabel.toLocaleString("id-ID")}
                  </strong>{" "}
                  catatan harapan sudah tertempel di mading
                </p>

                <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-700 dark:bg-slate-900">
                  <button
                    type="button"
                    onClick={() => setSortMode("latest")}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                      sortMode === "latest"
                        ? "bg-[#0F172A] text-[#F59E0B] shadow-xs dark:bg-[#F59E0B] dark:text-[#0F172A]"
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
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                      sortMode === "random"
                        ? "bg-[#0F172A] text-[#F59E0B] shadow-xs dark:bg-[#F59E0B] dark:text-[#0F172A]"
                        : "text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    <Shuffle className="h-3 w-3" />
                    Acak
                  </button>
                </div>
              </div>
            )}

            {!supabase ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 p-8 text-center dark:border-slate-700 dark:bg-[#0F172A]/60">
                <p className="text-sm font-bold text-[#0F172A] dark:text-white">
                  Mading pesan siap diaktifkan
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
                    className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 rounded-full bg-slate-200 dark:bg-slate-800" />
                      <div className="space-y-1.5">
                        <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                        <div className="h-2.5 w-32 rounded bg-slate-100 dark:bg-slate-800/70" />
                      </div>
                    </div>
                    <div className="mt-4 h-3 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
                    <div className="mt-2 h-3 w-3/4 rounded bg-slate-100 dark:bg-slate-800/70" />
                  </div>
                ))}
              </div>
            ) : loadError ? (
              <div className="rounded-3xl border border-amber-200 bg-amber-50/70 p-6 text-center dark:border-amber-500/30 dark:bg-amber-950/30">
                <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                  {loadError}
                </p>
                <p className="mt-1 text-xs text-amber-800/80 dark:text-amber-300/80">
                  Jika baru memasang fitur ini, pastikan skrip SQL tabel{" "}
                  <code className="rounded bg-amber-200/60 px-1 py-0.5 dark:bg-amber-900/60">
                    student_messages
                  </code>{" "}
                  sudah dijalankan di Supabase.
                </p>
              </div>
            ) : displayedMessages.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-[#0F172A]">
                <p className="font-display text-base font-extrabold text-[#0F172A] dark:text-white">
                  Belum ada catatan yang ditempel
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Jadilah siswa pertama yang menempel doa, salam, atau target
                  prodi ITERA 2027 di formulir samping!
                </p>
              </div>
            ) : (
              <>
                <div className="columns-1 gap-4 space-y-4 pt-2 sm:columns-2">
                  {displayedMessages.map((item) => {
                    const theme = getThemeForId(item.id);
                    const isCheered = cheeredIds.includes(item.id);
                    return (
                      <article
                        key={item.id}
                        className={`group relative break-inside-avoid rounded-2xl border p-4 pt-5 shadow-xs transition duration-200 hover:z-10 hover:-translate-y-0.5 hover:rotate-0 hover:shadow-md ${theme.card} ${theme.tilt}`}
                      >
                        {/* Aksen Selotip / Pin Atas Sticky Note */}
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute -top-2 left-1/2 h-3.5 w-12 -translate-x-1/2 rounded-sm shadow-2xs ${theme.tape}`}
                        />

                        {/* Aksen Tanda Kutip Besar Samar */}
                        <Quote
                          aria-hidden="true"
                          className={`pointer-events-none absolute right-3 top-3 h-10 w-10 ${theme.quote}`}
                        />

                        <div className="relative">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-display text-xs font-extrabold shadow-xs ${theme.avatar}`}
                              >
                                {getInitials(item.author_name)}
                              </div>
                              <div className="min-w-0">
                                <h4 className="truncate font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                                  {item.author_name}
                                </h4>
                                <time
                                  dateTime={item.created_at}
                                  className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400"
                                >
                                  {formatRelativeTime(item.created_at)}
                                </time>
                              </div>
                            </div>
                          </div>

                          {item.school_or_target && (
                            <span
                              className={`mt-2.5 inline-block max-w-full truncate rounded-full px-2.5 py-0.5 text-[11px] font-bold ${theme.tag}`}
                            >
                              {item.school_or_target}
                            </span>
                          )}

                          <p className="mt-2.5 break-words text-xs leading-relaxed text-slate-800 dark:text-slate-200 sm:text-sm">
                            &ldquo;{item.message}&rdquo;
                          </p>

                          {/* Footer Interaksi Ringan Semangat */}
                          <div className="mt-3.5 flex items-center justify-end border-t border-slate-900/8 pt-2.5 dark:border-white/10">
                            <button
                              type="button"
                              onClick={() => toggleCheer(item.id)}
                              aria-pressed={isCheered}
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-extrabold transition active:scale-90 ${
                                isCheered
                                  ? "border-rose-400/60 bg-rose-500 text-white shadow-xs"
                                  : "border-slate-300/80 bg-white/75 text-slate-700 hover:border-rose-300 hover:text-rose-600 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:border-rose-400/50 dark:hover:text-rose-300"
                              }`}
                            >
                              <Heart
                                className={`h-3 w-3 ${isCheered ? "fill-current" : ""}`}
                              />
                              {isCheered ? "Disemangati!" : "Semangat!"}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {hasMore && (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => void fetchMessages(messages.length, true)}
                      disabled={loadingMore}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2 text-xs font-extrabold text-[#0F172A] shadow-2xs transition hover:border-[#0F172A] disabled:opacity-60 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 dark:hover:border-[#F59E0B]"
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
        </div>
      </div>
    </section>
  );
}
