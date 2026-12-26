/**
 * DATA CHEAT SHEET: JALUR MASUK ITERA, BEASISWA, & BIAYA HIDUP LAMPUNG
 * ----------------------------------------------------------------------
 * Mudah diperbarui menjelang jadwal resmi SNPMB & PMB ITERA 2027.
 */

export interface JalurMasukItem {
  id: "snbp" | "snbt" | "smmptn-barat";
  name: string;
  fullName: string;
  badge: string;
  quotaHint: string;
  timelineHint: string;
  summary: string;
  syaratUtama: string[];
  tipsLolos: string[];
}

export const JALUR_MASUK_LIST: JalurMasukItem[] = [
  {
    id: "snbp",
    name: "SNBP",
    fullName: "Seleksi Nasional Berdasarkan Prestasi",
    badge: "Tanpa Tes Tulis",
    quotaHint: "Kuota min. 20%",
    timelineHint: "Estimasi: Jan – Mar 2027",
    summary:
      "Jalur paling adem buat kamu yang masuk siswa eligible di sekolah! Penilaiannya fokus ke nilai rapor semester 1–5, nilai mata pelajaran pendukung prodi, plus sertifikat prestasi.",
    syaratUtama: [
      "Siswa kelas 12 yang dinyatakan eligible oleh sekolah (berdasarkan akreditasi sekolah).",
      "Memiliki akun SNPMB siswa yang sudah permanen & NISN terdaftar di PDSS.",
      "Nilai rapor semester 1–5 dan portofolio khusus jika memilih prodi seni/desain (seperti DKV).",
      "Tidak ada biaya pendaftaran (Gratis 100%).",
    ],
    tipsLolos: [
      "Cek mata pelajaran pendukung prodi incaranmu dan pastikan grafiknya stabil/naik.",
      "Lampirkan maksimal 3 sertifikat prestasi terbaik (lomba akademik, olimpiade, desain, atau olahraga) yang relevan.",
      "Riset keketatan prodi & rekam jejak alumni SMA kamu yang pernah lolos ke ITERA!",
    ],
  },
  {
    id: "snbt",
    name: "SNBT",
    fullName: "Seleksi Nasional Berdasarkan Tes (UTBK)",
    badge: "Kuota Terbesar",
    quotaHint: "Kuota min. 40%",
    timelineHint: "Estimasi: Mar – Jun 2027",
    summary:
      "Peluang terbesar masuk ITERA! Terbuka buat semua jurusan (IPA, IPS, SMK, maupun Kurikulum Merdeka) dan siswa gap year maksimal 2 tahun setelah lulus.",
    syaratUtama: [
      "Lulusan SMA/MA/SMK sederajat (tahun berjalan atau maks. 2 tahun sebelumnya).",
      "Mengikuti UTBK (Tes Potensi Skolastik, Literasi Bahasa Indonesia & Inggris, serta Penalaran Matematika).",
      "Mengunggah portofolio khusus bila memilih prodi seni/desain (seperti DKV).",
      "Peserta pemegang KIP-Kuliah dibebaskan dari biaya pendaftaran UTBK.",
    ],
    tipsLolos: [
      "Jangan hafalan mentah — fokus latihan soal penalaran logika, bacaan panjang (literasi), dan matematika kontekstual.",
      "Rutin ikut tryout berbatas waktu supaya terbiasa dengan manajemen durasi per subtes.",
      "Manfaatkan strategi pilihan prodi 1 & 2 secara realistis sesuai progres skor tryout kamu.",
    ],
  },
  {
    id: "smmptn-barat",
    name: "SMMPTN-Barat",
    fullName: "Seleksi Mandiri PTN Wilayah Barat",
    badge: "Kesempatan Emas Mandiri",
    quotaHint: "Jalur Mandiri PTN",
    timelineHint: "Estimasi: Mei – Jul 2027",
    summary:
      "Belum rezeki di SNBP atau SNBT? Tenang! ITERA tergabung dalam konsorsium SMMPTN-Barat bersama puluhan PTN terbaik di Sumatera, sebagian Jawa, dan Kalimantan.",
    syaratUtama: [
      "Lulusan SMA/MA/SMK sederajat (termasuk lulusan hingga 3 tahun terakhir sesuai ketentuan tahun berjalan).",
      "Mengikuti UTBK khusus SMMPTN-Barat di lokasi ujian yang dipilih (bisa di ITERA atau PTN mitra terdekat).",
      "Membayar biaya pendaftaran seleksi sesuai ketentuan panitia SMMPTN-Barat.",
      "Tersedia juga jalur mandiri prestasi/khusus tertentu sesuai pengumuman resmi PMB ITERA.",
    ],
    tipsLolos: [
      "Gunakan pengalaman UTBK SNBT sebagai bahan evaluasi langsung — tipe soalnya mirip banget!",
      "Pantau terus jadwal pendaftaran resmi di smmptnbarat.id dan pmb.itera.ac.id karena jedanya cepat setelah pengumuman SNBT.",
      "Siapkan berkas dan pilihan prodi cadangan sejak jauh hari supaya nggak panik mepet deadline.",
    ],
  },
];

