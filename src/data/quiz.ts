import { PRODI_LIST, type ProdiItem } from "./prodi";

/**
 * DATA KUIS INTERAKTIF: "COCOK MASUK PRODI ITERA MANA?" (18 PERTANYAAN)
 * ----------------------------------------------------------------------
 * Dirancang sesuai Kurikulum Merdeka Fase F (Kelas 11–12, tanpa pemisahan IPA/IPS)
 * mengacu pada Kepmendikbudristek No. 345/M/2022 tentang Mata Pelajaran Pendukung SNBP.
 * Memetakan jawaban ke seluruh 41 Program Studi S1 di ITERA (FTI, FTIK, FS).
 * Tanpa emoticon — seluruh visual menggunakan ikon Lucide React.
 */

export type QuizStage =
  | "Mapel Pilihan Fase F"
  | "Gaya Belajar & Praktik"
  | "Minat Sektor & Masalah"
  | "Karier & Karya Impian";

export type QuizOptionIcon =
  | "Calculator"
  | "Code2"
  | "Atom"
  | "FlaskConical"
  | "Dna"
  | "Globe"
  | "Palette"
  | "TrendingUp"
  | "Cpu"
  | "Building2"
  | "Leaf"
  | "HeartPulse"
  | "Compass"
  | "Layers"
  | "Factory"
  | "Telescope"
  | "Mountain"
  | "Briefcase"
  | "BookOpen"
  | "Target";

export interface QuizOption {
  id: string;
  label: string;
  sublabel: string;
  icon: QuizOptionIcon;
  /** Bobot skor ke ID prodi yang ada di src/data/prodi.ts */
  scores: Record<string, number>;
  /** Ringkasan karakter untuk alasan personal di halaman hasil */
  trait: string;
}

export interface QuizQuestion {
  id: string;
  stage: QuizStage;
  stageNumber: 1 | 2 | 3 | 4;
  question: string;
  helperText: string;
  options: QuizOption[];
}

