"use client";

import {
  ArrowUpRight,
  Clock,
  ExternalLink,
  Globe,
  MapPin,
  Users,
} from "lucide-react";
import { SITE_CONFIG } from "@/data/config";
import { isValidWhatsAppGroupUrl } from "@/lib/siteSettings";

import { KatingDirectorySection } from "./KatingDirectorySection";
import type {
  PublicKatingProfileWithSchool,
  SchoolRecord,
} from "@/lib/supabase/types";

interface MabaGroupSettings {
  enabled: boolean;
  url: string;
  disabledLabel: string;
}

interface TanyaKatingSectionProps {
  initialProfiles?: PublicKatingProfileWithSchool[];
  initialSchools?: SchoolRecord[];
  isSupabaseConfigured?: boolean;
  loadError?: string | null;
  mabaGroupSettings?: MabaGroupSettings;
}

export function TanyaKatingSection({
  initialProfiles = [],
  initialSchools = [],
  isSupabaseConfigured = false,
  loadError = null,
  mabaGroupSettings,
}: TanyaKatingSectionProps) {
  const { tanyaKating, officialLinks } = SITE_CONFIG;
  const groupUrl = mabaGroupSettings?.url ?? tanyaKating.mabaGroupUrl;
  const isGroupActive =
    Boolean(mabaGroupSettings?.enabled) && isValidWhatsAppGroupUrl(groupUrl);
  const disabledButtonLabel =
    mabaGroupSettings?.disabledLabel?.trim() || "Grup WA Belum Tersedia";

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

        {/* Main Komunitas Grup WA Maba Card */}
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-[#0F172A] dark:shadow-black/30">
          {/* Header Banner */}
          <div className="bg-[#0F172A] px-6 py-8 text-white dark:border-b dark:border-slate-800 dark:bg-[#0B1222] sm:px-10 sm:py-9">
            <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={SITE_CONFIG.logoPath}
                alt="Logo Resmi ITERA"
                className="h-full w-full object-contain"
              />
            </div>

            <h2 className="mt-4 max-w-2xl font-display text-2xl font-extrabold leading-tight sm:text-3xl">
              {tanyaKating.sectionTitle}
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {tanyaKating.sectionSubtitle}
            </p>
          </div>

          {/* Grup WA Calon Maba ITERA (Single Clean Horizontal Card) */}
          <div className="p-6 sm:p-10">
            {isGroupActive ? (
              <a
                href={groupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between gap-5 rounded-2xl border-2 border-[#D4AF37]/40 bg-[#F8FAFC] p-5 transition hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-amber-50/40 hover:shadow-md dark:border-[#D4AF37]/40 dark:bg-[#131C31] dark:hover:border-[#D4AF37] dark:hover:bg-amber-950/20 sm:flex-row sm:items-center sm:p-6"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0F172A] text-[#F59E0B] shadow-sm dark:bg-slate-800">
                    <Users className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-[#0F172A] dark:text-white sm:text-xl">
                      {tanyaKating.mabaGroupName}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold text-amber-800 dark:text-[#F59E0B]">
                      Terbuka untuk Calon Maba Lintas Sekolah
                    </p>
                    <p className="mt-2 max-w-xl text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                      {tanyaKating.mabaGroupDescription}
                    </p>
                  </div>
                </div>

                <div className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 py-3 text-xs font-extrabold text-[#F59E0B] transition group-hover:bg-slate-800 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:group-hover:bg-amber-400 sm:text-sm">
                  <span>Gabung Grup WA Maba</span>
                  <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </a>
            ) : (
              <div className="flex flex-col justify-between gap-5 rounded-2xl border-2 border-dashed border-slate-200 bg-[#F8FAFC] p-5 dark:border-slate-700/80 dark:bg-[#131C31]/80 sm:flex-row sm:items-center sm:p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                    <Users className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-[#0F172A] dark:text-white sm:text-xl">
                      {tanyaKating.mabaGroupName}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Segera Dibuka oleh Panitia
                    </p>
                    <p className="mt-2 max-w-xl text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                      {tanyaKating.mabaGroupDescription}
                    </p>
                  </div>
                </div>

                <div
                  aria-disabled="true"
                  className="inline-flex min-h-[46px] shrink-0 cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-200/80 px-5 py-3 text-xs font-extrabold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 sm:text-sm"
                >
                  <Clock className="h-4 w-4" />
                  <span>{disabledButtonLabel}</span>
                </div>
              </div>
            )}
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
