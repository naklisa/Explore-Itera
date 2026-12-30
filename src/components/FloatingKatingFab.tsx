"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  MessageCircle,
  Search,
  Users,
  X,
} from "lucide-react";
import { SITE_CONFIG } from "@/data/config";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import {
  DEFAULT_SITE_SETTINGS,
  isValidWhatsAppGroupUrl,
  normalizeSiteSettingsRow,
  type SiteSettings,
} from "@/lib/siteSettings";

export function FloatingKatingFab() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [groupSettings, setGroupSettings] = useState<Pick<
    SiteSettings,
    "maba_group_enabled" | "maba_group_url" | "maba_group_disabled_label"
  >>({
    maba_group_enabled: DEFAULT_SITE_SETTINGS.maba_group_enabled,
    maba_group_url: DEFAULT_SITE_SETTINGS.maba_group_url,
    maba_group_disabled_label: DEFAULT_SITE_SETTINGS.maba_group_disabled_label,
  });
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const supabase = createBrowserSupabaseClient();
    if (supabase) {
      void supabase
        .from("site_settings")
        .select(
          "maba_group_enabled, maba_group_url, maba_group_disabled_label"
        )
        .eq("id", "main")
        .maybeSingle()
        .then(({ data }) => {
          if (active && data) {
            const norm = normalizeSiteSettingsRow(
              data as Partial<SiteSettings>
            );
            setGroupSettings({
              maba_group_enabled: norm.maba_group_enabled,
              maba_group_url: norm.maba_group_url,
              maba_group_disabled_label: norm.maba_group_disabled_label,
            });
          }
        });
    }

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleEsc);
    return () => {
      active = false;
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen]);

  // Sembunyikan FAB di halaman /tanya-kating, /daftar-kating, & /admin
  if (
    pathname === "/tanya-kating" ||
    pathname === "/daftar-kating" ||
    pathname?.startsWith("/admin")
  ) {
    return null;
  }

  const groupUrl =
    groupSettings.maba_group_url || SITE_CONFIG.tanyaKating.mabaGroupUrl;
  const isGroupActive =
    groupSettings.maba_group_enabled && isValidWhatsAppGroupUrl(groupUrl);
  const disabledLabel =
    groupSettings.maba_group_disabled_label || "Grup WA Belum Tersedia";

  return (
    <div
      ref={containerRef}
      className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6"
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.18 }}
            className="w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-900/20 dark:border-slate-700 dark:bg-[#0F172A] dark:shadow-black/50"
          >
            <div className="px-3 py-2">
              <p className="font-display text-xs font-extrabold uppercase tracking-wider text-[#0F172A] dark:text-white">
                Akses Cepat Kating
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Pilih kanal komunikasi yang paling nyaman:
              </p>
            </div>

            <div className="space-y-1">
              <Link
                href="/tanya-kating"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold text-[#0F172A] transition hover:bg-emerald-50 hover:text-emerald-800 dark:text-slate-100 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
                    <Search className="h-4 w-4" />
                  </span>
                  <div>
                    <p>Cari Kating SMA-mu</p>
                    <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      Direktori kating per sekolah
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              </Link>

              {isGroupActive ? (
                <a
                  href={groupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold text-[#0F172A] transition hover:bg-amber-50 hover:text-amber-900 dark:text-slate-100 dark:hover:bg-amber-950/50 dark:hover:text-amber-300"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0F172A] text-[#F59E0B] dark:bg-slate-800">
                    <Users className="h-4 w-4" />
                  </span>
                  <div>
                    <p>Grup WA Calon Maba</p>
                    <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      Komunitas Maba 2027
                    </p>
                  </div>
                </a>
              ) : (
                <div
                  aria-disabled="true"
                  className="flex cursor-not-allowed items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-400 dark:text-slate-500"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                    <Clock className="h-4 w-4" />
                  </span>
                  <div>
                    <p>{disabledLabel}</p>
                    <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                      Segera dibuka oleh panitia
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Compact FAB Pill */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="Buka menu cepat Tanya Kating"
        className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#0F172A] px-4 py-2.5 text-xs font-extrabold text-white shadow-xl shadow-slate-900/30 ring-2 ring-[#F59E0B]/85 transition hover:bg-slate-800 active:scale-95 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:shadow-black/50 dark:ring-[#FDE68A]/70 dark:hover:bg-amber-400 sm:px-5 sm:text-sm"
      >
        {isOpen ? (
          <>
            <X className="h-4 w-4 text-[#F59E0B] dark:text-[#0F172A]" />
            <span>Tutup</span>
          </>
        ) : (
          <>
            <MessageCircle className="h-4 w-4 text-[#F59E0B] dark:text-[#0F172A]" />
            <span>Tanya Kating</span>
          </>
        )}
      </button>
    </div>
  );
}
