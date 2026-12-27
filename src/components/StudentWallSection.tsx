"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageSquarePlus,
  RefreshCw,
  Send,
  Sparkles,
} from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export interface StudentMessageRow {
  id: string;
  author_name: string;
  school_or_target: string | null;
  message: string;
  created_at: string;
}

const PAGE_SIZE = 9;
const MAX_NAME_LEN = 40;
const MAX_TAG_LEN = 60;
const MAX_MSG_LEN = 180;
const COOLDOWN_MS = 300_000;
const COOLDOWN_STORAGE_KEY = "explore_itera_wall_cooldown_until";

const BLOCKED_URL_PATTERN =
  /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|id|xyz|site|online|vip|top|me|ly|gg)\b)/i;

const BLOCKED_WORDS_PATTERN =
  /\b(anjing|babi|bangsat|bajingan|kontol|memek|ngentot|jancok|jancuk|asu|babi|tolol|goblok|idiot|slot|gacor|maxwin|judol|judi|togel|zeus|scatter|bokep|porno)\b/i;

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

function cleanText(input: string): string {
  return input.replace(/\s+/g, " ").trim();
}

export function StudentWallSection() {
  const supabase = useMemo(() => createBrowserSupabaseClient(), []);

  const [messages, setMessages] = useState<StudentMessageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Form states
  const [authorName, setAuthorName] = useState("");
  const [schoolOrTarget, setSchoolOrTarget] = useState("");
  const [messageText, setMessageText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [cooldownLeftSec, setCooldownLeftSec] = useState(0);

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
        const { data, error } = await supabase
          .from("student_messages")
          .select("id, author_name, school_or_target, message, created_at")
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
        `Tunggu ${cooldownLeftSec} detik lagi sebelum mengirim pesan berikutnya.`
      );
      return;
    }

    const name = cleanText(authorName);
    const tag = cleanText(schoolOrTarget);
    const msg = cleanText(messageText);

    if (name.length < 2) {
      setFormError("Nama minimal 2 karakter ya.");
      return;
    }
    if (name.length > MAX_NAME_LEN) {
      setFormError(`Nama maksimal ${MAX_NAME_LEN} karakter.`);
      return;
    }
    if (tag.length > MAX_TAG_LEN) {
      setFormError(`Asal sekolah / prodi maksimal ${MAX_TAG_LEN} karakter.`);
      return;
    }
    if (msg.length < 5) {
      setFormError("Tulis pesan minimal 5 karakter ya.");
      return;
    }
    if (msg.length > MAX_MSG_LEN) {
      setFormError(`Pesan maksimal ${MAX_MSG_LEN} karakter.`);
      return;
    }

    const combined = `${name} ${tag} ${msg}`;
    if (BLOCKED_URL_PATTERN.test(combined)) {
      setFormError("Pesan tidak boleh mengandung tautan atau alamat website.");
      return;
    }
    if (BLOCKED_WORDS_PATTERN.test(combined)) {
      setFormError(
        "Gunakan bahasa yang sopan dan positif ya untuk papan pesan calon maba."
      );
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        author_name: name,
        school_or_target: tag.length > 0 ? tag : null,
        message: msg,
      };

      const { data, error } = await supabase
        .from("student_messages")
        .insert(payload)
        .select("id, author_name, school_or_target, message, created_at")
        .single();

      if (error) {
        setFormError(
          "Gagal mengirim pesan saat ini. Pastikan tabel papan pesan di Supabase sudah aktif."
        );
        return;
      }

      if (data) {
        setMessages((prev) => [data as StudentMessageRow, ...prev]);
      } else {
        void fetchMessages(0, false);
      }

      setAuthorName("");
      setSchoolOrTarget("");
      setMessageText("");
      setFormSuccess("Pesanmu berhasil tampil di papan calon maba ITERA!");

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

  return (
    <section className="border-t border-slate-200/80 bg-[#F8FAFC] pb-24 pt-12 dark:border-slate-800/80 dark:bg-[#0B1222] sm:pb-28 sm:pt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Heading */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#B45309] dark:text-[#F59E0B]">
              <Sparkles className="h-3.5 w-3.5" />
              Papan Pesan Calon Maba ITERA 2027
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white sm:text-3xl">
              Tulis Pesan, Doa, atau Target Jurusanmu
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Bagikan semangatmu buat masuk ITERA bareng teman-teman SMA lainnya.
              Tidak perlu login — cukup tulis nama dan pesan singkatmu.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void fetchMessages(0, false)}
            disabled={loading}
            className="inline-flex min-h-[40px] w-fit items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0F172A] shadow-2xs transition hover:border-[#0F172A] disabled:opacity-60 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 dark:hover:border-[#F59E0B]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Segarkan Pesan
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Form Kirim Pesan */}
          <div className="lg:col-span-4">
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
                    Kirim Pesanmu
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Langsung tampil publik di halaman ini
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
                    className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#F59E0B] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#131C31] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#F59E0B]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor="wall-school-target"
                      className="text-xs font-bold text-[#0F172A] dark:text-slate-200"
                    >
                      Asal SMA / Prodi Impian{" "}
                      <span className="font-normal text-slate-400">(opsional)</span>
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
                    className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#F59E0B] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#131C31] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#F59E0B]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor="wall-message-text"
                      className="text-xs font-bold text-[#0F172A] dark:text-slate-200"
                    >
                      Isi Pesan / Harapan <span className="text-rose-500">*</span>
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
                    className="w-full resize-none rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#F59E0B] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#131C31] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#F59E0B]"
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
                      Mengirim...
                    </>
                  ) : cooldownLeftSec > 0 ? (
                    <>Tunggu {cooldownLeftSec} detik...</>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Kirim ke Papan Pesan
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Daftar Kartu Pesan Siswa */}
          <div className="lg:col-span-8">
            {!supabase ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 p-8 text-center dark:border-slate-700 dark:bg-[#0F172A]/60">
                <p className="text-sm font-bold text-[#0F172A] dark:text-white">
                  Papan pesan siap diaktifkan
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Hubungkan environment Supabase agar pesan pengunjung tersimpan
                  secara real-time.
                </p>
              </div>
            ) : loading ? (
              <div className="grid gap-3.5 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F172A]"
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
            ) : messages.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-[#0F172A]">
                <p className="font-display text-base font-extrabold text-[#0F172A] dark:text-white">
                  Belum ada pesan yang masuk
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Jadilah siswa pertama yang menuliskan doa, salam, atau target
                  prodi ITERA 2027 di formulir samping!
                </p>
              </div>
            ) : (
              <>
                <div className="grid gap-3.5 sm:grid-cols-2">
                  {messages.map((item) => (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:border-[#D4AF37]/80 dark:border-slate-800 dark:bg-[#0F172A]"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F172A] font-display text-xs font-extrabold text-[#F59E0B] ring-1 ring-[#D4AF37]/40 dark:bg-slate-800">
                              {getInitials(item.author_name)}
                            </div>
                            <div className="min-w-0">
                              <h4 className="truncate font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                                {item.author_name}
                              </h4>
                              {item.school_or_target && (
                                <p className="truncate text-[11px] font-semibold text-[#B45309] dark:text-[#F59E0B]">
                                  {item.school_or_target}
                                </p>
                              )}
                            </div>
                          </div>
                          <time
                            dateTime={item.created_at}
                            className="shrink-0 text-[10px] font-semibold text-slate-400"
                          >
                            {formatRelativeTime(item.created_at)}
                          </time>
                        </div>

                        <p className="mt-3 break-words text-xs leading-relaxed text-slate-700 dark:text-slate-300 sm:text-sm">
                          {item.message}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>

                {hasMore && (
                  <div className="mt-5 flex justify-center">
                    <button
                      type="button"
                      onClick={() => void fetchMessages(messages.length, true)}
                      disabled={loadingMore}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2 text-xs font-extrabold text-[#0F172A] shadow-2xs transition hover:border-[#0F172A] disabled:opacity-60 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 dark:hover:border-[#F59E0B]"
                    >
                      {loadingMore ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Memuat pesan...
                        </>
                      ) : (
                        "Muat Lebih Banyak Pesan"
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