export const QUIZ_STAGES: { number: 1 | 2 | 3 | 4; title: QuizStage; range: string }[] = [
  { number: 1, title: "Mapel Pilihan Fase F", range: "Soal 1–5" },
  { number: 2, title: "Gaya Belajar & Praktik", range: "Soal 6–9" },
  { number: 3, title: "Minat Sektor & Masalah", range: "Soal 10–14" },
  { number: 4, title: "Karier & Karya Impian", range: "Soal 15–18" },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // =========================================================================
  // TAHAP 1: MATA PELAJARAN PILIHAN KURIKULUM MERDEKA FASE F (Soal 1–5)
  // =========================================================================
  {
    id: "q01-mapel-utama",
    stage: "Mapel Pilihan Fase F",
    stageNumber: 1,
    question:
      "Di paket mata pelajaran pilihan Kurikulum Merdeka kelas 11–12, kelompok mapel mana yang paling kamu kuasai atau nikmati?",
    helperText: "Fokus ke mapel pilihan Fase F yang bikin kamu paling nyaman saat belajar.",
    options: [
      {
        id: "q01-a",
        label: "Matematika Tingkat Lanjut & Informatika",
        sublabel: "Suka logika pemrograman, algoritma, statistika, dan pemodelan matematis",
        icon: "Code2",
        trait: "kuat di Matematika Tingkat Lanjut dan Informatika",
        scores: {
          "teknik-informatika": 4,
          "sains-data": 4,
          matematika: 4,
          "sains-aktuaria": 3,
          "teknik-telekomunikasi": 2,
          "rekayasa-instrumentasi-dan-automasi": 2,
        },
      },
      {
        id: "q01-b",
        label: "Fisika & Matematika Tingkat Lanjut",
        sublabel: "Tertarik mekanika, listrik, gelombang, energi, struktur, atau antariksa",
        icon: "Atom",
        trait: "unggul pada Fisika dan Matematika Tingkat Lanjut",
        scores: {
          "teknik-elektro": 3,
          "teknik-mesin": 3,
          "teknik-sipil": 3,
          "teknik-fisika": 3,
          "teknik-geofisika": 3,
          "teknik-kelautan": 3,
          "teknik-perkeretaapian": 3,
          "teknik-sistem-energi": 3,
          fisika: 4,
          sap: 3,
          "teknik-pertambangan": 2,
        },
      },
      {
        id: "q01-c",
        label: "Kimia & Biologi",
        sublabel: "Suka reaksi zat, laboratorium, farmasi, pangan, kosmetik, atau makhluk hidup",
        icon: "FlaskConical",
        trait: "memiliki fondasi kuat di Kimia dan Biologi",
        scores: {
          farmasi: 4,
          kimia: 4,
          biologi: 4,
          "teknologi-pangan": 4,
          "rekayasa-kosmetik": 4,
          "teknik-kimia": 3,
          "teknik-lingkungan": 3,
          "teknik-biomedis": 3,
          "teknik-material": 2,
          "sains-lingkungan-kelautan": 3,
        },
      },
      {
        id: "q01-d",
        label: "Ekonomi, Geografi, & Sosiologi",
        sublabel: "Suka membaca tren bisnis, tata ruang kota, peta wilayah, atau pariwisata",
        icon: "TrendingUp",
        trait: "meminati kombinasi Ekonomi, Geografi, dan dinamika sosial",
        scores: {
          pwk: 4,
          pariwisata: 4,
          "teknik-industri": 3,
          "sains-aktuaria": 3,
          "teknologi-industri-pertanian": 3,
          "teknik-geomatika": 2,
          "rekayasa-kehutanan": 2,
          "rekayasa-tata-kelola-air-terpadu": 2,
        },
      },
      {
        id: "q01-e",
        label: "Seni Budaya / Rupa, Bahasa, atau PJOK",
        sublabel: "Kuat di kreativitas visual, komunikasi desain, arsitektur, atau keolahragaan",
        icon: "Palette",
        trait: "menonjol pada Seni Budaya, komunikasi visual, atau olahraga",
        scores: {
          dkv: 4,
          arsitektur: 3,
          "arsitektur-lanskap": 3,
          "rekayasa-keolahragaan": 4,
          pariwisata: 2,
        },
      },
    ],
  },
  {
    id: "q02-mapel-kombinasi",
    stage: "Mapel Pilihan Fase F",
    stageNumber: 1,
    question:
      "Kalau harus memilih satu mapel pendamping tambahan di Fase F yang paling cocok melengkapi minatmu, mana pilihanmu?",
    helperText: "Di Kurikulum Merdeka, kombinasi lintas mapel justru jadi nilai tambah besar.",
    options: [
      {
        id: "q02-a",
        label: "Informatika & Teknologi Digital",
        sublabel: "Membantu otomatisasi, pengolahan data, dan simulasi komputer",
        icon: "Cpu",
        trait: "gemar memadukan bidang ilmu dengan komputasi digital",
        scores: {
          "teknik-informatika": 3,
          "sains-data": 3,
          "teknik-telekomunikasi": 3,
          "rekayasa-instrumentasi-dan-automasi": 3,
          "teknik-geomatika": 2,
          "teknik-biosistem": 2,
        },
      },
      {
        id: "q02-b",
        label: "Geografi & Kebumian / Lingkungan",
        sublabel: "Memahami permukaan bumi, iklim, batuan, sungai, hutan, dan pesisir",
        icon: "Globe",
        trait: "tertarik pada wawasan spasial, kebumian, dan lingkungan",
        scores: {
          "teknik-geologi": 3,
          "teknik-pertambangan": 3,
          "teknik-geomatika": 3,
          pwk: 3,
          "rekayasa-kehutanan": 3,
          "rekayasa-tata-kelola-air-terpadu": 3,
          sap: 3,
          "sains-lingkungan-kelautan": 3,
          pariwisata: 2,
        },
      },
      {
        id: "q02-c",
        label: "Ekonomi & Manajemen Risiko",
        sublabel: "Membantu melihat kelayakan biaya, bisnis, pasar, dan efisiensi sistem",
        icon: "Briefcase",
        trait: "peka terhadap aspek ekonomi, bisnis, dan efisiensi",
        scores: {
          "teknik-industri": 3,
          "sains-aktuaria": 3,
          "teknologi-industri-pertanian": 3,
          pwk: 2,
          pariwisata: 3,
          "rekayasa-kosmetik": 2,
        },
      },
      {
        id: "q02-d",
        label: "Kimia Terapan & Material",
        sublabel: "Mendalami komposisi bahan, pengolahan pabrik, obat, dan energi",
        icon: "FlaskConical",
        trait: "tertarik pada komposisi kimia dan rekayasa bahan",
        scores: {
          "teknik-kimia": 3,
          "teknik-material": 3,
          "rekayasa-minyak-dan-gas": 3,
          "teknologi-pangan": 3,
          "rekayasa-kosmetik": 3,
          farmasi: 3,
          kimia: 3,
          "teknik-lingkungan": 2,
        },
      },
      {
        id: "q02-e",
        label: "Biologi & Kesehatan / Ekologi",
        sublabel: "Fokus pada sistem hidup, anatomi tubuh, pangan, dan kelestarian hayati",
        icon: "Dna",
        trait: "memiliki ketertarikan kuat pada sistem hayati dan kesehatan",
        scores: {
          biologi: 3,
          farmasi: 3,
          "teknik-biomedis": 3,
          "teknik-biosistem": 3,
          "arsitektur-lanskap": 3,
          "rekayasa-keolahragaan": 3,
          "rekayasa-kehutanan": 2,
        },
      },
    ],
  },
  {
    id: "q03-pendekatan-matematika",
    stage: "Mapel Pilihan Fase F",
    stageNumber: 1,
    question:
      "Saat bertemu soal Matematika atau hitungan di kelas 12, pendekatan mana yang paling kamu nikmati?",
    helperText: "Semua siswa belajar Matematika Wajib — bedanya ada di cara kamu menggunakannya.",
    options: [
      {
        id: "q03-a",
        label: "Logika murni, algoritma, dan pembuktian pola",
        sublabel: "Tertantang memecahkan teka-teki logika dan pemodelan komputasi",
        icon: "Calculator",
        trait: "menikmati logika matematika dan pemodelan algoritma",
        scores: {
          matematika: 4,
          "teknik-informatika": 3,
          "sains-data": 3,
          fisika: 2,
        },
      },
      {
        id: "q03-b",
        label: "Statistika, peluang, dan hitungan finansial/risiko",
        sublabel: "Seru membaca grafik, probabilitas, dan prediksi berbasis angka",
        icon: "TrendingUp",
        trait: "kuat membaca peluang, statistika, dan angka finansial",
        scores: {
          "sains-aktuaria": 4,
          "sains-data": 3,
          "teknik-industri": 3,
          matematika: 2,
        },
      },
      {
        id: "q03-c",
        label: "Hitungan terapan untuk gaya, mesin, struktur, atau energi",
        sublabel: "Matematika terasa hidup kalau dipakai menghitung jembatan, arus listrik, atau mesin",
        icon: "Atom",
        trait: "suka menerapkan hitungan pada sistem fisis dan rekayasa",
        scores: {
          "teknik-sipil": 3,
          "teknik-mesin": 3,
          "teknik-elektro": 3,
          "teknik-kimia": 2,
          "teknik-geofisika": 3,
          "teknik-kelautan": 3,
          "teknik-perkeretaapian": 3,
          "teknik-sistem-energi": 3,
          "teknik-fisika": 3,
          "rekayasa-minyak-dan-gas": 3,
        },
      },
      {
        id: "q03-d",
        label: "Matematika praktis secukupnya untuk desain, lab, atau studi lapangan",
        sublabel: "Lebih fokus ke eksperimen, visual, perencanaan ruang, atau produk nyata",
        icon: "Compass",
        trait: "lebih menyukai penerapan praktis dibanding hitungan teoritis murni",
        scores: {
          dkv: 3,
          arsitektur: 2,
          "arsitektur-lanskap": 3,
          pariwisata: 3,
          biologi: 2,
          "rekayasa-kosmetik": 2,
          "rekayasa-kehutanan": 2,
          "rekayasa-keolahragaan": 2,
        },
      },
    ],
  },
  {
    id: "q04-proyek-p5",
    stage: "Mapel Pilihan Fase F",
    stageNumber: 1,
    question:
      "Dalam proyek lintas mata pelajaran (P5) di SMA, tema proyek mana yang langsung bikin kamu paling bersemangat?",
    helperText: "Pilih tema proyek yang paling mewakili kepedulianmu.",
    options: [
      {
        id: "q04-a",
        label: "Berekayasa & Berteknologi: bikin aplikasi, IoT, atau prototipe mesin",
        sublabel: "Menciptakan solusi digital atau perangkat pintar untuk masalah sekitar",
        icon: "Cpu",
        trait: "antusias menciptakan prototipe teknologi dan rekayasa",
        scores: {
          "teknik-informatika": 3,
          "teknik-elektro": 3,
          "rekayasa-instrumentasi-dan-automasi": 3,
          "teknik-telekomunikasi": 3,
          "teknik-mesin": 2,
          "teknik-biomedis": 2,
        },
      },
      {
        id: "q04-b",
        label: "Gaya Hidup Berkelanjutan: energi hijau, iklim, air, hutan, & laut",
        sublabel: "Mencari solusi nyata terhadap krisis iklim, banjir, sampah, dan konservasi",
        icon: "Leaf",
        trait: "memiliki kepedulian besar pada keberlanjutan lingkungan dan energi",
        scores: {
          "teknik-lingkungan": 4,
          "teknik-sistem-energi": 3,
          "rekayasa-kehutanan": 3,
          "rekayasa-tata-kelola-air-terpadu": 4,
          "sains-lingkungan-kelautan": 3,
          "teknik-biosistem": 3,
          sap: 2,
        },
      },
      {
        id: "q04-c",
        label: "Kewirausahaan Produk: pangan inovatif, herbal, skincare, & agro",
        sublabel: "Mengolah bahan baku lokal menjadi produk bernilai jual tinggi",
        icon: "FlaskConical",
        trait: "tertarik mengembangkan produk inovatif berbasis pangan, herbal, atau agro",
        scores: {
          "teknologi-pangan": 3,
          "rekayasa-kosmetik": 4,
          "teknologi-industri-pertanian": 3,
          farmasi: 2,
          "teknik-industri": 2,
        },
      },
      {
        id: "q04-d",
        label: "Kearifan Lokal & Ruang Publik: tata kota, arsitektur, wisata, & visual",
        sublabel: "Mengangkat potensi wilayah lewat desain, bangunan, atau kampanye kreatif",
        icon: "Palette",
        trait: "suka memadukan kreativitas, ruang publik, dan potensi wilayah",
        scores: {
          arsitektur: 3,
          "arsitektur-lanskap": 3,
          dkv: 3,
          pwk: 3,
          pariwisata: 4,
          "teknik-geomatika": 2,
        },
      },
      {
        id: "q04-e",
        label: "Bangunlah Jiwa dan Raganya: kesehatan, kebugaran, & sport science",
        sublabel: "Fokus pada peningkatan kualitas kesehatan dan performa fisik manusia",
        icon: "HeartPulse",
        trait: "peduli pada kesehatan, kebugaran, dan teknologi medis/olahraga",
        scores: {
          "rekayasa-keolahragaan": 4,
          "teknik-biomedis": 3,
          farmasi: 3,
          biologi: 2,
        },
      },
    ],
  },
  {
    id: "q05-praktik-sekolah",
    stage: "Mapel Pilihan Fase F",
    stageNumber: 1,
    question:
      "Dari aktivitas praktik sekolah berikut, mana yang paling bikin kamu lupa waktu?",
    helperText: "Bayangkan kegiatan yang terasa paling seru dilakukan secara langsung.",
    options: [
      {
        id: "q05-a",
        label: "Praktik komputer: coding, bikin web/app, atau olah dataset",
        sublabel: "Nyaman bekerja fokus di depan layar memecahkan bug dan data",
        icon: "Code2",
        trait: "betah berkarya di lingkungan pemrograman dan analisis data",
        scores: {
          "teknik-informatika": 3,
          "sains-data": 3,
          matematika: 2,
          "sains-aktuaria": 2,
          "teknik-telekomunikasi": 2,
        },
      },
      {
        id: "q05-b",
        label: "Praktikum laboratorium: mencampur larutan, mikroskop, & uji sampel",
        sublabel: "Senang memakai jas lab, mengamati reaksi, dan menganalisis hasil uji",
        icon: "FlaskConical",
        trait: "nyaman bekerja teliti di laboratorium eksperimen",
        scores: {
          kimia: 4,
          biologi: 4,
          farmasi: 3,
          "teknologi-pangan": 3,
          "rekayasa-kosmetik": 3,
          "teknik-kimia": 3,
          "teknik-material": 3,
          "teknik-lingkungan": 2,
        },
      },
      {
        id: "q05-c",
        label: "Praktik bengkel/hardware: merakit rangkaian, sensor, atau mekanisme gerak",
        sublabel: "Puas banget kalau alat fisik yang dirakit benar-benar menyala dan bergerak",
        icon: "Cpu",
        trait: "suka merakit perangkat fisik, sensor, dan mekanik",
        scores: {
          "teknik-elektro": 3,
          "teknik-mesin": 3,
          "rekayasa-instrumentasi-dan-automasi": 4,
          "teknik-fisika": 3,
          "teknik-biomedis": 3,
          "teknik-biosistem": 2,
          "teknik-perkeretaapian": 2,
        },
      },
      {
        id: "q05-d",
        label: "Praktik studio kreatif: sketsa, desain grafis, 3D modeling, atau video",
        sublabel: "Menikmati proses menuangkan ide menjadi karya visual yang kuat",
        icon: "Palette",
        trait: "menikmati proses produksi karya desain visual dan spasial",
        scores: {
          dkv: 4,
          arsitektur: 4,
          "arsitektur-lanskap": 3,
        },
      },
      {
        id: "q05-e",
        label: "Observasi lapangan: ukur lokasi, baca peta, survei masyarakat, atau amati alam",
        sublabel: "Lebih semangat bergerak di luar ruangan mengamati fenomena nyata",
        icon: "Mountain",
        trait: "menikmati observasi lapangan dan studi fenomena dunia nyata",
        scores: {
          "teknik-geologi": 3,
          "teknik-pertambangan": 3,
          "teknik-geomatika": 3,
          "teknik-sipil": 2,
          "teknik-kelautan": 2,
          "rekayasa-kehutanan": 3,
          "sains-lingkungan-kelautan": 3,
          sap: 3,
          pwk: 2,
          pariwisata: 2,
        },
      },
    ],
  },

  // =========================================================================
  // TAHAP 2: GAYA BELAJAR & METODE BERKARYA (Soal 6–9)
  // =========================================================================
  {
    id: "q06-cara-memahami",
    stage: "Gaya Belajar & Praktik",
    stageNumber: 2,
    question:
      "Ketika menghadapi konsep baru yang rumit, cara belajar mana yang paling cepat bikin kamu paham?",
    helperText: "Kenali gaya belajar dominanmu untuk memilih metode kuliah yang pas.",
    options: [
      {
        id: "q06-a",
        label: "Membuat simulasi angka, diagram alur, atau mencoba langsung di kode",
        sublabel: "Paham ketika logika sebab-akibatnya bisa diuji secara sistematis",
        icon: "Code2",
        trait: "belajar cepat melalui pemodelan logis dan komputasi",
        scores: {
          "teknik-informatika": 3,
          "sains-data": 3,
          matematika: 3,
          "sains-aktuaria": 2,
          "teknik-geofisika": 2,
          fisika: 2,
        },
      },
      {
        id: "q06-b",
        label: "Melihat visualisasi gambar, sketsa ruang, atau contoh desain nyata",
        sublabel: "Cepat menangkap bentuk, komposisi, proporsi, dan estetika",
        icon: "Compass",
        trait: "memiliki gaya belajar visual-spasial yang kuat",
        scores: {
          arsitektur: 3,
          dkv: 3,
          "arsitektur-lanskap": 3,
          "teknik-geomatika": 2,
          pwk: 2,
        },
      },
      {
        id: "q06-c",
        label: "Menguji langsung di laboratorium atau membongkar mekanisme fisiknya",
        sublabel: "Harus lihat proses perubahan bahan atau kerja alat secara langsung",
        icon: "Layers",
        trait: "efektif belajar melalui eksperimen langsung dan praktik fisik",
        scores: {
          "teknik-mesin": 3,
          "teknik-material": 3,
          "teknik-kimia": 2,
          kimia: 3,
          biologi: 3,
          farmasi: 2,
          "teknik-elektro": 2,
          "teknologi-pangan": 2,
        },
      },
      {
        id: "q06-d",
        label: "Berdiskusi studi kasus nyata dan menyusun rencana solusi terstruktur",
        sublabel: "Suka menghubungkan teori dengan kondisi masyarakat, pasar, atau industri",
        icon: "BookOpen",
        trait: "kuat menyerap materi melalui studi kasus dan pemikiran sistem",
        scores: {
          "teknik-industri": 3,
          pwk: 3,
          pariwisata: 3,
          "teknologi-industri-pertanian": 3,
          "rekayasa-tata-kelola-air-terpadu": 2,
          "rekayasa-keolahragaan": 2,
        },
      },
    ],
  },
  {
    id: "q07-ketelitian-visual",
    stage: "Gaya Belajar & Praktik",
    stageNumber: 2,
    question:
      "Bagaimana kecenderunganmu terhadap pekerjaan yang menuntut ketelitian detail warna, bahan, atau visual?",
    helperText: "Pertanyaan ini juga membantu menyelaraskan karakter kerja dengan syarat spesifik prodi.",
    options: [
      {
        id: "q07-a",
        label: "Sangat teliti pada warna, estetika visual, dan komposisi desain",
        sublabel: "Peka melihat perpaduan warna, layout, bentuk ruang, atau gradasi",
        icon: "Palette",
        trait: "sangat peka terhadap detail warna dan komposisi visual",
        scores: {
          dkv: 3,
          arsitektur: 3,
          "arsitektur-lanskap": 3,
          "rekayasa-kosmetik": 2,
        },
      },
      {
        id: "q07-b",
        label: "Teliti pada perubahan reaksi kimia, sampel biologis, atau identifikasi batuan",
        sublabel: "Suka mengamati perubahan kecil pada uji laboratorium atau spesimen alam",
        icon: "FlaskConical",
        trait: "cermat dalam pengamatan sampel laboratorium dan lapangan",
        scores: {
          farmasi: 3,
          kimia: 3,
          biologi: 3,
          "teknik-geologi": 3,
          "teknik-lingkungan": 2,
          "teknologi-pangan": 2,
          "teknik-biomedis": 2,
        },
      },
      {
        id: "q07-c",
        label: "Teliti pada angka, akurasi kode, sinyal, dan perhitungan struktural",
        sublabel: "Fokus pada presisi data, rumus, dan kestabilan sistem",
        icon: "Calculator",
        trait: "mengutamakan presisi angka, data, dan perhitungan teknis",
        scores: {
          "teknik-informatika": 2,
          "sains-data": 3,
          "sains-aktuaria": 3,
          matematika: 3,
          "teknik-sipil": 3,
          "teknik-kelautan": 2,
          "teknik-perkeretaapian": 2,
          "teknik-sistem-energi": 2,
        },
      },
      {
        id: "q07-d",
        label: "Lebih fokus ke koordinasi sistem, orang, dan eksekusi menyeluruh",
        sublabel: "Tidak masalah dengan detail teknis, tapi kekuatan utama di manajemen & strategi",
        icon: "Briefcase",
        trait: "unggul dalam manajemen menyeluruh dan koordinasi lintas bagian",
        scores: {
          "teknik-industri": 3,
          pwk: 3,
          pariwisata: 3,
          "teknologi-industri-pertanian": 3,
          "teknik-biosistem": 2,
          "rekayasa-tata-kelola-air-terpadu": 2,
        },
      },
    ],
  },
  {
    id: "q08-peran-tim",
    stage: "Gaya Belajar & Praktik",
    stageNumber: 2,
    question:
      "Saat mengerjakan proyek tim berskala besar, posisi mana yang paling alami kamu ambil?",
    helperText: "Pilih peran yang paling sering bikin kontribusimu terasa maksimal.",
    options: [
      {
        id: "q08-a",
        label: "Analis Data & Arsitek Logika",
        sublabel: "Membangun sistem perhitungan, kode, atau analisis prediksi",
        icon: "Code2",
        trait: "berperan kuat sebagai analis data dan perancang logika",
        scores: {
          "teknik-informatika": 3,
          "sains-data": 3,
          "sains-aktuaria": 3,
          matematika: 3,
          "teknik-telekomunikasi": 2,
        },
      },
      {
        id: "q08-b",
        label: "Desainer Konsep & Visualisator",
        sublabel: "Menerjemahkan ide abstrak menjadi visual, rancangan ruang, atau presentasi memikat",
        icon: "Palette",
        trait: "andal menerjemahkan ide menjadi rancangan visual dan spasial",
        scores: {
          dkv: 3,
          arsitektur: 3,
          "arsitektur-lanskap": 3,
        },
      },
      {
        id: "q08-c",
        label: "Peneliti, Formulator, & Penjamin Mutu",
        sublabel: "Memastikan bahan, data ilmiah, dan kualitas produk sesuai standar",
        icon: "Dna",
        trait: "teliti dalam riset ilmiah, formulasi, dan pengendalian mutu",
        scores: {
          farmasi: 3,
          kimia: 3,
          biologi: 3,
          "teknologi-pangan": 3,
          "rekayasa-kosmetik": 3,
          "teknik-material": 2,
          fisika: 2,
          sap: 2,
          "sains-lingkungan-kelautan": 2,
        },
      },
      {
        id: "q08-d",
        label: "Perencana Sistem & Manajer Strategi",
        sublabel: "Mengatur alur kerja, jadwal, anggaran, dan menyatukan semua divisi",
        icon: "Factory",
        trait: "terampil merancang sistem kerja dan strategi operasional",
        scores: {
          "teknik-industri": 3,
          pwk: 3,
          "teknologi-industri-pertanian": 3,
          pariwisata: 3,
          "teknik-lingkungan": 2,
          "rekayasa-tata-kelola-air-terpadu": 2,
        },
      },
      {
        id: "q08-e",
        label: "Eksekutor Lapangan & Teknisi Proyek",
        sublabel: "Turun langsung mengecek lokasi, merakit perangkat, dan merealisasikan proyek",
        icon: "Building2",
        trait: "siap mengeksekusi proyek teknis langsung di lapangan",
        scores: {
          "teknik-sipil": 3,
          "teknik-pertambangan": 3,
          "teknik-geologi": 3,
          "teknik-mesin": 3,
          "teknik-elektro": 3,
          "rekayasa-minyak-dan-gas": 3,
          "teknik-kelautan": 3,
          "teknik-geomatika": 2,
          "teknik-perkeretaapian": 2,
          "rekayasa-instrumentasi-dan-automasi": 2,
        },
      },
    ],
  },
  {
    id: "q09-riset-vs-industri",
    stage: "Gaya Belajar & Praktik",
    stageNumber: 2,
    question:
      "Antara riset sains mendalam dan rekayasa industri cepat, mana yang lebih sesuai dengan karaktermu?",
    helperText: "ITERA memiliki Fakultas Sains (FS) serta fakultas rekayasa terapan (FTI & FTIK).",
    options: [
      {
        id: "q09-a",
        label: "Riset sains mendalam untuk menemukan hukum alam, formula, atau fenomena baru",
        sublabel: "Suka bertanya 'mengapa ini terjadi?' sampai ke akar ilmiahnya",
        icon: "Telescope",
        trait: "memiliki jiwa peneliti sains yang mendalam",
        scores: {
          fisika: 4,
          kimia: 3,
          biologi: 3,
          matematika: 3,
          sap: 4,
          "sains-lingkungan-kelautan": 3,
          "teknik-fisika": 2,
        },
      },
      {
        id: "q09-b",
        label: "Rekayasa teknologi berat untuk energi, manufaktur, dan infrastruktur",
        sublabel: "Suka bertanya 'bagaimana cara membangun dan mengoptimalkannya?'",
        icon: "Factory",
        trait: "berorientasi pada solusi rekayasa teknologi dan infrastruktur",
        scores: {
          "teknik-mesin": 3,
          "teknik-sipil": 3,
          "teknik-kimia": 3,
          "teknik-pertambangan": 3,
          "rekayasa-minyak-dan-gas": 3,
          "teknik-elektro": 2,
          "teknik-kelautan": 3,
          "teknik-perkeretaapian": 3,
          "teknik-material": 2,
          "teknik-sistem-energi": 2,
        },
      },
      {
        id: "q09-c",
        label: "Menciptakan produk digital, kesehatan, atau karya kreatif yang dekat dengan pengguna",
        sublabel: "Senang melihat hasil karyamu dipakai langsung dalam keseharian orang",
        icon: "Target",
        trait: "suka menghasilkan produk nyata yang langsung dirasakan pengguna",
        scores: {
          "teknik-informatika": 3,
          dkv: 3,
          arsitektur: 3,
          farmasi: 3,
          "rekayasa-kosmetik": 3,
          "teknologi-pangan": 3,
          "teknik-biomedis": 3,
          "rekayasa-keolahragaan": 3,
        },
      },
      {
        id: "q09-d",
        label: "Analisis data, keuangan, dan perencanaan wilayah/bisnis strategis",
        sublabel: "Senang mengambil keputusan besar berbasis data dan pemetaan tren",
        icon: "TrendingUp",
        trait: "berorientasi pada pengambilan keputusan strategis berbasis data",
        scores: {
          "sains-data": 3,
          "sains-aktuaria": 3,
          "teknik-industri": 3,
          pwk: 3,
          pariwisata: 3,
          "teknologi-industri-pertanian": 2,
        },
      },
    ],
  },

  // =========================================================================
  // TAHAP 3: FOKUS SEKTOR & MASALAH SPESIFIK (Soal 10–14)
  // =========================================================================
  {
    id: "q10-sektor-digital",
    stage: "Minat Sektor & Masalah",
    stageNumber: 3,
    question:
      "Di ranah teknologi digital, jaringan, dan otomasi, topik mana yang paling membuatmu penasaran?",
    helperText: "Jika bukan fokus utamamu, pilih opsi terakhir agar skor tetap akurat.",
    options: [
      {
        id: "q10-a",
        label: "Pengembangan software, aplikasi, AI, dan keamanan siber",
        sublabel: "Membangun sistem perangkat lunak modern yang cerdas dan aman",
        icon: "Code2",
        trait: "fokus pada rekayasa perangkat lunak dan AI",
        scores: {
          "teknik-informatika": 4,
          "sains-data": 2,
        },
      },
      {
        id: "q10-b",
        label: "Big Data, statistika prediktif, dan Machine Learning",
        sublabel: "Mengubah jutaan data mentah menjadi wawasan bisnis dan prediksi akurat",
        icon: "TrendingUp",
        trait: "antusias menggali insight dari Big Data dan Machine Learning",
        scores: {
          "sains-data": 4,
          "sains-aktuaria": 2,
          matematika: 2,
          "teknik-informatika": 2,
        },
      },
      {
        id: "q10-c",
        label: "Jaringan 5G, satelit, fiber optik, dan sistem komunikasi nirkabel",
        sublabel: "Menghubungkan perangkat dan manusia lewat infrastruktur telekomunikasi",
        icon: "Globe",
        trait: "tertarik pada infrastruktur jaringan telekomunikasi dan satelit",
        scores: {
          "teknik-telekomunikasi": 4,
          "teknik-elektro": 2,
        },
      },
      {
        id: "q10-d",
        label: "Robotika, PLC, sensor cerdas, dan pabrik otomatis (Industri 4.0)",
        sublabel: "Mengintegrasikan hardware, sensor, dan kontrol otomatis pada mesin",
        icon: "Cpu",
        trait: "tertarik pada robotika, sensor, dan sistem otomasi industri",
        scores: {
          "rekayasa-instrumentasi-dan-automasi": 4,
          "teknik-elektro": 3,
          "teknik-fisika": 2,
          "teknik-biosistem": 2,
        },
      },
      {
        id: "q10-e",
        label: "Bukan minat utamaku — aku lebih tertarik bidang non-IT/elektronika",
        sublabel: "Lanjut ke sektor alam, infrastruktur, kesehatan, atau desain di soal berikutnya",
        icon: "Compass",
        trait: "lebih condong ke bidang non-komputasi murni",
        scores: {
          farmasi: 1,
          arsitektur: 1,
          dkv: 1,
          "teknik-sipil": 1,
          pariwisata: 1,
          "teknik-pertambangan": 1,
        },
      },
    ],
  },
  {
    id: "q11-sektor-bumi-energi",
    stage: "Minat Sektor & Masalah",
    stageNumber: 3,
    question:
      "Di sektor kebumian, energi, dan lingkungan alam, bidang mana yang paling menarik minatmu?",
    helperText: "ITERA memiliki banyak prodi unggulan untuk kekayaan alam Sumatera.",
    options: [
      {
        id: "q11-a",
        label: "Pertambangan mineral, geologi batuan, dan eksplorasi sumber daya bumi",
        sublabel: "Memetakan cadangan mineral dan merancang operasional tambang modern",
        icon: "Mountain",
        trait: "berminat pada sektor pertambangan dan geologi kebumian",
        scores: {
          "teknik-pertambangan": 4,
          "teknik-geologi": 4,
          "teknik-geofisika": 3,
        },
      },
      {
        id: "q11-b",
        label: "Minyak, gas bumi, panas bumi, dan pemindaian seismik bawah permukaan",
        sublabel: "Eksplorasi energi hidrokarbon dan geotermal skala besar",
        icon: "Layers",
        trait: "tertarik pada sektor minyak, gas, dan eksplorasi geofisika",
        scores: {
          "rekayasa-minyak-dan-gas": 4,
          "teknik-geofisika": 4,
          "teknik-kimia": 2,
          "teknik-geologi": 2,
        },
      },
      {
        id: "q11-c",
        label: "Transisi energi bersih: panel surya, energi terbarukan, & material baterai",
        sublabel: "Mewujudkan sistem energi hijau rendah karbon di masa depan",
        icon: "Atom",
        trait: "bersemangat mendorong transisi energi bersih dan material maju",
        scores: {
          "teknik-sistem-energi": 4,
          "teknik-material": 3,
          "teknik-fisika": 3,
          "teknik-elektro": 2,
        },
      },
      {
        id: "q11-d",
        label: "Pengamatan langit, cuaca, iklim, serta pemetaan satelit & drone",
        sublabel: "Riset astronomi, prakiraan cuaca ekstrem, atau pemetaan geospasial presisi",
        icon: "Telescope",
        trait: "tertarik pada astronomi, atmosfer-iklim, dan pemetaan geospasial",
        scores: {
          sap: 4,
          "teknik-geomatika": 4,
        },
      },
      {
        id: "q11-e",
        label: "Konservasi hutan, ekosistem laut, pengelolaan air bersih, & pengolahan limbah",
        sublabel: "Menjaga ekosistem darat-laut, mengatasi banjir, dan mengendalikan polusi",
        icon: "Leaf",
        trait: "fokus pada konservasi lingkungan, hutan, laut, dan tata kelola air",
        scores: {
          "teknik-lingkungan": 4,
          "rekayasa-kehutanan": 4,
          "rekayasa-tata-kelola-air-terpadu": 4,
          "sains-lingkungan-kelautan": 4,
          biologi: 2,
        },
      },
    ],
  },
  {
    id: "q12-sektor-infrastruktur",
    stage: "Minat Sektor & Masalah",
    stageNumber: 3,
    question:
      "Jika kamu ikut membangun wajah kota dan wilayah Indonesia, bagian mana yang paling ingin kamu kerjakan?",
    helperText: "Pilih bidang pembangunan ruang dan infrastruktur yang paling menarik.",
    options: [
      {
        id: "q12-a",
        label: "Konstruksi gedung tahan gempa, jembatan, jalan tol, dan bendungan",
        sublabel: "Menghitung kekuatan struktur fisik dan memimpin proyek konstruksi",
        icon: "Building2",
        trait: "tertarik pada rekayasa struktur dan proyek konstruksi sipil",
        scores: {
          "teknik-sipil": 4,
          "teknik-kelautan": 2,
        },
      },
      {
        id: "q12-b",
        label: "Desain bangunan estetis, ruang interior, dan taman terbuka hijau asri",
        sublabel: "Menciptakan karya arsitektur tropis maupun lanskap ruang luar yang nyaman",
        icon: "Compass",
        trait: "tertarik merancang bangunan estetis dan ruang terbuka hijau",
        scores: {
          arsitektur: 4,
          "arsitektur-lanskap": 4,
          dkv: 2,
        },
      },
      {
        id: "q12-c",
        label: "Tata ruang smart city, kebijakan kota, & pengembangan destinasi wisata",
        sublabel: "Mengatur zonasi kota, transportasi umum, hingga ekowisata berkelanjutan",
        icon: "Globe",
        trait: "meminati tata ruang kota, kebijakan wilayah, dan destinasi wisata",
        scores: {
          pwk: 4,
          pariwisata: 4,
          "teknik-geomatika": 2,
        },
      },
      {
        id: "q12-d",
        label: "Sistem transportasi rel (kereta cepat/MRT/LRT) atau pelabuhan & pesisir",
        sublabel: "Membangun konektivitas massal kereta api atau infrastruktur maritim",
        icon: "Layers",
        trait: "tertarik pada rekayasa perkeretaapian dan infrastruktur maritim",
        scores: {
          "teknik-perkeretaapian": 4,
          "teknik-kelautan": 4,
          "teknik-sipil": 2,
        },
      },
      {
        id: "q12-e",
        label: "Lebih tertarik di luar sektor bangunan/infrastruktur kota",
        sublabel: "Misalnya kesehatan, laboratorium sains, teknologi digital, atau bisnis industri",
        icon: "Target",
        trait: "lebih fokus di luar sektor konstruksi dan tata ruang",
        scores: {
          farmasi: 1,
          "teknik-informatika": 1,
          "sains-data": 1,
          "teknologi-pangan": 1,
          "sains-aktuaria": 1,
        },
      },
    ],
  },
  {
    id: "q13-sektor-kesehatan-pangan",
    stage: "Minat Sektor & Masalah",
    stageNumber: 3,
    question:
      "Di bidang kesehatan, pangan, kosmetik, dan olahraga, area mana yang paling membuatmu tertarik?",
    helperText: "ITERA punya beberapa prodi unik yang sangat jarang ditemui di kampus lain.",
    options: [
      {
        id: "q13-a",
        label: "Obat-obatan medis, herbal nusantara, dan layanan farmasi kesehatan",
        sublabel: "Memahami interaksi obat dalam tubuh hingga jaminan mutu BPOM",
        icon: "HeartPulse",
        trait: "fokus pada ilmu kefarmasian, obat, dan kesehatan",
        scores: {
          farmasi: 4,
          kimia: 2,
          biologi: 2,
        },
      },
      {
        id: "q13-b",
        label: "Formulasi skincare, kosmetik, parfum, dan produk perawatan diri",
        sublabel: "Meracik bahan aktif alami/kimia untuk industri kecantikan modern",
        icon: "FlaskConical",
        trait: "sangat tertarik pada formulasi kosmetik dan industri skincare",
        scores: {
          "rekayasa-kosmetik": 5,
          farmasi: 2,
          kimia: 2,
        },
      },
      {
        id: "q13-c",
        label: "Teknologi alat kesehatan medis (MRI, prostetik bionik, AI medis)",
        sublabel: "Menggabungkan rekayasa teknik dan elektronika untuk menolong pasien",
        icon: "Cpu",
        trait: "tertarik menggabungkan teknologi rekayasa dengan dunia medis",
        scores: {
          "teknik-biomedis": 5,
          "teknik-elektro": 2,
          fisika: 2,
        },
      },
      {
        id: "q13-d",
        label: "Inovasi makanan-minuman bergizi, smart farming, & agroindustri",
        sublabel: "Menjaga ketahanan pangan mulai dari pertanian cerdas hingga produk siap konsumsi",
        icon: "Leaf",
        trait: "tertarik pada teknologi pangan, pertanian cerdas, dan agroindustri",
        scores: {
          "teknologi-pangan": 4,
          "teknik-biosistem": 4,
          "teknologi-industri-pertanian": 4,
          biologi: 2,
        },
      },
      {
        id: "q13-e",
        label: "Sport science, biomekanika atlet, & teknologi performa olahraga",
        sublabel: "Mengaplikasikan sains dan data untuk meningkatkan prestasi olahraga",
        icon: "Target",
        trait: "memiliki ketertarikan khusus pada sport science dan teknologi olahraga",
        scores: {
          "rekayasa-keolahragaan": 5,
          "teknik-biomedis": 2,
        },
      },
    ],
  },
  {
    id: "q14-sektor-industri-keuangan",
    stage: "Minat Sektor & Masalah",
    stageNumber: 3,
    question:
      "Di dunia industri, korporasi, dan ekonomi kreatif, peran mana yang terasa paling cocok denganmu?",
    helperText: "Pilih jenis kontribusi profesional yang paling kamu bayangkan.",
    options: [
      {
        id: "q14-a",
        label: "Mengelola efisiensi sistem produksi, logistik, dan manajemen perusahaan",
        sublabel: "Membuat bisnis dan rantai pasok berjalan hemat, cepat, dan berkualitas",
        icon: "Factory",
        trait: "cocok memimpin optimasi operasi, rantai pasok, dan manajemen industri",
        scores: {
          "teknik-industri": 4,
          "teknologi-industri-pertanian": 3,
        },
      },
      {
        id: "q14-b",
        label: "Menghitung risiko keuangan, asuransi, perbankan, dan strategi investasi",
        sublabel: "Bekerja dengan pemodelan finansial presisi di industri jasa keuangan",
        icon: "TrendingUp",
        trait: "tertarik pada pemodelan risiko keuangan, aktuaria, dan investasi",
        scores: {
          "sains-aktuaria": 5,
          matematika: 3,
          "sains-data": 2,
        },
      },
      {
        id: "q14-c",
        label: "Merancang pabrik kimia, proses pengolahan bahan, atau inovasi material logam/polimer",
        sublabel: "Fokus pada rekayasa proses skala industri dan ketahanan bahan",
        icon: "Layers",
        trait: "kuat di rekayasa proses pabrik dan inovasi material teknik",
        scores: {
          "teknik-kimia": 4,
          "teknik-material": 4,
          "rekayasa-minyak-dan-gas": 2,
        },
      },
      {
        id: "q14-d",
        label: "Merancang mesin otomotif, kendaraan listrik, turbin, atau peralatan mekanik",
        sublabel: "Mendalami desain komponen mekanis dan keandalan mesin industri",
        icon: "Cpu",
        trait: "antusias pada rekayasa mesin, otomotif, dan manufaktur mekanik",
        scores: {
          "teknik-mesin": 4,
          "teknik-elektro": 2,
          "teknik-perkeretaapian": 2,
        },
      },
      {
        id: "q14-e",
        label: "Membangun branding visual, animasi, UI/UX, atau bisnis pariwisata kreatif",
        sublabel: "Menggerakkan ekonomi kreatif lewat karya visual dan pengalaman manusia",
        icon: "Palette",
        trait: "berbakat di sektor ekonomi kreatif, branding visual, atau pariwisata",
        scores: {
          dkv: 4,
          pariwisata: 3,
          arsitektur: 2,
        },
      },
    ],
  },

  // =========================================================================
  // TAHAP 4: LINGKUNGAN KERJA & KARYA IMPIAN (Soal 15–18)
  // =========================================================================
  {
    id: "q15-suasana-kerja",
    stage: "Karier & Karya Impian",
    stageNumber: 4,
    question:
      "Bayangkan rutinitas kerjamu 5 tahun setelah lulus kuliah — lingkungan mana yang paling kamu idamkan?",
    helperText: "Suasana kerja sangat memengaruhi kenyamanan karier jangka panjang.",
    options: [
      {
        id: "q15-a",
        label: "Perusahaan teknologi, startup, fintech, atau kerja remote fleksibel",
        sublabel: "Dinamis, serba digital, dekat dengan inovasi software, data, dan finansial",
        icon: "Code2",
        trait: "mengincar karier fleksibel di perusahaan teknologi dan finansial",
        scores: {
          "teknik-informatika": 3,
          "sains-data": 3,
          "sains-aktuaria": 3,
          matematika: 2,
          "teknik-telekomunikasi": 2,
        },
      },
      {
        id: "q15-b",
        label: "Studio kreatif, firma arsitektur, atau agensi desain & media",
        sublabel: "Suasana kolaboratif yang menghargai keunikan ide, portofolio, dan estetika",
        icon: "Palette",
        trait: "nyaman berkarya di ekosistem studio desain dan industri kreatif",
        scores: {
          dkv: 3,
          arsitektur: 3,
          "arsitektur-lanskap": 3,
        },
      },
      {
        id: "q15-c",
        label: "Laboratorium modern, industri farmasi/pangan/kosmetik, rumah sakit, atau observatorium",
        sublabel: "Lingkungan berbasis riset ilmiah, formulasi, dan pengujian presisi",
        icon: "FlaskConical",
        trait: "cocok berkarier di laboratorium, riset sains, atau industri kesehatan",
        scores: {
          farmasi: 3,
          kimia: 3,
          biologi: 3,
          fisika: 3,
          sap: 3,
          "teknologi-pangan": 3,
          "rekayasa-kosmetik": 3,
          "teknik-biomedis": 3,
          "teknik-material": 2,
        },
      },
      {
        id: "q15-d",
        label: "Proyek lapangan: konstruksi, energi, tambang, hutan, laut, atau survei drone",
        sublabel: "Aktif di luar ruangan melihat langsung realisasi proyek dan kondisi alam",
        icon: "Mountain",
        trait: "siap terjun ke proyek lapangan di sektor energi, infrastruktur, atau alam",
        scores: {
          "teknik-pertambangan": 3,
          "teknik-geologi": 3,
          "teknik-geofisika": 3,
          "rekayasa-minyak-dan-gas": 3,
          "teknik-sipil": 3,
          "teknik-kelautan": 3,
          "teknik-geomatika": 3,
          "rekayasa-kehutanan": 3,
          "sains-lingkungan-kelautan": 3,
          "teknik-mesin": 2,
          "teknik-perkeretaapian": 2,
        },
      },
      {
        id: "q15-e",
        label: "Korporasi multinasional, BUMN strategis, atau instansi perencana pembangunan",
        sublabel: "Mengambil keputusan manajerial, kebijakan publik, atau sistem skala nasional",
        icon: "Briefcase",
        trait: "mengincar peran strategis di korporasi, BUMN, atau instansi publik",
        scores: {
          "teknik-industri": 3,
          pwk: 3,
          "teknik-lingkungan": 2,
          "teknik-sistem-energi": 2,
          "teknologi-industri-pertanian": 2,
          "rekayasa-tata-kelola-air-terpadu": 2,
          pariwisata: 3,
          "rekayasa-keolahragaan": 2,
        },
      },
    ],
  },
  {
    id: "q16-tantangan-kuliah",
    stage: "Karier & Karya Impian",
    stageNumber: 4,
    question:
      "Selama 4 tahun kuliah nanti, jenis tantangan akademik mana yang paling rela kamu hadapi?",
    helperText: "Setiap jurusan punya 'seni perjuangan' masing-masing — pilih yang paling kamu sanggupi.",
    options: [
      {
        id: "q16-a",
        label: "Debugging kode, algoritma rumit, dan analisis matematis mendalam",
        sublabel: "Puas maksimal begitu program berjalan lancar atau model datanya akurat",
        icon: "Code2",
        trait: "tahan uji menghadapi tantangan pemrograman dan logika matematika",
        scores: {
          "teknik-informatika": 3,
          "sains-data": 3,
          matematika: 3,
          "sains-aktuaria": 3,
          fisika: 2,
        },
      },
      {
        id: "q16-b",
        label: "Begadang di studio desain, revisi konsep, maket, dan portofolio visual",
        sublabel: "Capek terbayar tuntas ketika hasil desain atau karya visualmu dipamerkan",
        icon: "Compass",
        trait: "siap menjalani proses kreatif studio desain dan penyusunan portofolio",
        scores: {
          arsitektur: 3,
          dkv: 3,
          "arsitektur-lanskap": 3,
        },
      },
      {
        id: "q16-c",
        label: "Praktikum laboratorium rutin, laporan analisis presisi, dan uji sampel",
        sublabel: "Terbiasa tekun mengikuti prosedur ilmiah hingga mendapat data valid",
        icon: "Dna",
        trait: "tekun menghadapi praktikum laboratorium dan riset ilmiah",
        scores: {
          farmasi: 3,
          kimia: 3,
          biologi: 3,
          "teknologi-pangan": 3,
          "rekayasa-kosmetik": 3,
          "teknik-kimia": 3,
          "teknik-biomedis": 2,
          "teknik-material": 2,
        },
      },
      {
        id: "q16-d",
        label: "Kuliah lapangan (fieldtrip), panas-hujan di lokasi survei, dan bengkel teknik",
        sublabel: "Justru seru karena nggak melulu duduk di ruang kelas",
        icon: "Mountain",
        trait: "antusias menjalani kuliah lapangan, survei outdoor, dan praktik bengkel",
        scores: {
          "teknik-pertambangan": 3,
          "teknik-geologi": 3,
          "teknik-geomatika": 3,
          "teknik-sipil": 3,
          "teknik-mesin": 3,
          "teknik-kelautan": 3,
          "rekayasa-kehutanan": 3,
          "sains-lingkungan-kelautan": 3,
          "teknik-biosistem": 2,
          "rekayasa-keolahragaan": 2,
        },
      },
      {
        id: "q16-e",
        label: "Studi kasus manajemen, presentasi strategis, dan analisis kebijakan/sistem",
        sublabel: "Menikmati diskusi kritis, riset lapangan sosial-ekonomi, dan presentasi",
        icon: "Briefcase",
        trait: "nyaman dengan studi kasus, presentasi, dan perancangan strategi",
        scores: {
          "teknik-industri": 3,
          pwk: 3,
          pariwisata: 3,
          "teknologi-industri-pertanian": 3,
          "teknik-lingkungan": 2,
          "rekayasa-tata-kelola-air-terpadu": 2,
          "teknik-sistem-energi": 2,
        },
      },
    ],
  },
  {
    id: "q17-skala-dampak",
    stage: "Karier & Karya Impian",
    stageNumber: 4,
    question:
      "Bentuk kontribusi nyata mana yang paling bikin kamu merasa bangga setelah berkarier nanti?",
    helperText: "Pilih dampak jangka panjang yang paling bermakna bagimu.",
    options: [
      {
        id: "q17-a",
        label: "Menciptakan aplikasi, AI, jaringan, atau model finansial berdaya jangkau global",
        sublabel: "Inovasi digital dan kuantitatif yang mempercepat kemajuan ekonomi modern",
        icon: "Code2",
        trait: "bervisi menghadirkan inovasi digital dan analitik berskala luas",
        scores: {
          "teknik-informatika": 3,
          "sains-data": 3,
          "sains-aktuaria": 3,
          "teknik-telekomunikasi": 3,
          matematika: 2,
        },
      },
      {
        id: "q17-b",
        label: "Membangun infrastruktur, transportasi, ruang kota, dan karya desain berkarakter",
        sublabel: "Meningkatkan kualitas hidup jutaan warga lewat ruang dan konektivitas",
        icon: "Building2",
        trait: "ingin berkontribusi pada infrastruktur, ruang kota, dan desain",
        scores: {
          "teknik-sipil": 3,
          arsitektur: 3,
          pwk: 3,
          dkv: 3,
          "teknik-perkeretaapian": 3,
          "teknik-kelautan": 3,
          "arsitektur-lanskap": 2,
          pariwisata: 2,
        },
      },
      {
        id: "q17-c",
        label: "Meningkatkan kesehatan, keamanan pangan, skincare, dan performa manusia",
        sublabel: "Memberi dampak langsung bagi kualitas hidup dan kesejahteraan masyarakat",
        icon: "HeartPulse",
        trait: "tergerak meningkatkan kesehatan, pangan, dan kualitas hidup manusia",
        scores: {
          farmasi: 3,
          "rekayasa-kosmetik": 3,
          "teknologi-pangan": 3,
          "teknik-biomedis": 3,
          "rekayasa-keolahragaan": 3,
          "teknik-biosistem": 2,
        },
      },
      {
        id: "q17-d",
        label: "Menjaga keseimbangan bumi: energi bersih, iklim, air, hutan, dan laut",
        sublabel: "Memastikan generasi mendatang tetap hidup di lingkungan yang lestari",
        icon: "Leaf",
        trait: "memiliki misi kuat menjaga keberlanjutan bumi, iklim, dan ekosistem",
        scores: {
          "teknik-lingkungan": 3,
          "teknik-sistem-energi": 3,
          "rekayasa-kehutanan": 3,
          "rekayasa-tata-kelola-air-terpadu": 3,
          "sains-lingkungan-kelautan": 3,
          sap: 3,
          biologi: 2,
        },
      },
      {
        id: "q17-e",
        label: "Menggerakkan industri strategis: manufaktur, mesin, energi, material, & sumber daya",
        sublabel: "Memperkuat kemandirian industri dan teknologi nasional",
        icon: "Factory",
        trait: "tertantang memperkuat kemandirian industri, energi, dan manufaktur",
        scores: {
          "teknik-pertambangan": 3,
          "rekayasa-minyak-dan-gas": 3,
          "teknik-kimia": 3,
          "teknik-mesin": 3,
          "teknik-material": 3,
          "teknik-industri": 3,
          "teknik-elektro": 2,
          "rekayasa-instrumentasi-dan-automasi": 3,
          "teknik-geofisika": 2,
          "teknik-geologi": 2,
          "teknologi-industri-pertanian": 2,
        },
      },
    ],
  },
  {
    id: "q18-tugas-akhir",
    stage: "Karier & Karya Impian",
    stageNumber: 4,
    question:
      "Terakhir! Kalau bebas memilih judul Tugas Akhir / Skripsi impian saat lulus dari ITERA, mana pilihanmu?",
    helperText: "Pilih karya penutup kuliah yang paling bikin kamu antusias mengerjakannya.",
    options: [
      {
        id: "q18-a",
        label: "Sistem AI/aplikasi pintar, infrastruktur 5G, atau model prediksi Big Data & Aktuaria",
        sublabel: "Karya berbasis perangkat lunak, jaringan, statistika, atau matematika keuangan",
        icon: "Code2",
        trait: "antusias menutup kuliah dengan karya komputasi, data, atau pemodelan",
        scores: {
          "teknik-informatika": 3,
          "sains-data": 3,
          "sains-aktuaria": 3,
          "teknik-telekomunikasi": 3,
          matematika: 3,
        },
      },
      {
        id: "q18-b",
        label: "Prototipe robot/PLC, mesin hemat energi, material baterai, atau pembangkit surya",
        sublabel: "Karya perangkat keras, energi bersih, instrumentasi, atau rekayasa mekanik",
        icon: "Cpu",
        trait: "bangga merancang prototipe mesin, otomasi, energi, atau material",
        scores: {
          "teknik-elektro": 3,
          "teknik-mesin": 3,
          "rekayasa-instrumentasi-dan-automasi": 3,
          "teknik-sistem-energi": 3,
          "teknik-material": 3,
          "teknik-fisika": 3,
          fisika: 2,
        },
      },
      {
        id: "q18-c",
        label: "Branding/animasi, desain gedung tropis, taman kota, atau masterplan smart city & wisata",
        sublabel: "Karya visual, arsitektur, lanskap, tata kota, atau destinasi pariwisata",
        icon: "Palette",
        trait: "bersemangat menghasilkan karya desain visual, arsitektur, atau perencanaan wilayah",
        scores: {
          dkv: 3,
          arsitektur: 3,
          "arsitektur-lanskap": 3,
          pwk: 3,
          pariwisata: 3,
          "teknik-geomatika": 2,
        },
      },
      {
        id: "q18-d",
        label: "Formulasi obat/skincare, inovasi pangan/smart farming, alat medis, atau analitik atlet",
        sublabel: "Karya sains & rekayasa untuk kesehatan, pangan, hayati, atau keolahragaan",
        icon: "HeartPulse",
        trait: "tertarik menghasilkan inovasi kesehatan, pangan, kosmetik, atau sport-tech",
        scores: {
          farmasi: 3,
          "rekayasa-kosmetik": 3,
          "teknologi-pangan": 3,
          "teknik-biomedis": 3,
          "rekayasa-keolahragaan": 3,
          "teknik-biosistem": 3,
          "teknologi-industri-pertanian": 2,
          kimia: 2,
          biologi: 2,
        },
      },
      {
        id: "q18-e",
        label: "Desain jembatan/rel/pelabuhan, eksplorasi tambang-migas, atau riset atmosfer/air/hutan",
        sublabel: "Karya infrastruktur strategis, sumber daya bumi, efisiensi industri, atau kelestarian alam",
        icon: "Mountain",
        trait: "siap merancang proyek infrastruktur, kebumian, industri, atau lingkungan",
        scores: {
          "teknik-sipil": 3,
          "teknik-perkeretaapian": 3,
          "teknik-kelautan": 3,
          "teknik-pertambangan": 3,
          "rekayasa-minyak-dan-gas": 3,
          "teknik-geologi": 3,
          "teknik-geofisika": 3,
          "teknik-kimia": 3,
          "teknik-industri": 3,
          "teknik-lingkungan": 3,
          "rekayasa-kehutanan": 3,
          "rekayasa-tata-kelola-air-terpadu": 3,
          "sains-lingkungan-kelautan": 3,
          sap: 3,
        },
      },
    ],
  },
];

