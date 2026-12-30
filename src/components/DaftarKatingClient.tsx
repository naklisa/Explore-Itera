"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Instagram,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { SITE_CONFIG } from "@/data/config";
import { FACULTIES, PRODI_LIST } from "@/data/prodi";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import {
  KATING_ASSETS_BUCKET,
  MAX_UPLOAD_BYTES,
  getInitials,
  normalizeInstagramHandle,
  normalizeWhatsAppNumber,
  slugifyFilename,
  type KatingProfileRecord,
  type SchoolRecord,
} from "@/lib/supabase/types";

const ANGKATAN_OPTIONS = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019];

interface AuthenticatedIteraUser {
  id: string;
  email: string;
  defaultName: string;
}

interface DaftarKatingClientProps {
  isConfigured: boolean;
  initialUser: AuthenticatedIteraUser | null;
  initialProfile: KatingProfileRecord | null;
  initialSchools: SchoolRecord[];
  authError?: string | null;
  registrationEnabled?: boolean;
  isAdminUser?: boolean;
}

export function DaftarKatingClient({
  isConfigured,
  initialUser,
  initialProfile,
  initialSchools,
  authError,
  registrationEnabled = true,
  isAdminUser = false,
}: DaftarKatingClientProps) {
  const [user, setUser] = useState<AuthenticatedIteraUser | null>(initialUser);
  const [schools, setSchools] = useState<SchoolRecord[]>(initialSchools);

  // Auth loading/error states
  const [authLoading, setAuthLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(() => {
    if (authError === "invalid_domain") {
      return "Harus pakai akun Google kampus @student.itera.ac.id ya untuk daftar jadi kating.";
    }
    if (authError === "auth_failed") {
      return "Proses login Google gagal atau dibatalkan. Silakan coba masuk kembali.";
    }
    if (authError === "not_configured") {
      return "Konfigurasi Supabase belum terpasang di server.";
    }
    return null;
  });

  // Main profile form states
  const [fullName, setFullName] = useState(
    initialProfile?.full_name ?? initialUser?.defaultName ?? ""
  );
  const [schoolId, setSchoolId] = useState(initialProfile?.school_id ?? "");
  const [prodiId, setProdiId] = useState(
    initialProfile?.prodi_id ?? PRODI_LIST[0]?.id ?? "teknik-informatika"
  );
  const [angkatan, setAngkatan] = useState<number>(
    initialProfile?.angkatan ?? 2024
  );
  const [tagline, setTagline] = useState(initialProfile?.tagline ?? "");
  const [whatsapp, setWhatsapp] = useState(initialProfile?.whatsapp ?? "");
  const [instagram, setInstagram] = useState(initialProfile?.instagram ?? "");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    initialProfile?.avatar_url ?? null
  );
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    initialProfile?.avatar_url ?? null
  );
  const [isActive, setIsActive] = useState<boolean>(
    initialProfile?.is_active ?? true
  );

  // Add new school inline panel states
  const [showAddSchool, setShowAddSchool] = useState(false);
  const [newSchoolName, setNewSchoolName] = useState("");
  const [newSchoolCity, setNewSchoolCity] = useState("");
  const [newSchoolLogoFile, setNewSchoolLogoFile] = useState<File | null>(null);
  const [newSchoolLogoPreview, setNewSchoolLogoPreview] = useState<string | null>(
    null
  );
  const [addingSchool, setAddingSchool] = useState(false);
  const [schoolFeedback, setSchoolFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  // Form submit states
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [hasExistingProfile, setHasExistingProfile] = useState(
    Boolean(initialProfile)
  );

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const schoolLogoInputRef = useRef<HTMLInputElement | null>(null);

  const groupedProdi = useMemo(() => {
    return (["FTI", "FTIK", "FS"] as const).map((code) => ({
      code,
      facultyName: FACULTIES[code].name,
      items: PRODI_LIST.filter((p) => p.faculty === code),
    }));
  }, []);

  const handleGoogleLogin = async () => {
    setLoginError(null);
    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setLoginError(
        "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY terlebih dahulu."
      );
      return;
    }

    setAuthLoading(true);
    try {
      const redirectTo = `${window.location.origin}/auth/callback`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams: {
            hd: "student.itera.ac.id",
            prompt: "select_account",
          },
        },
      });
      if (error) {
        setLoginError(`Gagal memulai login Google: ${error.message}`);
        setAuthLoading(false);
      }
    } catch {
      setLoginError("Terjadi kendala saat menghubungkan ke Google OAuth.");
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    setLogoutLoading(true);
    await supabase.auth.signOut();
    setUser(null);
    setSaveSuccess(false);
    setLogoutLoading(false);
  };

  const validateImageFile = (file: File): string | null => {
    if (!file.type.startsWith("image/")) {
      return "File harus berupa gambar (JPG, PNG, atau WebP).";
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return "Ukuran gambar maksimal 1 MB. Kompres atau pilih foto lain.";
    }
    return null;
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      setFormError(err);
      e.target.value = "";
      return;
    }
    setFormError(null);
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleClearAvatar = () => {
    setAvatarFile(null);
    setAvatarPreview(null);
    setAvatarUrl(null);
    if (avatarInputRef.current) {
      avatarInputRef.current.value = "";
    }
  };

  const handleSchoolLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      setSchoolFeedback({ type: "error", message: err });
      e.target.value = "";
      return;
    }
    setSchoolFeedback(null);
    setNewSchoolLogoFile(file);
    setNewSchoolLogoPreview(URL.createObjectURL(file));
  };

  const handleCreateSchool = async () => {
    setSchoolFeedback(null);
    const trimmedName = newSchoolName.trim();
    const trimmedCity = newSchoolCity.trim();

    if (trimmedName.length < 3) {
      setSchoolFeedback({
        type: "error",
        message: "Nama sekolah minimal 3 karakter (contoh: SMAN 1 Bandar Lampung).",
      });
      return;
    }

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setSchoolFeedback({
        type: "error",
        message: "Koneksi Supabase belum tersedia.",
      });
      return;
    }

    setAddingSchool(true);
    try {
      let uploadedLogoUrl: string | null = null;

      if (newSchoolLogoFile) {
        const ext =
          newSchoolLogoFile.name.split(".").pop()?.toLowerCase() || "png";
        const filePath = `schools/${slugifyFilename(trimmedName)}-${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from(KATING_ASSETS_BUCKET)
          .upload(filePath, newSchoolLogoFile, {
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`Gagal mengunggah logo sekolah: ${uploadError.message}`);
        }

        const { data: pubData } = supabase.storage
          .from(KATING_ASSETS_BUCKET)
          .getPublicUrl(filePath);
        uploadedLogoUrl = pubData.publicUrl;
      }

      const { data: inserted, error: insertError } = await supabase
        .from("schools")
        .insert({
          name: trimmedName,
          city: trimmedCity || null,
          logo_url: uploadedLogoUrl,
        })
        .select("id, name, city, logo_url, created_at")
        .single();

      if (insertError) {
        // Jika sekolah sudah ada (unique constraint violation), langsung pilih yang sudah ada
        if (insertError.code === "23505") {
          const { data: existing } = await supabase
            .from("schools")
            .select("id, name, city, logo_url, created_at")
            .ilike("name", trimmedName)
            .maybeSingle();

          if (existing) {
            const record = existing as SchoolRecord;
            setSchools((prev) =>
              prev.some((s) => s.id === record.id)
                ? prev
                : [...prev, record].sort((a, b) =>
                    a.name.localeCompare(b.name, "id")
                  )
            );
            setSchoolId(record.id);
            setShowAddSchool(false);
            setNewSchoolName("");
            setNewSchoolCity("");
            setNewSchoolLogoFile(null);
            setNewSchoolLogoPreview(null);
            setSchoolFeedback({
              type: "success",
              message: `${record.name} sudah terdaftar dan otomatis dipilih.`,
            });
            return;
          }
        }
        throw new Error(insertError.message);
      }

      const newSchool = inserted as SchoolRecord;
      setSchools((prev) =>
        [...prev, newSchool].sort((a, b) => a.name.localeCompare(b.name, "id"))
      );
      setSchoolId(newSchool.id);
      setShowAddSchool(false);
      setNewSchoolName("");
      setNewSchoolCity("");
      setNewSchoolLogoFile(null);
      setNewSchoolLogoPreview(null);
      if (schoolLogoInputRef.current) {
        schoolLogoInputRef.current.value = "";
      }
      setSchoolFeedback({
        type: "success",
        message: `${newSchool.name} berhasil ditambahkan dan dipilih!`,
      });
    } catch (err) {
      setSchoolFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Gagal menambahkan sekolah baru.",
      });
    } finally {
      setAddingSchool(false);
    }
  };

  const handleSubmitProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaveSuccess(false);

    if (!user) {
      setFormError("Sesi login tidak ditemukan. Silakan masuk kembali.");
      return;
    }

    const trimmedName = fullName.trim();
    const trimmedTagline = tagline.trim();
    const normalizedWa = normalizeWhatsAppNumber(whatsapp);
    const normalizedIg = normalizeInstagramHandle(instagram);

    if (trimmedName.length < 2) {
      setFormError("Nama lengkap wajib diisi (minimal 2 karakter).");
      return;
    }
    if (!schoolId) {
      setFormError(
        "Pilih asal SMA/MA/SMK kamu dari daftar, atau tambahkan sekolah baru terlebih dahulu."
      );
      return;
    }
    if (!prodiId) {
      setFormError("Pilih Program Studi kamu di ITERA.");
      return;
    }
    if (!trimmedTagline || trimmedTagline.length > 100) {
      setFormError("Tagline wajib diisi (maksimal 100 karakter).");
      return;
    }
    if (!normalizedWa && !normalizedIg) {
      setFormError(
        "Isi minimal salah satu kontak (Nomor WhatsApp atau Username Instagram) agar siswa SMA bisa menghubungimu."
      );
      return;
    }
    if (whatsapp.trim() && (!normalizedWa || normalizedWa.length < 10 || normalizedWa.length > 15)) {
      setFormError(
        "Format nomor WhatsApp tidak valid. Gunakan format seperti 081234567890 atau 6281234567890."
      );
      return;
    }

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setFormError("Konfigurasi Supabase tidak ditemukan.");
      return;
    }

    setSaving(true);
    try {
      let finalAvatarUrl = avatarUrl;

      if (avatarFile) {
        const ext = avatarFile.name.split(".").pop()?.toLowerCase() || "jpg";
        const avatarPath = `avatars/${user.id}-${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from(KATING_ASSETS_BUCKET)
          .upload(avatarPath, avatarFile, {
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`Gagal mengunggah foto profil: ${uploadError.message}`);
        }

        const { data: pubData } = supabase.storage
          .from(KATING_ASSETS_BUCKET)
          .getPublicUrl(avatarPath);
        finalAvatarUrl = pubData.publicUrl;
      }

      const payload = {
        id: user.id,
        email: user.email,
        full_name: trimmedName,
        school_id: schoolId,
        prodi_id: prodiId,
        angkatan: Number(angkatan),
        tagline: trimmedTagline,
        whatsapp: normalizedWa,
        instagram: normalizedIg ? normalizedIg.handle : null,
        avatar_url: finalAvatarUrl,
        is_active: isActive,
        updated_at: new Date().toISOString(),
      };

      const { error: upsertError } = await supabase
        .from("kating_profiles")
        .upsert(payload, { onConflict: "id" });

      if (upsertError) {
        throw new Error(upsertError.message);
      }

      setAvatarUrl(finalAvatarUrl);
      setAvatarFile(null);
      setHasExistingProfile(true);
      setSaveSuccess(true);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan profil kating. Silakan coba lagi."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="py-6 sm:py-12">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        {/* Back Link */}
        <Link
          href="/tanya-kating"
          className="mb-5 inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 transition hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-[#F59E0B] sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Direktori Tanya Kating
        </Link>

        {/* STATE 1: BELUM LOGIN */}
        {!user ? (
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-[#0F172A] dark:shadow-black/30">
            {/* Dark Navy Top Header */}
            <div className="bg-[#0F172A] px-6 py-8 text-white dark:border-b dark:border-slate-800 dark:bg-[#0B1222] sm:px-8">
              <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={SITE_CONFIG.logoPath}
                  alt="Logo Resmi ITERA"
                  className="h-full w-full object-contain"
                />
              </div>
              <h1 className="mt-4 font-display text-2xl font-extrabold leading-tight sm:text-3xl">
                Daftar Sebagai Kakak Tingkat Expo ITERA
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Bantu siswa kelas 12 — terutama adik kelas dari SMA asalmu —
                mengenal jurusan, tips jalur masuk, dan kehidupan kuliah di
                Institut Teknologi Sumatera.
              </p>
            </div>

            <div className="space-y-6 p-6 sm:p-8">
              {/* Alert Domain / Auth Error */}
              {loginError && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-xs leading-relaxed text-rose-900 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200 sm:text-sm"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                  <div>
                    <p className="font-bold">Verifikasi Akun Gagal</p>
                    <p className="mt-0.5">{loginError}</p>
                  </div>
                </div>
              )}

              {!isConfigured && (
                <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-800 dark:bg-amber-950/35 dark:text-amber-200">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-[#F59E0B]" />
                  <p>
                    Environment variable Supabase belum diisi (
                    <code>NEXT_PUBLIC_SUPABASE_URL</code> &amp;{" "}
                    <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>). Lengkapi env
                    tersebut agar login Google kampus aktif.
                  </p>
                </div>
              )}

              {/* Manfaat Bergabung */}
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  {
                    icon: Users,
                    title: "Bantu Adik Kelas",
                    desc: "Profilmu muncul berdasarkan asal SMA agar adik kelas mudah menemukanmu.",
                  },
                  {
                    icon: Lock,
                    title: "Kontrol Privasi Penuh",
                    desc: "Bebas pilih tampilkan WA saja, IG saja, atau nonaktifkan profil kapan saja.",
                  },
                  {
                    icon: GraduationCap,
                    title: "Terverifikasi Kampus",
                    desc: "Hanya mahasiswa aktif beremail @student.itera.ac.id yang bisa mendaftar.",
                  },
                ].map((benefit) => {
                  const Icon = benefit.icon;
                  return (
                    <div
                      key={benefit.title}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#131C31]"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F172A] text-[#F59E0B] dark:bg-slate-800">
                        <Icon className="h-4 w-4" />
                      </div>
                      <h2 className="mt-3 font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                        {benefit.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {benefit.desc}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Primary Google OAuth Button */}
              <div className="space-y-3 border-t border-slate-100 pt-5 dark:border-slate-800">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={authLoading || !isConfigured}
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-3 rounded-2xl bg-[#0F172A] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:bg-slate-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-amber-400 sm:text-base"
                >
                  {authLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Mengarahkan ke Google...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-5 w-5 text-[#F59E0B] dark:text-[#0F172A]" />
                      Masuk dengan Google (@student.itera.ac.id)
                    </>
                  )}
                </button>
                <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                  Pastikan kamu memilih akun Google ITERA berakhiran{" "}
                  <strong className="text-[#0F172A] dark:text-slate-200">
                    @student.itera.ac.id
                  </strong>
                  . Akun Gmail pribadi akan ditolak otomatis.
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* STATE 2: SUDAH LOGIN & TERVERIFIKASI @student.itera.ac.id */
          <div className="space-y-6">
            {/* Verified Email Status Header */}
            <div className="flex flex-col justify-between gap-4 rounded-3xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-800/70 dark:bg-emerald-950/30 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                  <BadgeCheck className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    Mahasiswa ITERA Terverifikasi
                  </p>
                  <p className="truncate font-display text-sm font-extrabold text-[#0F172A] dark:text-white sm:text-base">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isAdminUser && (
                  <Link
                    href="/admin"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-extrabold text-[#F59E0B] shadow-xs transition hover:bg-slate-800 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-amber-400"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Panel Admin
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={logoutLoading}
                  className="inline-flex min-h-[40px] w-fit items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-rose-700 dark:hover:text-rose-300"
                >
                  {logoutLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <LogOut className="h-4 w-4" />
                  )}
                  Logout
                </button>
              </div>
            </div>

            {!registrationEnabled && !hasExistingProfile ? (
              <div className="rounded-3xl border border-amber-300 bg-amber-50/80 p-6 text-center dark:border-amber-700/60 dark:bg-amber-950/30 sm:p-8">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-700 dark:text-[#F59E0B]">
                  <Lock className="h-6 w-6" />
                </div>
                <h1 className="mt-3 font-display text-xl font-extrabold text-[#0F172A] dark:text-white">
                  Pendaftaran Kating Baru Sedang Ditutup Sementara
                </h1>
                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                  Panitia sedang menutup pendaftaran profil Kakak Tingkat baru
                  untuk sementara waktu. Kating yang sudah terdaftar sebelumnya
                  tetap dapat memperbarui datanya.
                </p>
                <Link
                  href="/tanya-kating"
                  className="mt-5 inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0F172A] px-5 py-2 text-xs font-extrabold text-[#F59E0B] hover:bg-slate-800 dark:bg-[#F59E0B] dark:text-[#0F172A]"
                >
                  Lihat Direktori Tanya Kating
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
            /* Form Card */
            <form
              onSubmit={handleSubmitProfile}
              className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/40 dark:border-slate-800 dark:bg-[#0F172A] dark:shadow-black/30"
            >
              <div className="border-b border-slate-100 bg-slate-50 px-6 py-5 dark:border-slate-800 dark:bg-[#0B1222] sm:px-8">
                <h1 className="font-display text-xl font-extrabold text-[#0F172A] dark:text-white sm:text-2xl">
                  {hasExistingProfile
                    ? "Edit Profil Kakak Tingkat"
                    : "Lengkapi Profil Kakak Tingkat"}
                </h1>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
                  Data di bawah ini akan membentuk kartu profilmu pada direktori
                  Tanya Kating per asal sekolah.
                </p>
              </div>

              <div className="space-y-6 p-6 sm:p-8">
                {/* Success Alert */}
                {saveSuccess && (
                  <div
                    role="status"
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950/40 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <div className="text-xs text-emerald-950 dark:text-emerald-100 sm:text-sm">
                        <p className="font-extrabold">
                          Profil Kating Berhasil Disimpan!
                        </p>
                        <p className="mt-0.5 text-emerald-800 dark:text-emerald-300">
                          {isActive
                            ? "Kartu profilmu sekarang sudah tampil di halaman Tanya Kating."
                            : "Profil tersimpan dalam mode tersembunyi (tidak tampil di publik)."}
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/tanya-kating"
                      className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                    >
                      Lihat di Tanya Kating
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}

                {/* Form Error Alert */}
                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-xs text-rose-900 dark:border-rose-800 dark:bg-rose-950/45 dark:text-rose-200 sm:text-sm"
                  >
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                    <p className="font-semibold">{formError}</p>
                  </div>
                )}

                {/* 8. Foto Profil Upload */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Foto Profil (Opsional • Maks. 1 MB)
                  </label>
                  <div className="mt-2.5 flex flex-wrap items-center gap-4">
                    {avatarPreview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={avatarPreview}
                        alt="Preview foto profil"
                        className="h-16 w-16 rounded-2xl border border-slate-200 object-cover dark:border-slate-700"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0F172A] font-display text-lg font-extrabold text-[#F59E0B] dark:bg-slate-800">
                        {getInitials(fullName || user.email)}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={avatarInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleAvatarChange}
                        className="hidden"
                        id="kating-avatar-input"
                      />
                      <label
                        htmlFor="kating-avatar-input"
                        className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-[#0F172A] transition hover:border-[#0F172A] hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-[#F59E0B] dark:hover:bg-slate-700"
                      >
                        <Camera className="h-4 w-4 text-[#D4AF37]" />
                        {avatarPreview ? "Ganti Foto" : "Upload Foto"}
                      </label>

                      {avatarPreview && (
                        <button
                          type="button"
                          onClick={handleClearAvatar}
                          className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Hapus
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* 1. Nama Lengkap */}
                <div>
                  <label
                    htmlFor="kating-full-name"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                  >
                    Nama Lengkap <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="kating-full-name"
                    type="text"
                    required
                    maxLength={80}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0F172A] focus:bg-white focus:outline-none focus:ring-4 focus:ring-amber-400/20 dark:border-slate-700 dark:bg-[#090F1E] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#F59E0B] dark:focus:bg-[#0B1222]"
                  />
                </div>

                {/* 2. Asal SMA/MA/SMK + Tambah Sekolah Baru */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="kating-school"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                    >
                      Asal SMA / MA / SMK <span className="text-rose-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddSchool((prev) => !prev);
                        setSchoolFeedback(null);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#B45309] hover:underline dark:text-[#F59E0B]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {showAddSchool
                        ? "Batal tambah sekolah"
                        : "Sekolahku belum ada? Tambah Sekolah Baru"}
                    </button>
                  </div>

                  <select
                    id="kating-school"
                    required={!showAddSchool}
                    value={schoolId}
                    onChange={(e) => setSchoolId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-[#0F172A] focus:border-[#0F172A] focus:bg-white focus:outline-none focus:ring-4 focus:ring-amber-400/20 dark:border-slate-700 dark:bg-[#090F1E] dark:text-white dark:focus:border-[#F59E0B] dark:focus:bg-[#0B1222]"
                  >
                    <option
                      value=""
                      className="bg-white text-[#0F172A] dark:bg-[#0F172A] dark:text-slate-100"
                    >
                      -- Pilih Asal Sekolahmu --
                    </option>
                    {schools.map((school) => (
                      <option
                        key={school.id}
                        value={school.id}
                        className="bg-white text-[#0F172A] dark:bg-[#0F172A] dark:text-slate-100"
                      >
                        {school.name}
                        {school.city ? ` (${school.city})` : ""}
                      </option>
                    ))}
                  </select>

                  {schoolFeedback && !showAddSchool && (
                    <p
                      className={`text-xs font-semibold ${
                        schoolFeedback.type === "success"
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {schoolFeedback.message}
                    </p>
                  )}

                  {/* Expandable Tambah Sekolah Baru */}
                  {showAddSchool && (
                    <div className="space-y-3.5 rounded-2xl border border-amber-300/80 bg-amber-50/50 p-4 dark:border-amber-800/70 dark:bg-amber-950/20">
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-amber-950 dark:text-amber-200">
                        <Building2 className="h-4 w-4 text-[#D4AF37]" />
                        Tambah Sekolah Baru ke Direktori
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="new-school-name"
                            className="block text-[11px] font-bold text-slate-700 dark:text-slate-300"
                          >
                            Nama Lengkap Sekolah{" "}
                            <span className="text-rose-500">*</span>
                          </label>
                          <input
                            id="new-school-name"
                            type="text"
                            value={newSchoolName}
                            onChange={(e) => setNewSchoolName(e.target.value)}
                            placeholder="Contoh: SMAN 1 Bandar Lampung"
                            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0F172A] focus:outline-none dark:border-slate-700 dark:bg-[#090F1E] dark:text-white"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="new-school-city"
                            className="block text-[11px] font-bold text-slate-700 dark:text-slate-300"
                          >
                            Kota / Kabupaten (Opsional)
                          </label>
                          <input
                            id="new-school-city"
                            type="text"
                            value={newSchoolCity}
                            onChange={(e) => setNewSchoolCity(e.target.value)}
                            placeholder="Contoh: Bandar Lampung"
                            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0F172A] focus:outline-none dark:border-slate-700 dark:bg-[#090F1E] dark:text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                          Logo SMA (Opsional • PNG/JPG/WebP maks. 1 MB)
                        </label>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3">
                          {newSchoolLogoPreview && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={newSchoolLogoPreview}
                              alt="Preview logo sekolah"
                              className="h-10 w-10 rounded-xl border border-slate-200 bg-white object-contain p-1"
                            />
                          )}
                          <input
                            ref={schoolLogoInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={handleSchoolLogoChange}
                            className="hidden"
                            id="new-school-logo-input"
                          />
                          <label
                            htmlFor="new-school-logo-input"
                            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#0F172A] hover:border-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                          >
                            <Upload className="h-3.5 w-3.5 text-[#D4AF37]" />
                            {newSchoolLogoFile
                              ? newSchoolLogoFile.name
                              : "Pilih File Logo SMA"}
                          </label>
                        </div>
                      </div>

                      {schoolFeedback && (
                        <p
                          className={`text-xs font-semibold ${
                            schoolFeedback.type === "success"
                              ? "text-emerald-700 dark:text-emerald-400"
                              : "text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {schoolFeedback.message}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={handleCreateSchool}
                        disabled={addingSchool}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-[#F59E0B] transition hover:bg-slate-800 disabled:opacity-50 dark:bg-[#F59E0B] dark:text-[#0F172A]"
                      >
                        {addingSchool ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Menyimpan Sekolah...
                          </>
                        ) : (
                          <>
                            <Plus className="h-4 w-4" />
                            Simpan &amp; Pilih Sekolah Ini
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* 3. Program Studi & 4. Angkatan */}
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="kating-prodi"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                    >
                      Program Studi di ITERA{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <select
                      id="kating-prodi"
                      required
                      value={prodiId}
                      onChange={(e) => setProdiId(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-[#0F172A] focus:border-[#0F172A] focus:bg-white focus:outline-none focus:ring-4 focus:ring-amber-400/20 dark:border-slate-700 dark:bg-[#090F1E] dark:text-white dark:focus:border-[#F59E0B] dark:focus:bg-[#0B1222]"
                    >
                      {groupedProdi.map((group) => (
                        <optgroup
                          key={group.code}
                          label={`${group.code} — ${group.facultyName}`}
                          className="bg-slate-100 font-bold text-[#0F172A] dark:bg-[#0B1222] dark:text-[#F59E0B]"
                        >
                          {group.items.map((p) => (
                            <option
                              key={p.id}
                              value={p.id}
                              className="bg-white font-normal text-[#0F172A] dark:bg-[#0F172A] dark:text-slate-100"
                            >
                              {p.name}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="kating-angkatan"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                    >
                      Angkatan <span className="text-rose-500">*</span>
                    </label>
                    <select
                      id="kating-angkatan"
                      required
                      value={angkatan}
                      onChange={(e) => setAngkatan(Number(e.target.value))}
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-[#0F172A] focus:border-[#0F172A] focus:bg-white focus:outline-none focus:ring-4 focus:ring-amber-400/20 dark:border-slate-700 dark:bg-[#090F1E] dark:text-white dark:focus:border-[#F59E0B] dark:focus:bg-[#0B1222]"
                    >
                      {ANGKATAN_OPTIONS.map((year) => (
                        <option
                          key={year}
                          value={year}
                          className="bg-white text-[#0F172A] dark:bg-[#0F172A] dark:text-slate-100"
                        >
                          {year}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 5. Tagline / Topik yang Bisa Ditanyakan */}
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="kating-tagline"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                    >
                      Tagline / Topik yang Bisa Ditanyakan{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <span
                      className={`text-xs font-bold ${
                        tagline.length > 90
                          ? "text-amber-600 dark:text-[#F59E0B]"
                          : "text-slate-400"
                      }`}
                    >
                      {tagline.length}/100
                    </span>
                  </div>
                  <input
                    id="kating-tagline"
                    type="text"
                    required
                    maxLength={100}
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="Contoh: Bisa tanya soal SNBT, ngoding, & kosan Airan"
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0F172A] focus:bg-white focus:outline-none focus:ring-4 focus:ring-amber-400/20 dark:border-slate-700 dark:bg-[#090F1E] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#F59E0B] dark:focus:bg-[#0B1222]"
                  />
                </div>

                {/* 6. WhatsApp & 7. Instagram */}
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#131C31]">
                  <p className="text-xs font-bold text-[#0F172A] dark:text-white">
                    Kontak Publik (Isi minimal salah satu: WhatsApp atau Instagram)
                  </p>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="kating-whatsapp"
                        className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        Nomor WhatsApp (Opsional)
                      </label>
                      <input
                        id="kating-whatsapp"
                        type="tel"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="Contoh: 081234567890"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0F172A] focus:outline-none dark:border-slate-700 dark:bg-[#090F1E] dark:text-white"
                      />
                      <p className="mt-1.5 text-[11px] leading-snug text-amber-800 dark:text-amber-300">
                        Catatan privasi: nomor WhatsApp ini akan tampil publik
                        di halaman Tanya Kating. Kosongkan jika lebih nyaman
                        dihubungi lewat Instagram saja.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="kating-instagram"
                        className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"
                      >
                        <Instagram className="h-3.5 w-3.5 text-pink-600 dark:text-pink-400" />
                        Username Instagram (Opsional)
                      </label>
                      <input
                        id="kating-instagram"
                        type="text"
                        value={instagram}
                        onChange={(e) => setInstagram(e.target.value)}
                        placeholder="Contoh: @username_kamu"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0F172A] focus:outline-none dark:border-slate-700 dark:bg-[#090F1E] dark:text-white"
                      />
                      <p className="mt-1.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                        Akan otomatis ditautkan ke{" "}
                        <code>https://instagram.com/username</code>.
                      </p>
                    </div>
                  </div>
                </div>

                {/* 9. Toggle is_active */}
                <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#131C31]">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#0F172A] dark:bg-slate-800 dark:text-[#F59E0B]">
                      {isActive ? (
                        <Eye className="h-4 w-4" />
                      ) : (
                        <EyeOff className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#0F172A] dark:text-white">
                        Tampilkan profil saya di halaman Tanya Kating
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {isActive
                          ? "Aktif — profilmu dapat dicari dan dilihat oleh calon mahasiswa baru."
                          : "Nonaktif — profilmu disembunyikan sementara dari publik."}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isActive}
                    onClick={() => setIsActive((prev) => !prev)}
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      isActive
                        ? "bg-emerald-600"
                        : "bg-slate-300 dark:bg-slate-700"
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                        isActive ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                {/* Submit Button */}
                <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#0F172A] px-6 py-3 text-sm font-extrabold text-[#F59E0B] shadow-md transition hover:bg-slate-800 active:scale-[0.98] disabled:opacity-50 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-amber-400"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Menyimpan Profil...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        {hasExistingProfile
                          ? "Perbarui Profil Kating"
                          : "Simpan & Terbitkan Profil"}
                      </>
                    )}
                  </button>

                  {hasExistingProfile && (
                    <Link
                      href="/tanya-kating"
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-[#F59E0B]"
                    >
                      Lihat Direktori Tanya Kating
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </div>
            </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
