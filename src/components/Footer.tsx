"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { SITE_CONFIG } from "@/data/config";

export function Footer() {
  const { officialLinks, navItems, accreditationInstitution } = SITE_CONFIG;

  return (
    <footer className="border-t border-slate-200 bg-[#0F172A] pb-24 pt-12 text-slate-300 dark:border-slate-800 dark:bg-[#070C18] sm:pb-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-8 md:grid-cols-12">
          {/* Brand & Logo ITERA */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={SITE_CONFIG.logoPath}
                  alt="Logo Resmi Institut Teknologi Sumatera"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="font-display text-base font-extrabold text-white">
                  {SITE_CONFIG.eventName}
                </p>
                <p className="text-xs text-[#FDE68A]">
                  {SITE_CONFIG.campusFullName} ({SITE_CONFIG.campusShortName})
                </p>
              </div>
            </div>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-slate-400">
              Panduan interaktif publik bagi siswa kelas 12 SMA/MA/SMK Kurikulum Merdeka
              untuk mengenal seluruh 41 Program Studi S1 ITERA, peta keketatan seleksi,
              persyaratan berkas PMB, serta kehidupan kampus di Lampung.
            </p>
            <p className="mt-3 text-[11px] font-medium text-slate-400">
              Akreditasi Institusi:{" "}
              <span className="font-bold text-white">
                {accreditationInstitution.grade}
              </span>{" "}
              ({accreditationInstitution.sk})
            </p>
          </div>

          {/* Quick Pages */}
          <div className="md:col-span-3">
            <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-white">
              Halaman Panduan
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-300 transition hover:text-[#F59E0B]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Links */}
          <div className="md:col-span-4">
            <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-white">
              Portal Resmi ITERA &amp; SNPMB
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <a
                  href={officialLinks.pmb}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-300 transition hover:text-[#F59E0B]"
                >
                  PMB Resmi ITERA (pmb.itera.ac.id)
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href={officialLinks.dim}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-300 transition hover:text-[#F59E0B]"
                >
                  Data Induk Mahasiswa (dim.itera.ac.id)
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href={officialLinks.penjamu}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-300 transition hover:text-[#F59E0B]"
                >
                  Penjaminan Mutu &amp; Akreditasi (penjamu.itera.ac.id)
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href={officialLinks.sidataSnpmb}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-300 transition hover:text-[#F59E0B]"
                >
                  SIDATA Daya Tampung Resmi SNPMB
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href={officialLinks.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-300 transition hover:text-[#F59E0B]"
                >
                  Website Utama ITERA (itera.ac.id)
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-white/10 pt-5 text-[11px] text-slate-400 sm:flex-row sm:items-center">
          <p className="max-w-3xl">
            Seluruh informasi disusun sebagai panduan edukasi calon mahasiswa baru.
            Untuk pengumuman jadwal final, SK akreditasi terbaru, dan ketentuan registrasi
            resmi, selalu rujuk portal PMB ITERA dan SNPMB.
          </p>
          <Link
            href="/privasi"
            className="w-fit shrink-0 font-semibold text-slate-300 underline-offset-4 transition hover:text-[#F59E0B] hover:underline"
          >
            Kebijakan Privasi
          </Link>
        </div>
      </div>
    </footer>
  );
}
