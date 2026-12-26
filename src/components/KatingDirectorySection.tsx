"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  GraduationCap,
  Instagram,
  MessageCircle,
  Search,
  Sparkles,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { FACULTIES, getProdiById } from "@/data/prodi";
import {
  getInitials,
  normalizeInstagramHandle,
  normalizeWhatsAppNumber,
  type KatingProfileWithSchool,
  type SchoolRecord,
} from "@/lib/supabase/types";

interface KatingDirectorySectionProps {
  initialProfiles: KatingProfileWithSchool[];
  initialSchools: SchoolRecord[];
  isConfigured: boolean;
  loadError?: string | null;
}

function SchoolMiniLogo({
  school,
  size = "sm",
}: {
  school: SchoolRecord | null;
  size?: "sm" | "xs";
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const dim = size === "xs" ? "h-4 w-4" : "h-5 w-5";

  if (school?.logo_url && !imgFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={school.logo_url}
        alt={`Logo ${school.name}`}
        loading="lazy"
        onError={() => setImgFailed(true)}
        className={`${dim} shrink-0 rounded-full border border-slate-200 bg-white object-contain p-0.5 dark:border-slate-700`}
      />
    );
  }

  return (
    <span
      className={`${dim} inline-flex shrink-0 items-center justify-center rounded-full bg-slate-200/90 text-slate-600 dark:bg-slate-700 dark:text-slate-300`}
      aria-hidden="true"
    >
      <Building2 className={size === "xs" ? "h-2.5 w-2.5" : "h-3 w-3"} />
    </span>
  );
}

