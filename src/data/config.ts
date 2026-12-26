/**
 * KONFIGURASI UTAMA WEBSITE EXPO KAMPUS SMA — ITERA GOES TO SCHOOL 2027
 * ----------------------------------------------------------------------
 * Cukup edit file ini untuk mengganti:
 * - Nama SMA & info acara
 * - Nomor WhatsApp Kakak Tingkat & pesan otomatisnya
 * - Akun Instagram panitia / alumni
 * - Link Grup WA Calon Maba ITERA
 * Tanpa perlu mengutak-atik komponen UI sama sekali!
 */

export interface NavItem {
  id: string;
  label: string;
  shortLabel: string;
}

export interface HeroStat {
  value: string;
  label: string;
}

export const SITE_CONFIG = {
  // Identitas Acara & Sekolah (Silakan sesuaikan!)
  eventName: "ITERA Goes to School 2027",
  eventBadge: "Expo SMA 2027",
  schoolName: "SMA Negeri 1",
  campusFullName: "Institut Teknologi Sumatera",
  campusShortName: "ITERA",
  tagline: "Kenalan Lebih Dekat, Temukan Prodi Impianmu di Kampus Teknologi Kebanggaan Sumatera!",
  heroSubtitle:
    "Dari teknologi AI, arsitektur & desain, sampai sains luar angkasa — yuk kulik serunya kuliah di ITERA bareng kakak tingkat. Cocok buat kamu yang lagi cari arah setelah lulus SMA!",

  // Metadata SEO
  siteTitle: "ITERA Goes to School 2027 | Profil & Panduan Interaktif Expo SMA",
  siteDescription:
    "Panduan interaktif Institut Teknologi Sumatera (ITERA) untuk siswa kelas 12: Kuis minat prodi, katalog prodi FTI/FTIK/FS, jalur masuk SNBP/SNBT/SMMPTN-Barat, biaya hidup Lampung, dan kontak kakak tingkat.",

  // Statistik Ringkas di Hero Section
  heroStats: [
    { value: "41+", label: "Prodi S1 di 3 Fakultas" },
    { value: "275 Ha", label: "Kampus Hijau & Embung" },
    { value: "Rp 1–1,6 Jt", label: "Estimasi Hidup / Bulan" },
  ] as HeroStat[],

  // Navigasi Cepat ke 5 Fitur Utama
  navItems: [
    { id: "kuis", label: "Kuis Prodi", shortLabel: "Kuis" },
    { id: "prodi", label: "Katalog Prodi", shortLabel: "Prodi" },
    { id: "jalur-masuk", label: "Jalur & Biaya", shortLabel: "Jalur" },
    { id: "vibe-kampus", label: "Vibe Kampus", shortLabel: "Kampus" },
    { id: "tanya-kating", label: "Tanya Kating", shortLabel: "Kating" },
  ] as NavItem[],

  // =========================================================================
  // KONTAK "TANYA KATING" — WAJIB GANTI SEBELUM DEPLOY KE VERCEL!
  // =========================================================================
  tanyaKating: {
    // Gunakan format internasional tanpa "+" atau spasi (contoh: "6281234567890")
    whatsappNumber: "6281234567890",

    // Pesan otomatis saat tombol Chat WA diklik
    whatsappPreFilledMessage:
      "Halo kak, aku dari Expo SMA mau tanya-tanya soal ITERA dong!",

    // Nama/label kontak yang tampil di UI
    whatsappContactName: "Kakak Tingkat Panitia Expo",
    whatsappButtonLabel: "Chat WA Kakak Tingkat",

    // Akun Instagram Panitia / Ikatan Alumni SMA di ITERA
    instagramHandle: "@iteragts.expo2027",
    instagramUrl: "https://instagram.com/iteragts.expo2027",
    instagramDescription: "Update jadwal expo, dokumentasi keseruan booth, & info PMB ITERA.",

    // Link Invite Grup WhatsApp Calon Maba ITERA Khusus Alumni SMA
    mabaGroupName: "Grup WA Calon Maba ITERA 2027",
    mabaGroupUrl: "https://chat.whatsapp.com/GANTI_DENGAN_LINK_GRUP_MABA",
    mabaGroupDescription:
      "Gabung bareng teman se-SMA yang incar ITERA! Bisa diskusi SNBP/SNBT & cari teman kos bareng.",

    // Teks pengantar section Tanya Kating
    sectionBadge: "Fast Response & Ramah",
    sectionTitle: "Masih Kepo atau Galau Pilih Jurusan? Tanya Kating Aja!",
    sectionSubtitle:
      "Nggak usah canggung! Anggap aja ngobrol santai sama kakak kelas sendiri. Mau tanya prodi, tips lolos UTBK, sampai tempat makan enak dekat ITERA — langsung chat aja ya.",
    boothNote:
      "Atau langsung mampir ke Booth ITERA di lokasi Expo hari ini buat ngobrol langsung & konsultasi gratis!",
  },

  // Tautan Resmi ITERA (Referensi Tambahan di Footer)
  officialLinks: {
    pmb: "https://pmb.itera.ac.id",
    website: "https://www.itera.ac.id",
    instagramItera: "https://instagram.com/iteraofficial",
  },
} as const;

/**
 * Helper untuk membentuk URL WhatsApp dengan pesan pre-filled.
 */
export function getWhatsAppUrl(customMessage?: string): string {
  const phone = SITE_CONFIG.tanyaKating.whatsappNumber.replace(/[^0-9]/g, "");
  const message =
    customMessage ?? SITE_CONFIG.tanyaKating.whatsappPreFilledMessage;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
