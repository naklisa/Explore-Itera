"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  BookOpen,
  Camera,
  ChevronRight,
  Compass,
  FileCheck2,
  Home,
  Menu,
  MessageCircle,
  Moon,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react";
import { SITE_CONFIG, getWhatsAppUrl } from "@/data/config";
import { useTheme } from "./ThemeProvider";

const ROUTE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "/": Home,
  "/kuis": Compass,
  "/prodi": BookOpen,
  "/passing-grade": BarChart3,
  "/jalur-masuk": FileCheck2,
  "/kampus": Camera,
  "/tanya-kating": MessageCircle,
};

export function Navbar() {
  const pathname = usePathname();
  const { toggleTheme } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const isRouteActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { isAdmin?: boolean } | null) => {
        if (active && data && typeof data.isAdmin === "boolean") {
          setIsAdmin(data.isAdmin);
        }
      })
      .catch(() => {
        // Ignore network errors
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [drawerOpen]);

  return (
    <>
      {/* Slim Single-Row Sticky Header (~56px mobile, ~60px desktop) */}
      <header className="sticky top-0 z-40 h-14 border-b border-slate-200/85 bg-white/95 backdrop-blur-md transition-colors dark:border-slate-800/90 dark:bg-[#0B1222]/95 lg:h-[60px]">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Compact Brand: Official ITERA Logo + ITERA 2027 */}
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5 focus:outline-none"
            aria-label="Beranda ITERA 2027"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200/90 bg-white p-0.5 shadow-2xs transition-transform duration-200 group-hover:scale-105 dark:border-slate-700 sm:h-9 sm:w-9">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={SITE_CONFIG.logoPath}
                alt="Logo Resmi Institut Teknologi Sumatera (ITERA)"
                className="h-full w-full object-contain"
              />
            </div>
            <span className="font-display text-sm font-extrabold tracking-tight text-[#0F172A] dark:text-white sm:text-base">
              ITERA <span className="text-[#D4AF37]">2027</span>
            </span>
          </Link>

          {/* Desktop Clean 1-Word Navigation + Theme Toggle */}
          <div className="hidden items-center gap-1 lg:flex">
            <nav aria-label="Navigasi utama" className="flex items-center gap-1">
              {SITE_CONFIG.navItems.map((item) => {
                const active = isRouteActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-full px-3.5 py-1.5 text-sm font-bold transition-colors ${
                      active
                        ? "bg-[#0F172A] text-[#F59E0B] shadow-2xs dark:bg-[#F59E0B] dark:text-[#0F172A]"
                        : "text-slate-600 hover:bg-slate-100 hover:text-[#0F172A] dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {isAdmin && (
              <Link
                href="/admin"
                title="Buka Panel Admin Explore ITERA"
                className={`ml-1.5 inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-extrabold transition ${
                  isRouteActive("/admin")
                    ? "border-[#F59E0B] bg-[#F59E0B] text-[#0F172A]"
                    : "border-[#D4AF37]/50 bg-amber-50 text-[#0F172A] hover:border-[#F59E0B] hover:bg-amber-100 dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/15 dark:text-[#FDE68A] dark:hover:bg-[#F59E0B]/25"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </Link>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Ganti tema terang atau gelap"
              title="Ganti Tema (Terang / Gelap)"
              className="ml-2 inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-[#0F172A] hover:bg-white active:scale-95 dark:border-slate-700 dark:bg-slate-800/80 dark:text-[#F59E0B] dark:hover:border-[#F59E0B]"
            >
              <Moon className="block h-4 w-4 dark:hidden" />
              <Sun className="hidden h-4 w-4 dark:block" />
            </button>
          </div>

          {/* Mobile & Tablet Controls: Conditional Admin + Theme Toggle + Menu Trigger */}
          <div className="flex items-center gap-2 lg:hidden">
            {isAdmin && (
              <Link
                href="/admin"
                aria-label="Buka Panel Admin"
                title="Panel Admin"
                className={`inline-flex h-10 items-center justify-center gap-1 rounded-xl border px-2.5 text-xs font-extrabold transition active:scale-95 ${
                  isRouteActive("/admin")
                    ? "border-[#F59E0B] bg-[#F59E0B] text-[#0F172A]"
                    : "border-[#D4AF37]/50 bg-amber-50 text-[#0F172A] dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/15 dark:text-[#FDE68A]"
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Admin</span>
              </Link>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Ganti tema terang atau gelap"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-[#0F172A] hover:bg-white active:scale-95 dark:border-slate-700 dark:bg-slate-800/80 dark:text-[#F59E0B]"
            >
              <Moon className="block h-4 w-4 dark:hidden" />
              <Sun className="hidden h-4 w-4 dark:block" />
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={drawerOpen}
              aria-controls="mobile-side-drawer"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-[#0F172A] transition hover:border-[#0F172A] hover:bg-white active:scale-95 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Slide-Out Side Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div
            id="mobile-side-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi ITERA 2027"
            className="fixed inset-0 z-50 lg:hidden"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-[#020617]/70 backdrop-blur-xs"
            />

            {/* Right Slide-In Sidebar Panel */}
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.24, ease: "easeOut" }}
              className="fixed inset-y-0 right-0 flex w-[84vw] max-w-[320px] flex-col bg-white shadow-2xl dark:border-l dark:border-slate-800 dark:bg-[#0F172A]"
            >
              {/* Drawer Header */}
              <div className="flex h-14 items-center justify-between border-b border-slate-100 px-4 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={SITE_CONFIG.logoPath}
                      alt="Logo Resmi ITERA"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="leading-tight">
                    <p className="font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                      ITERA <span className="text-[#D4AF37]">2027</span>
                    </p>
                    <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      Panduan Calon Maba
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Tutup menu navigasi"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition hover:bg-slate-200 active:scale-95 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Drawer Nav List */}
              <nav
                aria-label="Menu halaman mobile"
                className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4"
              >
                {SITE_CONFIG.navItems.map((item) => {
                  const active = isRouteActive(item.href);
                  const Icon = ROUTE_ICONS[item.href] ?? Home;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center gap-3 rounded-2xl px-3.5 py-3 transition active:scale-[0.98] ${
                        active
                          ? "bg-[#0F172A] text-white shadow-sm dark:bg-[#F59E0B]/15 dark:text-white dark:ring-1 dark:ring-[#F59E0B]/40"
                          : "text-[#0F172A] hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800/80"
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          active
                            ? "bg-[#F59E0B] text-[#0F172A]"
                            : "bg-slate-100 text-[#0F172A] dark:bg-slate-800 dark:text-[#F59E0B]"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`font-display text-sm font-extrabold leading-tight ${
                            active
                              ? "text-white"
                              : "text-[#0F172A] dark:text-slate-100"
                          }`}
                        >
                          {item.label}
                        </p>
                        <p
                          className={`mt-0.5 truncate text-[11px] ${
                            active
                              ? "text-slate-300"
                              : "text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {item.description}
                        </p>
                      </div>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 ${
                          active ? "text-[#F59E0B]" : "text-slate-400"
                        }`}
                      />
                    </Link>
                  );
                })}
              </nav>

              {/* Drawer Footer Quick Action */}
              <div className="border-t border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090F1E]">
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-emerald-700 active:scale-[0.98]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat WA Kakak Tingkat
                </a>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
