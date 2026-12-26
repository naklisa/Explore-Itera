/**
 * DATA JALUR MASUK, BERKAS RESMI PMB ITERA, BEASISWA, & BIAYA HIDUP LAMPUNG
 * -------------------------------------------------------------------------
 * Sumber acuan resmi: pmb.itera.ac.id & dim.itera.ac.id
 * Seluruh persyaratan disesuaikan dengan Kurikulum Merdeka & jalur seleksi ITERA.
 */

export interface JalurMasukItem {
  id: "snbp" | "snbt" | "smmptn-barat" | "usmpk";
  name: string;
  fullName: string;
  badge: string;
  quotaHint: string;
  timelineHint: string;
  summary: string;
  syaratUtama: string[];
  berkasPendaftaran: string[];
  tipsLolos: string[];
}

export const JALUR_MASUK_LIST: JalurMasukItem[] = [
  {
    id: "snbp",
    name: "SNBP",
    fullName: "Seleksi Nasional Berdasarkan Prestasi",
    badge: "Tanpa Tes Tulis",
    quotaHint: "Porsi ±35% kuota ITERA",
    timelineHint: "Estimasi: Jan – Mar 2027",
    summary:
      "Jalur seleksi nasional berbasis nilai rapor semester 1–5, bobot 2 mata pelajaran pendukung Kurikulum Merdeka (Kepmendikbudristek No. 345/M/2022), serta prestasi akademik maupun non-akademik.",
    syaratUtama: [
      "Siswa kelas 12 SMA/MA/SMK yang dinyatakan eligible oleh sekolah sesuai akreditasi sekolah.",
      "Memiliki NISN terdaftar di PDSS dan akun SNPMB siswa yang sudah permanen.",
      "Nilai rapor minimal bobot 50% (seluruh mapel) + maksimal 50% (paling banyak 2 mapel pendukung prodi & prestasi).",
      "Gratis biaya pendaftaran 100%.",
    ],
    berkasPendaftaran: [
      "Akun SNPMB siswa permanen & data PDSS tervalidasi sekolah.",
      "Scan/nilai rapor semester 1 sampai dengan 5.",
      "Maksimal 3 sertifikat prestasi terbaik (opsional, diutamakan relevan dengan prodi pilihan).",
      "Portofolio bidang Seni Rupa & Desain (WAJIB khusus pendaftar prodi DKV).",
      "Nomor pendaftaran KIP-Kuliah (jika melamar bantuan KIP-Kuliah).",
    ],
    tipsLolos: [
      "Pastikan mata pelajaran pilihan Fase F kamu selaras dengan mapel pendukung prodi ITERA incaranmu.",
      "Jaga konsistensi grafik nilai rapor dan lampirkan sertifikat lomba minimal tingkat kabupaten/provinsi bila ada.",
      "Cek syarat kesehatan status buta warna prodi pilihanmu sebelum mengunci finalisasi SNBP.",
    ],
  },
  {
    id: "snbt",
    name: "SNBT",
    fullName: "Seleksi Nasional Berdasarkan Tes (UTBK)",
    badge: "Kuota Terbesar",
    quotaHint: "Porsi ±60% kuota ITERA",
    timelineHint: "Estimasi: Mar – Jun 2027",
    summary:
      "Jalur dengan kuota paling besar di ITERA (~3.100–3.500+ kursi per tahun). Terbuka bagi seluruh lulusan SMA/MA/SMK/Paket C lintas paket mata pelajaran pilihan Kurikulum Merdeka (maksimal 2 tahun gap year).",
    syaratUtama: [
      "Lulusan SMA/MA/SMK sederajat tahun berjalan atau maksimal 2 tahun sebelumnya (usia maks. 25 tahun).",
      "Mengikuti UTBK (Tes Potensi Skolastik, Literasi Bahasa Indonesia & Inggris, serta Penalaran Matematika).",
      "Terbuka bebas lintas paket mata pelajaran pilihan Fase F.",
      "Peserta pemegang KIP-Kuliah dibebaskan dari biaya pendaftaran UTBK.",
    ],
    berkasPendaftaran: [
      "Akun SNPMB siswa permanen & pas foto formal terbaru sesuai ketentuan.",
      "Kartu identitas (KTP/Kartu Pelajar) dan NISN aktif.",
      "Surat Keterangan Kelas 12 (bagi siswa aktif) atau Ijazah/SKL (bagi lulusan gap year).",
      "Portofolio bidang Seni Rupa & Desain (WAJIB khusus pendaftar prodi DKV).",
      "Surat keterangan tunanetra (khusus peserta disabilitas netra, jika ada).",
    ],
    tipsLolos: [
      "Fokus perkuat Penalaran Matematika, Pengetahuan Kuantitatif, dan Penalaran Umum karena sangat menentukan di rumpun sains & teknologi.",
      "Gunakan halaman Passing Grade di website ini untuk memetakan pilihan 1 (prodi impian) dan pilihan 2 (prodi strategis).",
      "Rutin latihan tryout dengan manajemen waktu ketat agar tidak kehabisan durasi di subtes akhir.",
    ],
  },
  {
    id: "smmptn-barat",
    name: "SMMPTN-Barat",
    fullName: "Seleksi Mandiri PTN Wilayah Barat",
    badge: "Mandiri Konsorsium PTN",
    quotaHint: "Bagian Jalur Mandiri (±5%)",
    timelineHint: "Estimasi: Mei – Jul 2027",
    summary:
      "Jalur seleksi mandiri kolaborasi konsorsium BKS-PTN Wilayah Barat (Sumatera, sebagian Jawa & Kalimantan) termasuk ITERA, menggunakan ujian UTBK SMMPTN-Barat.",
    syaratUtama: [
      "Lulusan SMA/MA/SMK sederajat (umumnya hingga 3 tahun kelulusan terakhir sesuai panduan tahun berjalan).",
      "Mengikuti UTBK SMMPTN-Barat di lokasi ujian PTN mitra terdekat atau langsung di kampus ITERA.",
      "Membayar biaya pendaftaran seleksi sesuai ketentuan resmi smmptnbarat.id.",
      "Dapat memilih lintas prodi dengan tetap memenuhi ketentuan khusus kesehatan (status buta warna).",
    ],
    berkasPendaftaran: [
      "Ijazah asli atau Surat Keterangan Lulus (SKL) yang memuat identitas, foto, dan cap sekolah.",
      "Pas foto berwarna terbaru sesuai format unggah portal SMMPTN-Barat.",
      "Bukti pembayaran biaya pendaftaran dari bank mitra resmi.",
      "Portofolio karya (khusus pendaftar prodi seni/desain seperti DKV sesuai ketentuan panduan).",
    ],
    tipsLolos: [
      "Segera evaluasi hasil UTBK SNBT karena pola soal SMMPTN-Barat sangat serupa.",
      "Pantau jadwal di smmptnbarat.id & pmb.itera.ac.id karena masa pendaftarannya singkat setelah pengumuman SNBT.",
      "Siapkan berkas SKL/Ijazah dan pas foto sejak awal agar tidak terburu-buru mendekati penutupan.",
    ],
  },
  {
    id: "usmpk",
    name: "USMPK",
    fullName: "Ujian Saringan Masuk Prestasi Khusus ITERA",
    badge: "Mandiri Prestasi ITERA",
    quotaHint: "Jalur Mandiri Khusus",
    timelineHint: "Cek jadwal resmi pmb.itera.ac.id",
    summary:
      "Jalur mandiri khusus yang diselenggarakan ITERA untuk menjaring calon mahasiswa berprestasi unggul di bidang akademik (olimpiade/riset), olahraga, seni/sastra, kepemimpinan, maupun keagamaan (seperti hafidz Al-Qur'an).",
    syaratUtama: [
      "Lulusan SMA/MA/SMK sederajat yang memiliki prestasi menonjol tingkat provinsi, nasional, atau internasional.",
      "Kategori prestasi mencakup Olimpiade Sains/Teknologi, Olahraga, Seni/Sastra, atau Keagamaan sesuai pengumuman tahun berjalan.",
      "Mengikuti tahapan verifikasi berkas prestasi dan/atau uji keterampilan/wawancara yang ditetapkan panitia PMB ITERA.",
    ],
    berkasPendaftaran: [
      "Rapor SMA/MA/SMK lengkap dan Ijazah/SKL.",
      "Piagam / sertifikat prestasi resmi yang dilegalisasi atau terverifikasi penyelenggara.",
      "Surat rekomendasi kepala sekolah dan surat pernyataan keaslian dokumen prestasi.",
      "Video unjuk bakat / portofolio prestasi (sesuai bidang seni, olahraga, atau keagamaan yang didaftarkan).",
    ],
    tipsLolos: [
      "Kumpulkan seluruh sertifikat lomba resmi sejak kelas 10–12 dalam format PDF yang rapi dan terbaca jelas.",
      "Pastikan prestasi berasal dari penyelenggara kredibel (Puspresnas/Kemendikdasmen, kementerian, induk cabang olahraga, atau perguruan tinggi).",
      "Cek pengumuman resmi pembukaan jalur USMPK secara berkala di pmb.itera.ac.id.",
    ],
  },
];

