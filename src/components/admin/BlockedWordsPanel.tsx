"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Ban,
  ChevronDown,
  ChevronUp,
  Loader2,
  Plus,
  X,
} from "lucide-react";

interface BlockedWordRow {
  word: string;
  added_by: string | null;
  created_at: string;
}

interface BlockedWordsPanelProps {
  serviceConfigured: boolean;
  onNotify: (type: "success" | "error", text: string) => void;
}

export function BlockedWordsPanel({
  serviceConfigured,
  onNotify,
}: BlockedWordsPanelProps) {
  const [customWords, setCustomWords] = useState<BlockedWordRow[]>([]);
  const [defaultWords, setDefaultWords] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [tableMissing, setTableMissing] = useState(false);
  const [showDefaults, setShowDefaults] = useState(false);
  const [inputWords, setInputWords] = useState("");
  const [adding, setAdding] = useState(false);
  const [deletingWord, setDeletingWord] = useState<string | null>(null);

  const loadWords = useCallback(async () => {
    if (!serviceConfigured) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/blocked-words", {
        cache: "no-store",
      });
      const json = (await res.json()) as {
        defaultWords?: string[];
        customWords?: BlockedWordRow[];
        tableMissing?: boolean;
        error?: string;
      };
      if (res.ok) {
        setDefaultWords(json.defaultWords ?? []);
        setCustomWords(json.customWords ?? []);
        setTableMissing(Boolean(json.tableMissing));
      } else if (json.error) {
        onNotify("error", json.error);
      }
    } catch {
      onNotify("error", "Gagal memuat daftar kata terlarang.");
    } finally {
      setLoading(false);
    }
  }, [onNotify, serviceConfigured]);

  useEffect(() => {
    void loadWords();
  }, [loadWords]);

  const handleAddWords = async (e: FormEvent) => {
    e.preventDefault();
    if (!inputWords.trim()) return;
    setAdding(true);
    try {
      const res = await fetch("/api/admin/blocked-words", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ words: inputWords }),
      });
      const json = (await res.json()) as {
        added?: BlockedWordRow[];
        skippedBuiltIn?: string[];
        error?: string;
      };
      if (!res.ok) {
        onNotify("error", json.error ?? "Gagal menambah kata terlarang.");
      } else {
        setInputWords("");
        setTableMissing(false);
        await loadWords();
        const addedCount = json.added?.length ?? 0;
        const skippedNote =
          json.skippedBuiltIn && json.skippedBuiltIn.length > 0
            ? ` (${json.skippedBuiltIn.length} sudah ada di bawaan sistem)`
            : "";
        onNotify(
          "success",
          `${addedCount} kata terlarang aktif diblokir seketika${skippedNote}.`
        );
      }
    } catch {
      onNotify("error", "Gagal menghubungi server filter kata.");
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteWord = async (word: string) => {
    setDeletingWord(word);
    try {
      const res = await fetch("/api/admin/blocked-words", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        onNotify("error", json.error ?? "Gagal menghapus kata.");
      } else {
        setCustomWords((prev) => prev.filter((item) => item.word !== word));
        onNotify("success", `Kata "${word}" dihapus dari daftar blokir.`);
      }
    } catch {
      onNotify("error", "Gagal menghubungi server filter kata.");
    } finally {
      setDeletingWord(null);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#0F172A] sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
            <Ban className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                Filter Kata Terlarang Mading (Live)
              </h3>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {customWords.length} kata tambahan
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Kata/frasa yang ditambah langsung memblokir kiriman baru di Nama,
              Asal Sekolah, &amp; Isi Pesan tanpa perlu redeploy.
            </p>
          </div>
        </div>

        {defaultWords.length > 0 && (
          <button
            type="button"
            onClick={() => setShowDefaults((prev) => !prev)}
            className="inline-flex h-8 items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-[11px] font-bold text-slate-600 transition hover:text-[#0F172A] dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-300 dark:hover:text-white"
          >
            <span>Kata Bawaan ({defaultWords.length})</span>
            {showDefaults ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        )}
      </div>

      {tableMissing && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/35 dark:text-amber-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-[#F59E0B]" />
          <span>
            Jalankan file migrasi baru{" "}
            <code>supabase/migrations/20261230_mading_blocked_words.sql</code>{" "}
            di SQL Editor Supabase agar kata tambahan bisa disimpan.
          </span>
        </div>
      )}

      {/* Input Tambah Cepat (mendukung banyak kata dipisah koma) */}
      <form
        onSubmit={handleAddWords}
        className="mt-3.5 flex flex-col gap-2 sm:flex-row"
      >
        <input
          type="text"
          value={inputWords}
          onChange={(e) => setInputWords(e.target.value)}
          disabled={!serviceConfigured || adding}
          placeholder="Ketik kata/frasa (bisa banyak dipisah koma, cth: pinjol, promosi, toxic)..."
          className="h-10 flex-1 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#F59E0B] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#131C31] dark:text-white dark:focus:bg-[#0B1222] sm:text-sm"
        />
        <button
          type="submit"
          disabled={!serviceConfigured || adding || !inputWords.trim()}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-4 text-xs font-extrabold text-[#F59E0B] transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-amber-400"
        >
          {adding ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
          Tambah Kata
        </button>
      </form>

      {/* Daftar Chip Kata Tambahan */}
      <div className="mt-3">
        {loading ? (
          <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#F59E0B]" />
            Memuat kata terlarang...
          </p>
        ) : customWords.length === 0 ? (
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Belum ada kata tambahan. Filter kata kasar &amp; tautan bawaan tetap
            aktif otomatis.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {customWords.map((item) => {
              const isBusy = deletingWord === item.word;
              return (
                <span
                  key={item.word}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 py-1 pl-3 pr-1.5 text-xs font-bold text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200"
                >
                  <span>{item.word}</span>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDeleteWord(item.word)}
                    aria-label={`Hapus kata ${item.word}`}
                    className="flex h-4 w-4 items-center justify-center rounded-full bg-rose-200/70 text-rose-900 transition hover:bg-rose-600 hover:text-white disabled:opacity-50 dark:bg-rose-900/70 dark:text-rose-100 dark:hover:bg-rose-600"
                  >
                    {isBusy ? (
                      <Loader2 className="h-2.5 w-2.5 animate-spin" />
                    ) : (
                      <X className="h-2.5 w-2.5" />
                    )}
                  </button>
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Daftar Kata Bawaan Sistem (Read-Only, Expandable) */}
      {showDefaults && defaultWords.length > 0 && (
        <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#131C31]">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            Kata bawaan sistem (otomatis selalu aktif, tidak perlu ditambahkan
            lagi):
          </p>
          <div className="mt-2 flex flex-wrap gap-1">
            {defaultWords.map((w) => (
              <span
                key={w}
                className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700"
              >
                {w}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