function KatingAvatar({
  fullName,
  avatarUrl,
}: {
  fullName: string;
  avatarUrl: string | null;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (avatarUrl && !imgFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={avatarUrl}
        alt={`Foto profil ${fullName}`}
        loading="lazy"
        onError={() => setImgFailed(true)}
        className="h-14 w-14 shrink-0 rounded-2xl border border-slate-200 object-cover shadow-2xs dark:border-slate-700"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0F172A] font-display text-base font-extrabold text-[#F59E0B] ring-1 ring-[#D4AF37]/40 dark:bg-slate-800"
    >
      {getInitials(fullName)}
    </div>
  );
}

export function KatingDirectorySection({
  initialProfiles,
  initialSchools,
  isConfigured,
  loadError,
}: KatingDirectorySectionProps) {
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Hitung jumlah kating aktif per sekolah
  const countBySchool = useMemo(() => {
    const map: Record<string, number> = {};
    for (const profile of initialProfiles) {
      map[profile.school_id] = (map[profile.school_id] ?? 0) + 1;
    }
    return map;
  }, [initialProfiles]);

  // Urutkan sekolah: yang punya kating terbanyak di depan, lalu abjad
  const sortedSchools = useMemo(() => {
    return [...initialSchools].sort((a, b) => {
      const diff = (countBySchool[b.id] ?? 0) - (countBySchool[a.id] ?? 0);
      if (diff !== 0) return diff;
      return a.name.localeCompare(b.name, "id");
    });
  }, [initialSchools, countBySchool]);

  const filteredProfiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialProfiles.filter((profile) => {
      if (selectedSchoolId !== "ALL" && profile.school_id !== selectedSchoolId) {
        return false;
      }
      if (!q) return true;

      const prodi = getProdiById(profile.prodi_id);
      const prodiName = prodi?.name.toLowerCase() ?? profile.prodi_id.toLowerCase();
      const prodiShort = prodi?.shortName.toLowerCase() ?? "";
      const facultyCode = prodi?.faculty.toLowerCase() ?? "";
      const schoolName = profile.school?.name.toLowerCase() ?? "";
      const schoolCity = profile.school?.city?.toLowerCase() ?? "";

      return (
        profile.full_name.toLowerCase().includes(q) ||
        profile.tagline.toLowerCase().includes(q) ||
        String(profile.angkatan).includes(q) ||
        prodiName.includes(q) ||
        prodiShort.includes(q) ||
        facultyCode.includes(q) ||
        schoolName.includes(q) ||
        schoolCity.includes(q)
      );
    });
  }, [initialProfiles, selectedSchoolId, searchQuery]);

  return (
    <div className="mb-10 space-y-6">
      {/* Header Direktori */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
            <Users className="h-3.5 w-3.5 text-amber-700 dark:text-[#F59E0B]" />
            Direktori Kating ITERA per Asal Sekolah
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white sm:text-4xl">
            Cari Kakak Tingkat dari SMA-mu di ITERA
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            Temukan alumni SMA/MA/SMK-mu yang sedang kuliah di ITERA untuk
            ngobrol santai soal jurusan, jalur masuk, hingga kehidupan kosan di
            Lampung.
          </p>
        </div>

        <Link
          href="/daftar-kating"
          className="inline-flex min-h-[44px] w-fit shrink-0 items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-extrabold text-[#F59E0B] shadow-xs transition hover:bg-slate-800 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-amber-400 sm:text-sm"
        >
          <UserPlus className="h-4 w-4" />
          Gabung Jadi Kating
        </Link>
      </div>

      {/* Filter Bar Sekolah (dengan Logo) + Search Bar */}
      <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#0F172A] sm:p-5">
        {/* Search Input */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama kating, nama prodi, atau nama sekolah asal..."
            aria-label="Cari kakak tingkat ITERA berdasarkan nama, prodi, atau sekolah"
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-10 text-sm text-[#0F172A] placeholder:text-slate-400 transition focus:border-[#0F172A] focus:bg-white focus:outline-none focus:ring-4 focus:ring-amber-400/20 dark:border-slate-700 dark:bg-[#090F1E] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#F59E0B]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Hapus pencarian kating"
              className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-slate-200/80 text-slate-600 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Horizontal Thumb-Friendly School Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter asal sekolah"
          className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5 pt-1"
        >
          <button
            role="tab"
            type="button"
            aria-selected={selectedSchoolId === "ALL"}
            onClick={() => setSelectedSchoolId("ALL")}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition active:scale-95 ${
              selectedSchoolId === "ALL"
                ? "border-[#0F172A] bg-[#0F172A] text-white shadow-xs dark:border-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0F172A]"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400 hover:bg-amber-50/60 dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-200 dark:hover:border-[#F59E0B]/70"
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            <span>Semua Sekolah</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                selectedSchoolId === "ALL"
                  ? "bg-[#F59E0B] text-[#0F172A] dark:bg-[#0F172A] dark:text-[#F59E0B]"
                  : "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {initialProfiles.length}
            </span>
          </button>

          {sortedSchools.map((school) => {
            const isActive = selectedSchoolId === school.id;
            const count = countBySchool[school.id] ?? 0;
            return (
              <button
                key={school.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setSelectedSchoolId(school.id)}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                  isActive
                    ? "border-[#0F172A] bg-[#0F172A] text-white shadow-xs dark:border-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0F172A]"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400 hover:bg-amber-50/60 dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-200 dark:hover:border-[#F59E0B]/70"
                }`}
              >
                <SchoolMiniLogo school={school} size="sm" />
                <span>{school.name}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    isActive
                      ? "bg-[#F59E0B] text-[#0F172A] dark:bg-[#0F172A] dark:text-[#F59E0B]"
                      : "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Direktori Kartu Kating / Graceful Empty & Fallback States */}
      {!isConfigured ? (
        <div className="rounded-3xl border border-dashed border-amber-300 bg-amber-50/60 px-6 py-10 text-center dark:border-amber-800/70 dark:bg-amber-950/20">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F172A] text-[#F59E0B]">
            <Users className="h-6 w-6" />
          </div>
          <h2 className="mt-3 font-display text-lg font-extrabold text-[#0F172A] dark:text-white">
            Direktori Kating Siap Dihubungkan ke Supabase
          </h2>
          <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
            Tambahkan <code className="rounded bg-white px-1.5 py-0.5 text-[11px] font-bold text-[#0F172A] dark:bg-slate-800 dark:text-[#F59E0B]">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
            dan <code className="rounded bg-white px-1.5 py-0.5 text-[11px] font-bold text-[#0F172A] dark:bg-slate-800 dark:text-[#F59E0B]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
            di environment variables untuk menampilkan daftar kating secara langsung.
            Sementara itu, kamu tetap bisa menghubungi kontak panitia di bawah ini.
          </p>
        </div>
      ) : loadError ? (
        <div className="rounded-3xl border border-rose-200 bg-rose-50/70 px-6 py-8 text-center dark:border-rose-900/70 dark:bg-rose-950/25">
          <p className="font-display text-base font-bold text-rose-900 dark:text-rose-200">
            Gagal memuat direktori kating saat ini.
          </p>
          <p className="mt-1 text-xs text-rose-700 dark:text-rose-300">
            {loadError}
          </p>
        </div>
      ) : filteredProfiles.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProfiles.map((kating) => {
            const prodi = getProdiById(kating.prodi_id);
            const prodiName = prodi?.name ?? kating.prodi_id;
            const faculty = prodi ? FACULTIES[prodi.faculty] : null;
            const schoolName = kating.school?.name ?? "SMA/MA/SMK";

            const waNumber = normalizeWhatsAppNumber(kating.whatsapp);
            const waMessage = `Halo Kak ${kating.full_name}, aku dari ${schoolName} mau tanya-tanya soal ${prodiName} ITERA dong!`;
            const waUrl = waNumber
              ? `https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`
              : null;

            const igInfo = normalizeInstagramHandle(kating.instagram);

            return (
              <article
                key={kating.id}
                className="flex h-full flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-[#D4AF37] hover:shadow-lg hover:shadow-slate-200/60 dark:border-slate-800 dark:bg-[#0F172A] dark:hover:border-[#D4AF37]/80 dark:hover:shadow-black/30"
              >
                <div>
                  {/* Top: Avatar + Name + Angkatan */}
                  <div className="flex items-start gap-3.5">
                    <KatingAvatar
                      fullName={kating.full_name}
                      avatarUrl={kating.avatar_url}
                    />
                    <div className="min-w-0 flex-1">
                      <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-900 dark:bg-amber-950/70 dark:text-amber-300">
                        Angkatan {kating.angkatan}
                      </span>
                      <h2 className="mt-1 truncate font-display text-base font-extrabold text-[#0F172A] dark:text-white">
                        {kating.full_name}
                      </h2>
                      {/* Prodi & Fakultas Badge */}
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {faculty && (
                          <span
                            className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${faculty.badgeColor}`}
                          >
                            {faculty.code}
                          </span>
                        )}
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          {prodiName}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Asal Sekolah Badge with Mini Logo */}
                  <div className="mt-4 inline-flex max-w-full items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-[#131C31] dark:text-slate-200">
                    <SchoolMiniLogo school={kating.school} size="xs" />
                    <span className="truncate">
                      {schoolName}
                      {kating.school?.city ? ` • ${kating.school.city}` : ""}
                    </span>
                  </div>

                  {/* 1-Line Tagline */}
                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                    &ldquo;{kating.tagline}&rdquo;
                  </p>
                </div>

                {/* Dynamic Privacy-Respecting Contact Buttons */}
                <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-700 active:scale-[0.98]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Chat WA
                    </a>
                  )}
                  {igInfo && (
                    <a
                      href={igInfo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-[#0F172A] transition hover:border-pink-400 hover:bg-pink-50 hover:text-pink-700 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-pink-500/70 dark:hover:text-pink-300"
                    >
                      <Instagram className="h-4 w-4 text-pink-600 dark:text-pink-400" />
                      DM IG
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-[#0F172A]">
          <p className="font-display text-base font-bold text-[#0F172A] dark:text-white">
            {initialProfiles.length === 0
              ? "Belum ada kakak tingkat yang terdaftar di direktori."
              : "Tidak ada kating yang cocok dengan filter atau pencarianmu."}
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            {initialProfiles.length === 0
              ? "Kalau kamu mahasiswa ITERA, jadilah yang pertama mendaftar dan bantu adik kelas SMA-mu!"
              : "Coba reset filter sekolah atau gunakan kata kunci pencarian lain."}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {(selectedSchoolId !== "ALL" || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedSchoolId("ALL");
                  setSearchQuery("");
                }}
                className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-[#0F172A] hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                Reset Filter
              </button>
            )}
            <Link
              href="/daftar-kating"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-[#F59E0B] hover:bg-slate-800 dark:bg-[#F59E0B] dark:text-[#0F172A]"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Daftar Jadi Kating
            </Link>
          </div>
        </div>
      )}

      {/* CTA Banner Khusus Mahasiswa ITERA */}
      <div className="relative overflow-hidden rounded-3xl bg-[#0F172A] p-6 text-white shadow-lg dark:border dark:border-[#D4AF37]/35 dark:bg-[#0B1222] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#F59E0B]/20 blur-3xl"
        />
        <div className="relative flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#FDE68A]">
              <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
              Khusus Mahasiswa Aktif ITERA
            </span>
            <h2 className="mt-3 font-display text-xl font-extrabold leading-snug sm:text-2xl">
              Mahasiswa ITERA? Yuk gabung jadi kating buat bantu adik kelas SMA-mu!
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
              Login praktis pakai akun Google kampus{" "}
              <strong className="text-[#FDE68A]">@student.itera.ac.id</strong>,
              isi profil singkat &amp; asal sekolahmu dalam 2 menit, dan kamu
              bebas atur kontak mana yang ingin ditampilkan.
            </p>
          </div>

          <Link
            href="/daftar-kating"
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-2xl bg-[#F59E0B] px-5 py-3 text-sm font-extrabold text-[#0F172A] shadow-md transition hover:bg-amber-400 active:scale-[0.98]"
          >
            <UserPlus className="h-4 w-4" />
            Daftar / Kelola Profil Kating
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
