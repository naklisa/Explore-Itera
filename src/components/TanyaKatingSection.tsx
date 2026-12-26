"use client";

import {
  ArrowUpRight,
  GraduationCap,
  Instagram,
  MapPin,
  MessageCircle,
  Users,
} from "lucide-react";
import { SITE_CONFIG, getWhatsAppUrl } from "@/data/config";

export function TanyaKatingSection() {
  const { tanyaKating, officialLinks } = SITE_CONFIG;

  return (
    <>
      <section id="tanya-kating" className="scroll-mt-28 py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50">
            {/* Top Banner */}
            <div className="bg-[#0F172A] px-6 py-8 text-white sm:px-10 sm:py-10">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-3.5 py-1 text-xs font-bold text-[#FDE68A]">
                <MessageCircle className="h-3.5 w-3.5 text-[#F59E0B]" />
                {tanyaKating.sectionBadge}
              </span>
              <h2 className="mt-3 max-w-2xl font-display text-2xl font-extrabold leading-tight sm:text-3xl">
                {tanyaKating.sectionTitle}
              </h2>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {tanyaKating.sectionSubtitle}
              </p>
            </div>

            {/* 3 Contact Action Cards */}
            <div className="grid gap-4 p-6 sm:p-10 md:grid-cols-3">
              {/* 1. Chat WA Kakak Tingkat */}
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-2xl border-2 border-emerald-500/30 bg-emerald-50/60 p-5 transition hover:-translate-y-0.5 hover:border-emerald-500 hover:bg-emerald-50 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
                      <MessageCircle className="h-6 w-6" />
                    </div>
                    <ArrowUpRight className="h-5 w-5 text-emerald-700 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-extrabold text-[#0F172A]">
                    {tanyaKating.whatsappButtonLabel}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-emerald-800">
                    {tanyaKating.whatsappContactName}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    Langsung terisi pesan pembuka otomatis — tinggal pencet kirim
                    dan tanya apa aja soal ITERA!
                  </p>
                </div>
                <div className="mt-5 inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition group-hover:bg-emerald-700 sm:text-sm">
                  Buka WhatsApp Sekarang
                </div>
              </a>

              {/* 2. Instagram Panitia / Alumni */}
              <a
                href={tanyaKating.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 transition hover:-translate-y-0.5 hover:border-pink-400 hover:bg-pink-50/40 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white shadow-sm">
                      <Instagram className="h-6 w-6" />
                    </div>
                    <ArrowUpRight className="h-5 w-5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-pink-600" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-extrabold text-[#0F172A]">
                    Instagram Panitia
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-pink-700">
                    {tanyaKating.instagramHandle}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {tanyaKating.instagramDescription}
                  </p>
                </div>
                <div className="mt-5 inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#0F172A] transition group-hover:border-pink-300 group-hover:text-pink-700 sm:text-sm">
                  Follow Instagram
                </div>
              </a>

              {/* 3. Grup WA Calon Maba Alumni SMA */}
              <a
                href={tanyaKating.mabaGroupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 transition hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-amber-50/40 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F172A] text-[#F59E0B] shadow-sm">
                      <Users className="h-6 w-6" />
                    </div>
                    <ArrowUpRight className="h-5 w-5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-600" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-extrabold text-[#0F172A]">
                    {tanyaKating.mabaGroupName}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-amber-800">
                    Khusus Calon Maba Alumni {SITE_CONFIG.schoolName}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {tanyaKating.mabaGroupDescription}
                  </p>
                </div>
                <div className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-[#F59E0B] transition group-hover:bg-slate-800 sm:text-sm">
                  Gabung Grup WA Maba
                </div>
              </a>
            </div>

            {/* Booth Reminder Strip */}
            <div className="flex items-center gap-2.5 border-t border-slate-100 bg-amber-50/60 px-6 py-4 text-xs font-medium text-amber-950 sm:px-10 sm:text-sm">
              <MapPin className="h-4 w-4 shrink-0 text-[#D4AF37]" />
              <span>{tanyaKating.boothNote}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="border-t border-slate-200 bg-[#0F172A] pb-24 pt-10 text-slate-300 sm:pb-12">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F59E0B] text-[#0F172A]">
                <GraduationCap className="h-4 w-4" />
              </div>
              <span className="font-display text-base font-bold text-white">
                {SITE_CONFIG.eventName}
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Panduan interaktif independen oleh Panitia Expo Alumni untuk memperkenalkan{" "}
              {SITE_CONFIG.campusFullName} ({SITE_CONFIG.campusShortName}).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <a
              href={officialLinks.pmb}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-300 transition hover:text-[#F59E0B]"
            >
              Portal PMB ITERA ↗
            </a>
            <a
              href={officialLinks.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-300 transition hover:text-[#F59E0B]"
            >
              itera.ac.id ↗
            </a>
            <a
              href={officialLinks.instagramItera}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-300 transition hover:text-[#F59E0B]"
            >
              @iteraofficial ↗
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