export interface BeasiswaItem {
  id: string;
  name: string;
  provider: string;
  benefit: string;
  description: string;
  tag: string;
}

export const BEASISWA_LIST: BeasiswaItem[] = [
  {
    id: "kip-kuliah",
    name: "KIP-Kuliah Merdeka",
    provider: "Kemendiktisaintek",
    benefit: "Gratis UKT sampai lulus + uang saku bulanan",
    description:
      "Program andalan buat siswa berprestasi dengan keterbatasan ekonomi. Bisa dipakai saat mendaftar SNBP maupun SNBT di ITERA!",
    tag: "Paling Populer",
  },
  {
    id: "beasiswa-unggulan",
    name: "Beasiswa Unggulan",
    provider: "Pemerintah RI",
    benefit: "Biaya kuliah + biaya hidup + tunjangan buku",
    description:
      "Terbuka bagi mahasiswa baru maupun on-going yang punya prestasi akademik/non-akademik tingkat nasional hingga internasional.",
    tag: "Prestasi",
  },
  {
    id: "beasiswa-mitra",
    name: "Beasiswa Mitra & Swasta",
    provider: "Bank Indonesia (GenBI), KSE, Djarum, Pemda & CSR",
    benefit: "Bantuan UKT/bulanan + pelatihan leadership & networking",
    description:
      "Setelah resmi jadi mahasiswa ITERA, banyak banget peluang beasiswa swasta, BUMN, Baznas, hingga pemerintah daerah yang aktif buka tiap tahun.",
    tag: "Banyak Pilihan",
  },
];

export interface LivingCostItem {
  category: string;
  range: string;
  detail: string;
  icon: "Home" | "Utensils" | "Bike" | "Sparkles";
}

export const BIAYA_HIDUP_LAMPUNG = {
  headline: "Estimasi Biaya Hidup & Kosan di Lampung",
  subheadline:
    "Kabar baik buat kamu & orang tua: biaya hidup sekitar ITERA (Way Huwi, Sukarame, Korpri, & Airan) terkenal jauh lebih ramah kantong dibanding kota besar lainnya!",
  monthlyTotalRange: "Rp 1.100.000 – Rp 1.750.000",
  monthlyTotalNote: "per bulan (sudah termasuk kos, makan harian, & transport)",
  asramaTip:
    "Tips buat Orang Tua: ITERA juga menyediakan Asrama Mahasiswa (Asrama TB) di dalam area kampus khusus mahasiswa baru tahun pertama — aman, dekat kelas, dan sangat terjangkau!",
  breakdown: [
    {
      category: "Sewa Kosan Dekat ITERA",
      range: "Rp 450 rb – Rp 900 rb / bln",
      detail:
        "Atau sekitar Rp 4,5 – Rp 9 juta/tahun. Sudah banyak pilihan kamar mandi dalam, Wi-Fi, dan parkiran aman di area Way Huwi, Airan, hingga Korpri.",
      icon: "Home",
    },
    {
      category: "Makan Harian (Kantin & Warung)",
      range: "Rp 10 rb – Rp 18 rb / porsi",
      detail:
        "Total ±Rp 600 rb – Rp 850 rb/bulan. Banyak warteg, ayam geprek, nasi padang, dan kantin kampus dengan porsi mahasiswa yang kenyang banget!",
      icon: "Utensils",
    },
    {
      category: "Transportasi Harian",
      range: "Rp 100 rb – Rp 200 rb / bln",
      detail:
        "Banyak kos yang cukup jalan kaki atau naik sepeda ke gerbang kampus. Bensin motor hemat, ojol mudah didapat, dan cuma ~15–20 menit ke pusat Bandar Lampung.",
      icon: "Bike",
    },
    {
      category: "Kuota, Print Tugas & Nongkrong",
      range: "Rp 150 rb – Rp 250 rb / bln",
      detail:
        "Biaya fotokopi sekitar kampus murah, plus masih bisa jajan kopi atau nongkrong sore bareng teman di sekitar Sukarame.",
      icon: "Sparkles",
    },
  ] as LivingCostItem[],
};
