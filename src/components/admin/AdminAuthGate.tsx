"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Lock,
  LogOut,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { SITE_CONFIG } from "@/data/config";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

interface AdminAuthGateProps {
  status: "unauthenticated" | "forbidden";
  email: string | null;
  supabaseConfigured: boolean;
  superAdminConfigured: boolean;
  authError: string | null;
}

export function AdminAuthGate({
  status,
  email,
  supabaseConfigured,
  superAdminConfigured,
  authError,
}: AdminAuthGateProps) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(() => {
    if (authError === "invalid_domain") {
      return "Hanya akun Google resmi @student.itera.ac.id yang diizinkan masuk.";
    }
    if (authError === "auth_failed") {
      return "Login Google gagal atau dibatalkan. Silakan coba lagi.";
    }
    if (authError === "not_configured") {
      return "Konfigurasi Supabase belum lengkap di server.";
    }
    return null;
  });

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setErrorMsg("Konfigurasi Supabase belum terpasang di environment.");
      return;
    }

    setLoading(true);
    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=/admin`;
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
        setErrorMsg(`Gagal memulai login Google: ${error.message}`);
        setLoading(false);
      }
    } catch {
      setErrorMsg("Terjadi kendala saat menghubungkan ke Google OAuth.");
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    setLoading(true);
    await supabase.auth.signOut();
    window.location.href = "/admin";
  };

  return (
    <section className="py-10 sm:py-16">
      <div className="mx-auto max-w-lg px-4 sm:px-6">
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 transition hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-[#F59E0B] sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-[#0F172A] dark:shadow-black/40">
          <div className="bg-[#0F172A] px-6 py-7 text-white dark:border-b dark:border-slate-800 dark:bg-[#0B1222] sm:px-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={SITE_CONFIG.logoPath}
                  alt="Logo Resmi ITERA"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B]/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#FDE68A]">
                  <Lock className="h-3 w-3" />
                  Area Khusus Pengelola
                </span>
                <h1 className="mt-1 font-display text-xl font-extrabold sm:text-2xl">
                  Panel Admin Explore ITERA
                </h1>
              </div>
            </div>
          </div>

          <div className="space-y-5 p-6 sm:p-8">
            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-rose-300 bg-rose-50 p-3.5 text-xs leading-relaxed text-rose-900 dark:border-rose-800 dark:bg-rose-950/45 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {status === "forbidden" ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3 rounded-2xl border border-rose-300 bg-rose-50/80 p-4 dark:border-rose-800/80 dark:bg-rose-950/35">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                  <div className="text-xs leading-relaxed text-rose-950 dark:text-rose-200 sm:text-sm">
                    <p className="font-extrabold">Akses Ditolak</p>
                    <p className="mt-1">
                      Akun{" "}
                      <strong className="break-all">
                        {email ?? "yang kamu gunakan"}
                      </strong>{" "}
                      tidak terdaftar sebagai Super Admin maupun Admin panitia
                      Explore ITERA.
                    </p>
                  </div>
                </div>

                {!superAdminConfigured && (
                  <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950 dark:border-amber-700/70 dark:bg-amber-950/35 dark:text-amber-200">
                    Catatan setup: Environment variable{" "}
                    <code className="font-bold">SUPER_ADMIN_EMAIL</code> belum
                    diisi di server (<code>.env.local</code> / Vercel).
                  </div>
                )}

                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <Link
                    href="/"
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-extrabold text-[#0F172A] transition hover:bg-slate-100 dark:border-slate-700 dark:bg-[#131C31] dark:text-slate-100 dark:hover:bg-slate-800 sm:text-sm"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Ke Beranda
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loading}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-extrabold text-[#F59E0B] transition hover:bg-slate-800 disabled:opacity-60 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-amber-400 sm:text-sm"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <LogOut className="h-4 w-4" />
                    )}
                    Ganti Akun ITERA
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                  Masuk menggunakan akun Google resmi{" "}
                  <strong className="text-[#0F172A] dark:text-white">
                    @student.itera.ac.id
                  </strong>{" "}
                  yang terdaftar sebagai Super Admin atau Admin panitia.
                </p>

                {!supabaseConfigured && (
                  <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 dark:border-amber-700/70 dark:bg-amber-950/35 dark:text-amber-200">
                    Environment variable Supabase belum dikonfigurasi.
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={loading || !supabaseConfigured}
                  className="inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#0F172A] px-5 py-3 text-sm font-extrabold text-white shadow-lg transition hover:bg-slate-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-amber-400"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Mengarahkan ke Google...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-5 w-5 text-[#F59E0B] dark:text-[#0F172A]" />
                      Masuk dengan Google (@student.itera.ac.id)
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
