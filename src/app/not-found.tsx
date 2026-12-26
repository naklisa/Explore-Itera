import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <section className="flex min-h-[65vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg dark:border-slate-800 dark:bg-[#0F172A]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F172A] text-[#F59E0B] dark:bg-slate-800">
          <Compass className="h-7 w-7" />
        </div>
        <p className="mt-4 font-display text-xs font-extrabold uppercase tracking-wider text-[#B45309] dark:text-[#F59E0B]">
          Halaman Tidak Ditemukan (404)
        </p>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[#0F172A] dark:text-white">
          Ups, Halaman Ini Belum Tersedia
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Tenang, kamu bisa langsung kembali ke Beranda atau lanjut eksplor 41
          Program Studi S1 ITERA.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-bold text-[#F59E0B] transition hover:bg-slate-800 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-amber-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
          <Link
            href="/prodi"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-bold text-[#0F172A] transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            Lihat 41 Prodi
          </Link>
        </div>
      </div>
    </section>
  );
}
