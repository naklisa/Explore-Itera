/**
 * KONFIGURASI UTAMA WEBSITE PANDUAN EXPO KAMPUS — ITERA GOES TO SCHOOL 2027
 * -------------------------------------------------------------------------
 * Versi universal (dapat dipakai lintas sekolah / umum untuk siswa kelas 12).
 * Cukup edit file ini untuk mengganti kontak WA, Instagram, dan link grup WA
 * tanpa perlu mengutak-atik komponen UI.
 */

export interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  description: string;
}

export interface HeroStat {
  value: string;
  label: string;
}

export const SITE_CONFIG = {
  // Identitas Acara (Universal — tanpa nama sekolah tertentu)
  eventName: "ITERA Goes to School 2027",
  eventBadge: "Expo Kampus 2027",
  campusFullName: "Institut Teknologi Sumatera",
  campusShortName: "ITERA",
  logoPath: "/images/logo-itera.png",
  accreditationInstitution: {
    grade: "Baik Sekali",
    sk: "SK BAN-PT No. 2795/SK/BAN-PT/Ak/PT/X/2025",
    validUntil: "Berlaku 7 Okt 2025 – 7 Okt 2030",
  },
  tagline:
    "Kenalan Lebih Dekat dengan 41 Program Studi S1 di Kampus Teknologi Kebanggaan Sumatera.",
  heroSubtitle:
    "Dari rekayasa industri, infrastruktur modern, desain visual, hingga sains data dan antariksa — eksplor panduan lengkap masuk ITERA yang dirancang khusus untuk siswa SMA/MA/SMK Kurikulum Merdeka.",

  // Metadata SEO
  siteTitle: "ITERA Goes to School 2027 | Profil & Panduan Interaktif Maba",
  siteDescription:
    "Panduan interaktif Institut Teknologi Sumatera (ITERA): Kuis 18 pertanyaan berbasis Kurikulum Merdeka, katalog 41 Prodi S1 + akreditasi terbaru, peta keketatan & estimasi skor UTBK, syarat berkas PMB, biaya hidup Lampung, dan kontak kakak tingkat.",

  // Statistik Ringkas di Beranda
  heroStats: [
    { value: "41 Prodi", label: "Program Studi S1 (3 Fakultas)" },
    { value: "Baik Sekali", label: "Akreditasi Institusi BAN-PT" },
    { value: "275 Ha", label: "Kampus Hijau & 6 Embung" },
    { value: "Rp 1,1–1,7 Jt", label: "Estimasi Hidup / Bulan" },
  ] as HeroStat[],

  // Navigasi Multi-Page (Setiap item membuka halaman terpisah)
  navItems: [
    {
      href: "/",
      label: "Beranda",
      shortLabel: "Beranda",
      description: "Ringkasan profil ITERA, fakta kunci, dan akses cepat ke seluruh fitur.",
    },
    {
      href: "/kuis",
      label: "Kuis Prodi",
      shortLabel: "Kuis",
      description: "18 pertanyaan berbasis Kurikulum Merdeka untuk menemukan 3 prodi ITERA paling cocok.",
    },
    {
      href: "/prodi",
      label: "41 Prodi S1",
      shortLabel: "Prodi",
      description: "Katalog lengkap 41 prodi FTI, FTIK, dan FS lengkap dengan akreditasi dan syarat buta warna.",
    },
    {
      href: "/passing-grade",
      label: "Passing Grade",
      shortLabel: "Keketatan",
      description: "Daya tampung SNBT, peta keketatan prodi, estimasi target skor UTBK, dan simulator skor.",
    },
    {
      href: "/jalur-masuk",
      label: "Jalur & Berkas",
      shortLabel: "Jalur",
      description: "Panduan SNBP, SNBT, SMMPTN-Barat, USMPK, checklist berkas PMB, beasiswa, dan biaya hidup.",
    },
    {
      href: "/kampus",
      label: "Vibe Kampus",
      shortLabel: "Kampus",
      description: "Galeri spot ikonik ITERA serta kartu interaktif Myth vs Fact kehidupan kuliah.",
    },
    {
      href: "/tanya-kating",
      label: "Tanya Kating",
      shortLabel: "Kating",
      description: "Hubungi langsung kakak tingkat via WhatsApp, Instagram, atau grup calon mahasiswa baru.",
    },
  ] as NavItem[],

  // =========================================================================
  // KONTAK "TANYA KATING" — WAJIB GANTI SEBELUM DEPLOY FINAL!
  // =========================================================================
  tanyaKating: {
    // Gunakan format internasional tanpa "+" atau spasi (contoh: "6281234567890")
    whatsappNumber: "6281234567890",

    // Pesan otomatis saat tombol Chat WA diklik
    whatsappPreFilledMessage:
      "Halo kak, aku dari pengunjung website Expo Kampus 2027 mau tanya-tanya soal ITERA dong!",

    whatsappContactName: "Kakak Tingkat Panitia ITERA Goes to School",
    whatsappButtonLabel: "Chat WA Kakak Tingkat",

    // Akun Instagram Panitia
    instagramHandle: "@iteragts.2027",
    instagramUrl: "https://instagram.com/iteragts.2027",
    instagramDescription:
      "Update info PMB ITERA, dokumentasi kegiatan kampus, dan jadwal sosialisasi terbaru.",

    // Link Invite Grup WhatsApp Calon Maba ITERA (Umum / Lintas Sekolah)
    mabaGroupName: "Grup WA Calon Maba ITERA 2027",
    mabaGroupUrl: "https://chat.whatsapp.com/GANTI_DENGAN_LINK_GRUP_MABA",
    mabaGroupDescription:
      "Komunitas diskusi calon mahasiswa baru ITERA 2027 lintas sekolah. Bisa bahas SNBP, UTBK, sampai cari info kos bareng.",

    sectionBadge: "Fast Response & Ramah",
    sectionTitle: "Masih Bingung Pilih Prodi atau Persiapan Berkas? Tanya Kating Aja",
    sectionSubtitle:
      "Tidak perlu canggung — anggap saja ngobrol santai bareng kakak tingkat. Mau tanya detail mata kuliah, tips lolos SNBP/SNBT, sampai rekomendasi kosan di sekitar ITERA, langsung chat saja.",
    boothNote:
      "Kamu juga bisa langsung berdiskusi dengan tim di booth ITERA selama acara Expo berlangsung untuk konsultasi jurusan gratis.",
  },

  // Tautan Resmi ITERA & SNPMB
  officialLinks: {
    pmb: "https://pmb.itera.ac.id",
    dim: "https://dim.itera.ac.id",
    penjamu: "https://penjamu.itera.ac.id",
    website: "https://www.itera.ac.id",
    instagramItera: "https://instagram.com/iteraofficial",
    sidataSnpmb: "https://sidata-ptn-snpmb.bppp.kemdikbud.go.id",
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