export interface QuizRecommendation {
  prodi: ProdiItem;
  score: number;
  matchPercent: number;
  reason: string;
}

/**
 * Menghitung Top 3 rekomendasi dari seluruh 41 Prodi S1 ITERA berdasarkan
 * 18 jawaban kuis Kurikulum Merdeka.
 */
export function calculateQuizResults(
  answers: Record<string, string>
): QuizRecommendation[] {
  const scoreMap: Record<string, number> = {};
  const matchedTraitsByProdi: Record<string, string[]> = {};

  for (const prodi of PRODI_LIST) {
    scoreMap[prodi.id] = 0;
    matchedTraitsByProdi[prodi.id] = [];
  }

  for (const question of QUIZ_QUESTIONS) {
    const selectedOptionId = answers[question.id];
    const selectedOption = question.options.find(
      (opt) => opt.id === selectedOptionId
    );
    if (!selectedOption) continue;

    for (const [prodiId, points] of Object.entries(selectedOption.scores)) {
      if (scoreMap[prodiId] !== undefined) {
        scoreMap[prodiId] += points;
        if (
          points >= 3 &&
          matchedTraitsByProdi[prodiId].length < 2 &&
          !matchedTraitsByProdi[prodiId].includes(selectedOption.trait)
        ) {
          matchedTraitsByProdi[prodiId].push(selectedOption.trait);
        }
      }
    }
  }

  const ranked = PRODI_LIST.map((prodi) => ({
    prodi,
    score: scoreMap[prodi.id] ?? 0,
    traits: matchedTraitsByProdi[prodi.id] ?? [],
  })).sort((a, b) => b.score - a.score);

  const top3 = ranked.slice(0, 3);
  const highestScore = Math.max(top3[0]?.score ?? 1, 1);

  return top3.map((item, idx) => {
    const relativeRatio = item.score / Math.max(highestScore, 18);
    const rawPercent = Math.round(76 + Math.min(relativeRatio, 1) * 21);
    const matchPercent = Math.max(
      76,
      Math.min(97 - idx * 3, rawPercent - idx * 2)
    );

    const traitText =
      item.traits.length >= 2
        ? `Profil jawabanmu menunjukkan kamu ${item.traits[0]} sekaligus ${item.traits[1]}.`
        : item.traits.length === 1
          ? `Profil jawabanmu menunjukkan kamu ${item.traits[0]}.`
          : "";

    const reason = traitText
      ? `${traitText} ${item.prodi.cocokUntuk}`
      : item.prodi.cocokUntuk;

    return {
      prodi: item.prodi,
      score: item.score,
      matchPercent,
      reason,
    };
  });
}
