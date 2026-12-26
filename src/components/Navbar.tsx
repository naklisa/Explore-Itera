"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, MessageCircle } from "lucide-react";
import { SITE_CONFIG, getWhatsAppUrl } from "@/data/config";

export function Navbar() {
  const pathname = usePathname();

  const isRouteActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/85 bg-white/95 backdrop-blur-md">
      {/* Main Top Brand & Desktop Navigation Row */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 focus:outline-none"
          aria-label="Beranda ITERA Goes to School 2027"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200/90 bg-white p-1 shadow-2xs transition-transform duration-200 group-hover:scale-105">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={SITE_CONFIG.logoPath}
              alt="Logo Resmi Institut Teknologi Sumatera (ITERA)"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-sm font-extrabold tracking-tight text-[#0F172A] sm:text-base">
                ITERA GTS &apos;27
              </span>
              <span className="hidden rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-900 sm:inline-block">
                Expo 2027
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-500">
              Institut Teknologi Sumatera
            </p>
          </div>
        </Link>

        {/* Desktop Multi-Page Navigation */}
        <nav
          aria-label="Navigasi utama halaman"
          className="hidden items-center gap-1 lg:flex"
        >
          {SITE_CONFIG.navItems.map((item) => {
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3 py-2 text-xs font-bold transition-colors xl:px-3.5 xl:text-sm ${
                  active
                    ? "bg-[#0F172A] text-[#F59E0B] shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Quick Action */}
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/kuis"
            className="hidden items-center gap-1.5 rounded-full bg-[#F59E0B] px-3.5 py-2 text-xs font-extrabold text-[#0F172A] shadow-2xs transition hover:bg-amber-400 sm:inline-flex lg:hidden xl:inline-flex"
          >
            <Compass className="h-3.5 w-3.5" />
            Tes Prodi
          </Link>
          <a
            href={getWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0F172A] transition hover:border-amber-400 hover:bg-amber-50 sm:hidden"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
            WA Kating
          </a>
        </div>
      </div>

      {/* Mobile & Tablet Horizontal Multi-Page Tab Bar */}
      <nav
        aria-label="Navigasi halaman mobile"
        className="border-t border-slate-100 bg-slate-50/95 lg:hidden"
      >
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto px-3 py-2">
          {SITE_CONFIG.navItems.map((item) => {
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                  active
                    ? "bg-[#0F172A] text-[#F59E0B] shadow-2xs"
                    : "bg-white text-slate-600 ring-1 ring-slate-200/80 active:scale-95"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
