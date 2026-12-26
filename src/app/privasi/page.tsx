import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Database, Eye, Lock, ShieldCheck, UserCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Kebijakan privasi penggunaan akun Google (@student.itera.ac.id) dan pengelolaan data profil Kakak Tingkat pada website panduan Explore ITERA.",
};

const POLICY_SECTIONS = [
  {
    icon: UserCheck,
    title: "1. Data yang Kami Kumpulkan",
    points: [
      "Untuk pengunjung umum dan siswa SMA/MA/SMK: website ini dapat diakses tanpa login. Seluruh fitur seperti kuis kecocokan prodi, katalog 41 prodi, kalkulator passing grade, dan checklist berkas diproses langsung di perangkat pengguna tanpa menyimpan data pribadi ke server.",
      "Untuk mahasiswa ITERA yang mendaftar pada Portal Kakak Tingkat (/daftar-kating): kami menggunakan Google OAuth khusus email kampus (@student.itera.ac.id) yang hanya membaca informasi dasar akun (alamat email kampus dan nama tampilan) untuk memverifikasi status mahasiswa ITERA.",
      "Data profil tambahan yang disimpan sepenuhnya bersifat sukarela sesuai isian pengguna: nama lengkap, asal SMA/MA/SMK, program studi, angkatan, tagline singkat, foto profil (opsional), serta kontak WhatsApp dan/atau username Instagram pilihan.",
    ],
  },
  {
    icon: Eye,
    title: "2. Penggunaan & Visibilitas Publik Data",
    points: [
      "Alamat email @student.itera.ac.id digunakan khusus untuk autentikasi, verifikasi domain mahasiswa ITERA, serta otorisasi kepemilikan profil. Alamat email tidak ditampilkan secara publik di kartu direktori kating.",
      "Informasi profil yang diisi (nama, asal sekolah, prodi, angkatan, tagline, foto profil, serta kontak WhatsApp/Instagram yang dicantumkan) ditampilkan pada halaman Direktori Tanya Kating (/tanya-kating) agar calon mahasiswa baru dapat menghubungi kakak tingkat yang relevan.",
      "Kami tidak pernah menjual, menyewakan, atau membagikan data pengguna kepada pihak ketiga untuk keperluan iklan maupun komersial.",
    ],
  },
  {
    icon: Lock,
    title: "3. Kontrol Privasi & Hak Pengguna",
    points: [
      "Kakak tingkat memegang kendali penuh atas profilnya. Kamu dapat masuk kembali ke /daftar-kating kapan saja untuk memperbarui data, mengganti atau menghapus foto profil, maupun memilih hanya menampilkan Instagram tanpa nomor WhatsApp.",
      "Tersedia tombol toggle visibilitas profil untuk menyembunyikan kartu profilmu dari halaman publik /tanya-kating seketika kapan pun diinginkan.",
    ],
  },
  {
    icon: Database,
    title: "4. Penyimpanan & Keamanan",
    points: [
      "Data profil kating, daftar sekolah, serta berkas gambar (foto profil & logo sekolah) disimpan secara aman menggunakan infrastruktur Supabase yang dilindungi kebijakan Row Level Security (RLS).",
      "Hanya pemilik akun terverifikasi @student.itera.ac.id terkait yang dapat membuat, mengubah, atau menghapus data profil miliknya sendiri.",
    ],
  },
];

export default function PrivasiPage() {
  return (
    <section className="py-8 sm:py-12">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 transition hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-[#F59E0B] sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-200/40 dark:border-slate-800 dark:bg-[#0F172A] dark:shadow-black/30">
          {/* Header */}
          <div className="bg-[#0F172A] px-6 py-8 text-white dark:border-b dark:border-slate-800 dark:bg-[#0B1222] sm:px-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-3 py-1 text-xs font-bold text-[#FDE68A]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#F59E0B]" />
              Kebijakan Privasi • Explore ITERA
            </span>
            <h1 className="mt-4 font-display text-2xl font-extrabold leading-tight sm:text-3xl">
              Kebijakan Privasi &amp; Penggunaan Data
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
              Halaman ini menjelaskan bagaimana website panduan edukasi{" "}
              <strong className="text-white">Explore ITERA</strong>{" "}
              (ITERA Goes to School 2027) mengumpulkan, menggunakan, dan
              melindungi data pengunjung serta mahasiswa ITERA yang bergabung di
              Direktori Kakak Tingkat.
            </p>
          </div>

          {/* Body */}
          <div className="space-y-6 p-6 sm:p-8">
            {POLICY_SECTIONS.map((section) => {
              const Icon = section.icon;
              return (
                <article
                  key={section.title}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#131C31]"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] text-[#F59E0B] dark:bg-slate-800">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h2 className="font-display text-base font-extrabold text-[#0F172A] dark:text-white">
                      {section.title}
                    </h2>
                  </div>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                    {section.points.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}

            {/* Contact / Deletion Request */}
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 dark:border-amber-900/60 dark:bg-amber-950/25">
              <h2 className="font-display text-sm font-extrabold text-[#0F172A] dark:text-white sm:text-base">
                5. Pertanyaan &amp; Permintaan Penghapusan Data
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300 sm:text-sm">
                Jika kamu memiliki pertanyaan mengenai kebijakan privasi ini
                atau ingin mengajukan penghapusan akun serta data profil secara
                permanen, silakan kelola profil langsung di{" "}
                <Link
                  href="/daftar-kating"
                  className="font-bold text-[#B45309] underline dark:text-[#F59E0B]"
                >
                  Portal Daftar Kating
                </Link>{" "}
                atau hubungi panitia melalui halaman{" "}
                <Link
                  href="/tanya-kating"
                  className="font-bold text-[#B45309] underline dark:text-[#F59E0B]"
                >
                  Tanya Kating
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