export interface UktGroupItem {
  golongan: number;
  label: string;
  nominal: number;
  tier: "Rendah" | "Menengah" | "Atas";
  note: string;
}

/**
 * SEBARAN 12 GOLONGAN UKT ITERA (PER SEMESTER)
 * Sumber acuan resmi: pmb.itera.ac.id & Keputusan Rektor ITERA.
 */
export const UKT_ITERA_DATA = {
  title: "Sebaran 12 Golongan UKT S1 ITERA",
  badge: "12 Golongan Berkeadilan",
  rangeLabel: "Rp 500.000 – Rp 9.500.000 / semester",
  kipLabel: "KIP-Kuliah: Rp 0 (Bebas UKT)",
  summary:
    "Uang Kuliah Tunggal (UKT) ITERA dibagi ke dalam 12 golongan dari nominal terkecil hingga tertinggi per semester. Besaran UKT untuk jalur reguler (SNBP & SNBT) ditetapkan secara berkeadilan berdasarkan verifikasi kemampuan ekonomi orang tua/wali melalui Data Induk Mahasiswa (DIM), dan sudah mencakup biaya praktikum serta fasilitas akademik tanpa pungutan tambahan per SKS.",
  maxNominal: 9500000,
  groups: [
    {
      golongan: 1,
      label: "Golongan 1",
      nominal: 500000,
      tier: "Rendah",
      note: "Kelompok subsidi tertinggi bagi keluarga dengan keterbatasan ekonomi",
    },
    {
      golongan: 2,
      label: "Golongan 2",
      nominal: 1000000,
      tier: "Rendah",
      note: "Kelompok ekonomi rendah sesuai hasil verifikasi berkas DIM",
    },
    {
      golongan: 3,
      label: "Golongan 3",
      nominal: 2000000,
      tier: "Rendah",
      note: "Transisi golongan rendah menuju menengah bawah",
    },
    {
      golongan: 4,
      label: "Golongan 4",
      nominal: 2750000,
      tier: "Menengah",
      note: "Kelompok ekonomi menengah bawah",
    },
    {
      golongan: 5,
      label: "Golongan 5",
      nominal: 3500000,
      tier: "Menengah",
      note: "Kelompok ekonomi menengah standar",
    },
    {
      golongan: 6,
      label: "Golongan 6",
      nominal: 4250000,
      tier: "Menengah",
      note: "Kelompok ekonomi menengah",
    },
    {
      golongan: 7,
      label: "Golongan 7",
      nominal: 5000000,
      tier: "Menengah",
      note: "Kelompok ekonomi menengah atas",
    },
    {
      golongan: 8,
      label: "Golongan 8",
      nominal: 5750000,
      tier: "Menengah",
      note: "Kelompok ekonomi menengah atas lanjutan",
    },
    {
      golongan: 9,
      label: "Golongan 9",
      nominal: 6500000,
      tier: "Atas",
      note: "Kelompok ekonomi mampu",
    },
    {
      golongan: 10,
      label: "Golongan 10",
      nominal: 7250000,
      tier: "Atas",
      note: "Kelompok ekonomi mampu lanjutan",
    },
    {
      golongan: 11,
      label: "Golongan 11",
      nominal: 8000000,
      tier: "Atas",
      note: "Kelompok ekonomi atas",
    },
    {
      golongan: 12,
      label: "Golongan 12",
      nominal: 9500000,
      tier: "Atas",
      note: "Nominal puncak tertinggi di mayoritas prodi (sebagian prodi mulai Rp 8,8 jt – Rp 9,5 jt)",
    },
  ] as UktGroupItem[],
  highlights: [
    {
      title: "Penetapan Jalur SNBP & SNBT",
      detail:
        "Golongan UKT ditetapkan setelah lulus seleksi berdasarkan verifikasi data ekonomi di DIM (penghasilan orang tua, daya listrik, jumlah tanggungan keluarga, dan kondisi rumah).",
    },
    {
      title: "Bebas UKT Bagi Penerima KIP-Kuliah",
      detail:
        "Mahasiswa penerima KIP-Kuliah dibebaskan dari pembayaran UKT (Rp 0) sampai lulus tepat waktu sekaligus memperoleh bantuan biaya hidup bulanan.",
    },
    {
      title: "Ketentuan Jalur Mandiri (SMMPTN-Barat)",
      detail:
        "Peserta jalur mandiri umumnya dikenakan UKT golongan atas serta Iuran Pengembangan Institusi (IPI/SPI) yang dibayarkan satu kali di awal perkuliahan sesuai SK Rektor.",
    },
  ],
};

