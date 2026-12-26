"use client";

import {
  ArrowUpRight,
  ExternalLink,
  Globe,
  Instagram,
  MapPin,
  MessageCircle,
  Users,
} from "lucide-react";
import { SITE_CONFIG, getWhatsAppUrl } from "@/data/config";

import { KatingDirectorySection } from "./KatingDirectorySection";
import type { KatingProfileWithSchool, SchoolRecord } from "@/lib/supabase/types";

interface TanyaKatingSectionProps {
  initialProfiles?: KatingProfileWithSchool[];
  initialSchools?: SchoolRecord[];
  isSupabaseConfigured?: boolean;
  loadError?: string | null;
}

export function TanyaKatingSection({
  initialProfiles = [],
  initialSchools = [],
  isSupabaseConfigured = false,
  loadError = null,
}: TanyaKatingSectionProps) {
  const { tanyaKating, officialLinks } = SITE_CONFIG;

  return (
    <section className="py-6 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* SECTION UTAMA: DIREKTORI KATING PER ASAL SEKOLAH */}
        <KatingDirectorySection
          initialProfiles={initialProfiles}
          initialSchools={initialSchools}
          isConfigured={isSupabaseConfigured}
          loadError={loadError}
        />

        {/* Main Tanya Kating Panitia Card */}
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-[#0F172A] dark:shadow-black/30">
          {/* Header Banner */}
          <div className="bg-[#0F172A] px-6 py-8 text-white dark:border-b dark:border-slate-800 dark:bg-[#0B1222] sm:px-10 sm:py-10">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={SITE_CONFIG.logoPath}
                  alt="Logo Resmi ITERA"
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-3.5 py-1 text-xs font-bold text-[#FDE68A]">
                <MessageCircle className="h-3.5 w-3.5 text-[#F59E0B]" />
                {tanyaKating.sectionBadge}
              </span>
            </div>

            <h2 className="mt-4 max-w-2xl font-display text-2xl font-extrabold leading-tight sm:text-3xl">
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
              className="group flex flex-col justify-between rounded-2xl border-2 border-emerald-500/30 bg-emerald-50/60 p-5 transition hover:-translate-y-0.5 hover:border-emerald-500 hover:bg-emerald-50 hover:shadow-md dark:border-emerald-700/60 dark:bg-emerald-950/30 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/45"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
                    <MessageCircle className="h-6 w-6" />
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-emerald-700 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:text-emerald-400" />
                </div>
                <h2 className="mt-4 font-display text-lg font-extrabold text-[#0F172A] dark:text-white">
                  {tanyaKating.whatsappButtonLabel}
                </h2>
                <p className="mt-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                  {tanyaKating.whatsappContactName}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                  Pesan pembuka otomatis sudah disiapkan — tinggal tekan kirim
                  untuk langsung konsultasi prodi atau jalur masuk.
                </p>
              </div>
              <div className="mt-5 inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition group-hover:bg-emerald-700 sm:text-sm">
                Buka WhatsApp Sekarang
              </div>
            </a>

            {/* 2. Instagram Panitia */}
            <a
              href={tanyaKating.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 transition hover:-translate-y-0.5 hover:border-pink-400 hover:bg-pink-50/40 hover:shadow-md dark:border-slate-800 dark:bg-[#131C31] dark:hover:border-pink-500/70 dark:hover:bg-pink-950/20"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white shadow-sm">
                    <Instagram className="h-6 w-6" />
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-pink-600 dark:group-hover:text-pink-400" />
                </div>
                <h2 className="mt-4 font-display text-lg font-extrabold text-[#0F172A] dark:text-white">
                  Instagram Panitia
                </h2>
                <p className="mt-1 text-xs font-semibold text-pink-700 dark:text-pink-400">
                  {tanyaKating.instagramHandle}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                  {tanyaKating.instagramDescription}
                </p>
              </div>
              <div className="mt-5 inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#0F172A] transition group-hover:border-pink-300 group-hover:text-pink-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:group-hover:border-pink-500/70 dark:group-hover:text-pink-300 sm:text-sm">
                Follow Instagram
              </div>
            </a>

            {/* 3. Grup WA Calon Maba ITERA Umum */}
            <a
              href={tanyaKating.mabaGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 transition hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-amber-50/40 hover:shadow-md dark:border-slate-800 dark:bg-[#131C31] dark:hover:border-[#D4AF37]/80 dark:hover:bg-amber-950/20"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F172A] text-[#F59E0B] shadow-sm dark:bg-slate-800">
                    <Users className="h-6 w-6" />
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-600 dark:group-hover:text-[#F59E0B]" />
                </div>
                <h2 className="mt-4 font-display text-lg font-extrabold text-[#0F172A] dark:text-white">
                  {tanyaKating.mabaGroupName}
                </h2>
                <p className="mt-1 text-xs font-semibold text-amber-800 dark:text-[#F59E0B]">
                  Terbuka untuk Calon Maba Lintas Sekolah
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                  {tanyaKating.mabaGroupDescription}
                </p>
              </div>
              <div className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-[#F59E0B] transition group-hover:bg-slate-800 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:group-hover:bg-amber-400 sm:text-sm">
                Gabung Grup WA Maba
              </div>
            </a>
          </div>

          {/* Booth Note */}
          <div className="flex items-center gap-2.5 border-t border-slate-100 bg-amber-50/60 px-6 py-4 text-xs font-medium text-amber-950 dark:border-slate-800 dark:bg-amber-950/30 dark:text-amber-200 sm:px-10 sm:text-sm">
            <MapPin className="h-4 w-4 shrink-0 text-[#D4AF37]" />
            <span>{tanyaKating.boothNote}</span>
          </div>
        </div>

        {/* Official ITERA & SNPMB Resource Directory */}
        <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F172A] sm:p-8">
          <div className="mb-4 flex items-center gap-2">
            <Globe className="h-5 w-5 text-[#D4AF37]" />
            <h2 className="font-display text-lg font-extrabold text-[#0F172A] dark:text-white">
              Daftar Portal Resmi ITERA &amp; SNPMB (Wajib Bookmark)
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                name: "PMB Resmi ITERA",
                url: officialLinks.pmb,
                desc: "Jadwal jalur masuk, syarat buta warna, format surat pernyataan UKT, dan pengumuman resmi.",
              },
              {
                name: "DIM ITERA (Daftar Ulang)",
                url: officialLinks.dim,
                desc: "Portal pengisian Data Induk Mahasiswa dan unggah berkas registrasi mahasiswa baru.",
              },
              {
                name: "Penjaminan Mutu ITERA",
                url: officialLinks.penjamu,
                desc: "Cek SK dan sertifikat akreditasi terbaru seluruh 41 Program Studi S1 ITERA.",
              },
              {
                name: "SIDATA SNPMB Resmi",
                url: officialLinks.sidataSnpmb,
                desc: "Data resmi daya tampung dan jumlah peminat tahun sebelumnya per prodi PTN.",
              },
              {
                name: "Website Utama ITERA",
                url: officialLinks.website,
                desc: "Berita kampus, profil fakultas (FTI, FTIK, FS), dan fasilitas akademik resmi.",
              },
              {
                name: "Instagram @iteraofficial",
                url: officialLinks.instagramItera,
                desc: "Informasi harian resmi dari Humas Institut Teknologi Sumatera.",
              },
            ].map((portal) => (
              <a
                key={portal.name}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 transition hover:border-[#0F172A] hover:bg-white dark:border-slate-800 dark:bg-[#131C31] dark:hover:border-[#F59E0B]/70 dark:hover:bg-[#18233C]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                      {portal.name}
                    </h3>
                    <ExternalLink className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-[#0F172A] dark:group-hover:text-[#F59E0B]" />
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {portal.desc}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
