"use client";

import { useEffect, useState } from "react";
import { GraduationCap, MessageCircle, Sparkles } from "lucide-react";
import { SITE_CONFIG, getWhatsAppUrl } from "@/data/config";

export function Navbar() {
  const [activeId, setActiveId] = useState<string>("kuis");

  useEffect(() => {
    const sectionIds = SITE_CONFIG.navItems.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      {/* Main Brand Row */}
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <a
          href="#top"
          className="group flex items-center gap-2.5 focus:outline-none"
          aria-label="Kembali ke atas"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] text-[#F59E0B] shadow-sm transition-transform duration-200 group-hover:scale-105">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-sm font-bold tracking-tight text-[#0F172A] sm:text-base">
                ITERA GTS &apos;27
              </span>
              <span className="hidden rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800 sm:inline-block">
                Expo SMA
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-500">
              Institut Teknologi Sumatera
            </p>
          </div>
        </a>

        {/* Desktop Quick Navigation (5 Core Sections) */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 md:flex"
        >
          {SITE_CONFIG.navItems.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActiveId(item.id)}
                className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#0F172A] text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Compact Action Pill */}
        <div className="flex items-center gap-2">
          <a
            href="#kuis"
            className="hidden items-center gap-1.5 rounded-full bg-[#F59E0B] px-3.5 py-2 text-xs font-bold text-[#0F172A] shadow-sm transition hover:bg-amber-400 lg:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Tes Minat Prodi
          </a>
          <a
            href={getWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0F172A] transition hover:border-amber-400 hover:bg-amber-50 md:hidden"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
            Chat Kating
          </a>
        </div>
      </div>

      {/* Mobile Quick Navigation Bar — Thumb-Friendly 5 Section Jump Strip */}
      <nav
        aria-label="Navigasi cepat mobile"
        className="border-t border-slate-100 bg-slate-50/90 md:hidden"
      >
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto px-3 py-2">
          {SITE_CONFIG.navItems.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActiveId(item.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-[#0F172A] text-[#F59E0B] shadow-xs"
                    : "bg-white text-slate-600 ring-1 ring-slate-200/80 active:scale-95"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