export interface DocumentStage {
  id: string;
  stageTitle: string;
  subtitle: string;
  items: {
    name: string;
    detail: string;
    requiredNote: string;
  }[];
}

/**
 * CHECKLIST BERKAS RESMI DAFTAR ULANG & VERIFIKASI ITERA
 * Bersumber dari panduan PMB ITERA (pmb.itera.ac.id) & DIM (dim.itera.ac.id).
 */
export const OFFICIAL_BERKAS_STAGES: DocumentStage[] = [
  {
    id: "tahap-dim-online",
    stageTitle: "1. Pengisian Data Induk Mahasiswa (DIM) Online",
    subtitle:
      "Wajib dilakukan calon mahasiswa yang dinyatakan lulus semua jalur melalui laman dim.itera.ac.id (login menggunakan Nomor Pendaftaran & NISN).",
    items: [
      {
        name: "Kartu Peserta Seleksi & Bukti Kelulusan",
        detail: "Print-out kartu peserta (SNBP/SNBT/SMMPTN-Barat/USMPK) serta bukti pengumuman resmi diterima di ITERA.",
        requiredNote: "Wajib Semua Jalur",
      },
      {
        name: "Dokumen Identitas Diri & Keluarga",
        detail: "Scan KTP / Kartu Pelajar yang masih berlaku dan Kartu Keluarga (KK) terbaru.",
        requiredNote: "Wajib Semua Jalur",
      },
      {
        name: "Dokumen Akademik Sekolah",
        detail: "Scan Ijazah asli atau Surat Keterangan Lulus (SKL) berstempel sekolah, rapor lengkap semester 1–5/6, serta sertifikat prestasi (jika dilampirkan saat seleksi).",
        requiredNote: "Wajib Semua Jalur",
      },
      {
        name: "Pas Foto Resmi & Form Pengisian DIM",
        detail: "Pas foto latar sesuai ketentuan terbaru serta bukti simpan permanen / cetak biodata dari dim.itera.ac.id.",
        requiredNote: "Wajib Semua Jalur",
      },
    ],
  },
  {
    id: "tahap-ukt-kipk",
    stageTitle: "2. Berkas Penetapan UKT & KIP-Kuliah",
    subtitle:
      "Diunggah saat pengisian DIM untuk penentuan golongan UKT berkeadilan atau verifikasi penerima KIP-Kuliah.",
    items: [
      {
        name: "Bukti Penghasilan Orang Tua / Wali",
        detail: "Slip gaji resmi (ASN/karyawan) atau Surat Keterangan Penghasilan dari Kelurahan/Desa (bagi wiraswasta/petani/non-tetap) + form pernyataan dari menu Unduhan pmb.itera.ac.id.",
        requiredNote: "Wajib Penetapan UKT",
      },
      {
        name: "Bukti Tagihan Listrik & PBB / Kondisi Rumah",
        detail: "Struk pembayaran/tagihan listrik bulanan terakhir, foto rumah (tampak depan, ruang tamu, dapur/kamar mandi), serta surat pernyataan pendukung sesuai template ITERA.",
        requiredNote: "Wajib Penetapan UKT",
      },
      {
        name: "Dokumen KIP-Kuliah (Khusus Pendaftar KIP-K)",
        detail: "Kartu Peserta KIP-Kuliah, formulir pendaftaran KIP-K, KKS/PKH/DTKS (jika punya), atau Surat Keterangan Tidak Mampu (SKTM) untuk proses verifikasi kampus.",
        requiredNote: "Khusus KIP-Kuliah",
      },
      {
        name: "Bukti Pembayaran UKT",
        detail: "Bukti lunas pembayaran UKT semester 1 melalui bank mitra resmi ITERA setelah golongan UKT ditetapkan (kecuali penerima bebas UKT KIP-K).",
        requiredNote: "Setelah UKT Terbit",
      },
    ],
  },
  {
    id: "tahap-verbek-kesehatan",
    stageTitle: "3. Verifikasi Berkas Fisik (VERBEK) & Tes Kesehatan di Kampus",
    subtitle:
      "Calon mahasiswa hadir langsung ke kampus ITERA Lampung Selatan membawa seluruh berkas asli + fotokopi untuk dicocokkan.",
    items: [
      {
        name: "Seluruh Berkas Asli & Fotokopi Terlegalisasi",
        detail: "Membawa fisik asli Ijazah/SKL, Rapor, KK, KTP/Kartu Pelajar, Kartu Peserta, Bukti DIM, dan Bukti Bayar UKT sesuai urutan map yang diumumkan PMB ITERA.",
        requiredNote: "Hadir di Kampus",
      },
      {
        name: "Pemeriksaan Bebas Buta Warna",
        detail: "Tes buta warna sesuai syarat prodi tujuan (Wajib Normal, Boleh Parsial, atau Boleh Total — cek detail masing-masing prodi di menu 41 Prodi S1).",
        requiredNote: "Sesuai Syarat Prodi",
      },
      {
        name: "Pemeriksaan Kesehatan & Bebas Narkoba",
        detail: "Pelaksanaan tes kesehatan lanjutan / surat keterangan bebas NAPZA sesuai ketentuan registrasi mahasiswa baru ITERA.",
        requiredNote: "Wajib Registrasi Maba",
      },
    ],
  },
];

