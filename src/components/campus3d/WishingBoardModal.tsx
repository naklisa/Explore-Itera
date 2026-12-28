"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  Loader2,
  MessageSquareHeart,
  RefreshCw,
  X,
} from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

interface WishingBoardModalProps {
  onClose: () => void;
}

interface WishItem {
  id: string;
  author_name: string;
  school_or_target: string | null;
  message: string;
}

const FALLBACK_WISHES: WishItem[] = [
  {
    id: "sample-1",
    author_name: "Calon Maba 2027",
    school_or_target: "Target Teknik Informatika",
    message:
      "Bismillah lolos SNBP/SNBT ITERA 2027 dan bisa kuliah bareng di kampus hijau Sumatera!",
  },
  {
    id: "sample-2",
    author_name: "Pejuang UTBK",
    school_or_target: "Target Farmasi ITERA",
    message:
      "Semangat belajar terus sampai pengumuman, semoga tahun depan sudah foto pakai almamater ITERA!",
  },
  {
    id: "sample-3",
    author_name: "Anak Sains",
    school_or_target: "Target Sains Atmosfer & Keplanetan",
    message:
      "Penasaran banget pengen praktikum langsung meneropong planet di OAIL ITERA!",
  },
];

const CARD_COLORS = [
  "border-amber-400/35 bg-amber-500/12 text-amber-100",
  "border-sky-400/35 bg-sky-500/12 text-sky-100",
  "border-emerald-400/35 bg-emerald-500/12 text-emerald-100",
  "border-violet-400/35 bg-violet-500/12 text-violet-100",
  "border-rose-400/35 bg-rose-500/12 text-rose-100",
];

export function WishingBoardModal({ onClose }: WishingBoardModalProps) {
  const supabase = useMemo(() => createBrowserSupabaseClient(), []);
  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLive, setIsLive] = useState(false);

  const loadWishes = useCallback(async () => {
    if (!supabase) {
      setWishes(FALLBACK_WISHES);
      setIsLive(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("student_messages")
        .select("id, author_name, school_or_target, message")
        .eq("is_visible", true)
        .order("created_at", { ascending: false })
        .limit(10);

      if (error || !data || data.length === 0) {
        setWishes(FALLBACK_WISHES);
        setIsLive(false);
      } else {
        setWishes(data as WishItem[]);
        setIsLive(true);
      }
    } catch {
      setWishes(FALLBACK_WISHES);
      setIsLive(false);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void loadWishes();
  }, [loadWishes]);

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/82 p-3 backdrop-blur-sm sm:p-5">
      <div className="flex max-h-[90%] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#F59E0B]/45 bg-[#0F172A] text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2">
            <MessageSquareHeart className="h-4 w-4 text-[#F59E0B]" />
            <div>
              <h3 className="font-display text-sm font-extrabold text-white">
                Papan Mading Harapan 3D ITERA
              </h3>
              <p className="text-[10px] text-slate-400">
                {isLive
                  ? "Terhubung langsung dengan Mading Calon Maba di Beranda"
                  : "Kumpulan harapan calon mahasiswa baru ITERA 2027"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void loadWishes()}
              disabled={loading}
              aria-label="Segarkan harapan"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-slate-300 transition hover:bg-white/20 hover:text-white disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup mading harapan"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-slate-300 transition hover:bg-white/20 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Sticky Notes Grid */}
        <div className="overflow-y-auto p-3.5 sm:p-4">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-xs font-bold text-slate-300">
              <Loader2 className="h-4 w-4 animate-spin text-[#F59E0B]" />
              Memuat catatan harapan dari mading...
            </div>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {wishes.map((w, idx) => (
                <div
                  key={w.id}
                  className={`rounded-xl border p-3 ${CARD_COLORS[idx % CARD_COLORS.length]}`}
                >
                  <p className="font-display text-xs font-extrabold text-white">
                    {w.author_name}
                  </p>
                  {w.school_or_target && (
                    <p className="mt-0.5 truncate text-[10px] font-bold text-[#FDE68A]">
                      {w.school_or_target}
                    </p>
                  )}
                  <p className="mt-1.5 break-words text-xs leading-relaxed text-slate-200">
                    &ldquo;{w.message}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-slate-950/60 px-4 py-2.5">
          <p className="text-[11px] text-slate-400">
            Mau tempel namamu &amp; jurusan impian di mading ini?
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F59E0B] px-3 py-1.5 text-xs font-extrabold text-[#0F172A] transition hover:bg-amber-400"
          >
            Tulis di Beranda
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