export const COLOR_BLIND_SUMMARY = [
  {
    policy: "Wajib Normal (Tidak Buta Warna)",
    badgeClass:
      "bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70",
    description:
      "Diperlukan pada prodi yang berkaitan erat dengan identifikasi warna sampel kimia/biologi, batuan, desain visual, maupun persinyalan.",
    examples:
      "Farmasi, Kimia, Biologi, Fisika, DKV, Arsitektur, Arsitektur Lanskap, Teknik Kimia, Teknik Industri, Teknik Pertambangan, Teknik Geologi, Teknik Lingkungan, Teknik Geomatika, Teknik Biomedis, Rekayasa Kosmetik, Teknologi Pangan, Rekayasa Migas, Teknik Perkeretaapian, Teknologi Industri Pertanian.",
  },
  {
    policy: "Boleh Buta Warna Parsial",
    badgeClass:
      "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70",
    description:
      "Masih menoleransi buta warna sebagian (parsial), namun perlu verifikasi dokter saat registrasi.",
    examples:
      "Teknik Elektro, Teknik Mesin, Teknik Fisika, Teknik Geofisika, Teknik Material, Teknik Telekomunikasi, Rekayasa Kehutanan, Rekayasa Instrumentasi & Automasi, Rekayasa Keolahragaan, Sains Atmosfer dan Keplanetan (SAP).",
  },
  {
    policy: "Boleh Buta Warna Total / Seluruhnya",
    badgeClass:
      "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70",
    description:
      "Terbuka sepenuhnya tanpa pembatasan penglihatan warna.",
    examples:
      "Teknik Informatika, Sains Data, Sains Aktuaria, Matematika, Teknik Sipil, PWK, Teknik Kelautan, Teknik Sistem Energi, Teknik Biosistem, Rekayasa Tata Kelola Air Terpadu, Pariwisata, Sains Lingkungan Kelautan.",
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
    benefit: "Gratis UKT sampai lulus + bantuan biaya hidup bulanan",
    description:
      "Program bantuan pendidikan pemerintah bagi siswa berprestasi dengan keterbatasan ekonomi. Dapat didaftarkan sejak jalur SNBP maupun SNBT di ITERA.",
    tag: "Paling Populer",
  },
  {
    id: "beasiswa-unggulan",
    name: "Beasiswa Unggulan",
    provider: "Pemerintah RI",
    benefit: "Biaya pendidikan + biaya hidup + tunjangan buku",
    description:
      "Diperuntukkan bagi mahasiswa baru maupun aktif yang memiliki prestasi akademik atau non-akademik tingkat nasional hingga internasional.",
    tag: "Prestasi",
  },
  {
    id: "beasiswa-mitra",
    name: "Beasiswa Mitra & Swasta",
    provider: "Bank Indonesia (GenBI), KSE, Djarum, Pemda & CSR",
    benefit: "Bantuan dana pendidikan + pembinaan kepemimpinan",
    description:
      "Setelah resmi berstatus mahasiswa ITERA, tersedia beragam beasiswa dari Bank Indonesia (GenBI), Karya Salemba Empat (KSE), Djarum Plus, Baznas, hingga CSR BUMN.",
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
  headline: "Estimasi Biaya Hidup & Kosan di Sekitar ITERA",
  subheadline:
    "Kabar baik bagi calon mahasiswa dan orang tua: biaya hidup di sekitar ITERA (Way Huwi, Sukarame, Korpri, dan Airan) jauh lebih bersahabat dibandingkan banyak kota kuliah besar di Pulau Jawa.",
  monthlyTotalRange: "Rp 1.100.000 – Rp 1.750.000",
  monthlyTotalNote: "per bulan (mencakup sewa kos, makan harian, dan transportasi)",
  asramaTip:
    "Informasi untuk Orang Tua: ITERA juga menyediakan Asrama Mahasiswa (Asrama TB) di dalam lingkungan kampus bagi mahasiswa tahun pertama (TPB) dengan akses dekat gedung kuliah, lingkungan terpantau, dan tarif terjangkau.",
  breakdown: [
    {
      category: "Sewa Kosan Dekat ITERA",
      range: "Rp 450 rb – Rp 900 rb / bln",
      detail:
        "Atau sekitar Rp 4,5 – Rp 9 juta/tahun. Tersedia banyak pilihan kamar mandi dalam, Wi-Fi, dan parkiran aman di kawasan Way Huwi, Airan, hingga Korpri.",
      icon: "Home",
    },
    {
      category: "Makan Harian (Kantin & Warung)",
      range: "Rp 10 rb – Rp 18 rb / porsi",
      detail:
        "Total sekitar Rp 600 rb – Rp 850 rb/bulan untuk makan 2–3 kali sehari dengan pilihan warung nasi, kantin kampus, dan kuliner mahasiswa yang melimpah.",
      icon: "Utensils",
    },
    {
      category: "Transportasi Harian",
      range: "Rp 100 rb – Rp 200 rb / bln",
      detail:
        "Banyak kos dalam jarak jalan kaki atau bersepeda ke gerbang kampus. Akses ojek online mudah, dekat Gerbang Tol Kotabaru, dan ~15–20 menit ke pusat Bandar Lampung.",
      icon: "Bike",
    },
    {
      category: "Kuota, Print Tugas & Kebutuhan Kuliah",
      range: "Rp 150 rb – Rp 250 rb / bln",
      detail:
        "Tarif fotokopi/print di sekitar kampus terjangkau dan masih menyisakan ruang untuk kebutuhan tugas kelompok maupun kopi santai bersama teman.",
      icon: "Sparkles",
    },
  ] as LivingCostItem[],
};
