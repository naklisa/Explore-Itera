/**
 * DATA LENGKAP 41 PROGRAM STUDI S1 INSTITUT TEKNOLOGI SUMATERA (ITERA)
 * ----------------------------------------------------------------------
 * Mencakup seluruh 41 Prodi S1 di 3 Fakultas (FTI: 21, FTIK: 11, FS: 9).
 *
 * Sumber data referensi:
 * - Daftar prodi & akreditasi terbaru: penjamu.itera.ac.id / lpmpp.itera.ac.id (BAN-PT & LAM)
 * - Status buta warna & daya tampung SNBT: pmb.itera.ac.id & SIDATA SNPMB
 * - Mapel pendukung SNBP (Kurikulum Merdeka Fase F): Kepmendikbudristek No. 345/M/2022
 * - Estimasi skor UTBK: kisaran target belajar non-resmi berbasis tren keketatan historis
 */

export type FacultyCode = "FTI" | "FTIK" | "FS";

export type AccreditationGrade =
  | "Unggul"
  | "Baik Sekali"
  | "Baik"
  | "Terakreditasi";

export type ColorBlindPolicy =
  | "Wajib Normal"
  | "Boleh Parsial"
  | "Boleh Total";

export type TightnessLevel =
  | "Sangat Ketat"
  | "Ketat"
  | "Moderat"
  | "Peluang Tinggi";

export type ProdiIconName =
  | "Code2"
  | "Cpu"
  | "Factory"
  | "Cog"
  | "Pickaxe"
  | "FlaskConical"
  | "Mountain"
  | "Radio"
  | "Layers"
  | "UtensilsCrossed"
  | "Atom"
  | "Sprout"
  | "Wheat"
  | "Trees"
  | "Wifi"
  | "Zap"
  | "HeartPulse"
  | "Sparkles"
  | "Flame"
  | "Gauge"
  | "Activity"
  | "Building2"
  | "Compass"
  | "Palette"
  | "Map"
  | "Leaf"
  | "Globe"
  | "Anchor"
  | "Flower2"
  | "TrainFront"
  | "Droplets"
  | "Plane"
  | "BarChart3"
  | "Pill"
  | "Telescope"
  | "Dna"
  | "Calculator"
  | "Sigma"
  | "Waves";

export interface FacultyInfo {
  code: FacultyCode;
  name: string;
  shortDesc: string;
  badgeColor: string;
}

export const FACULTIES: Record<FacultyCode, FacultyInfo> = {
  FTI: {
    code: "FTI",
    name: "Fakultas Teknologi Industri",
    shortDesc:
      "21 prodi S1 di bidang rekayasa industri, perangkat lunak, manufaktur, energi, kebumian, pangan, dan teknologi hayati.",
    badgeColor:
      "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/70",
  },
  FTIK: {
    code: "FTIK",
    name: "Fakultas Teknologi Infrastruktur dan Kewilayahan",
    shortDesc:
      "11 prodi S1 di bidang konstruksi, tata kota, arsitektur, desain visual, lingkungan, kelautan, transportasi rel, dan pariwisata.",
    badgeColor:
      "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70",
  },
  FS: {
    code: "FS",
    name: "Fakultas Sains",
    shortDesc:
      "9 prodi S1 di bidang sains fundamental dan terapan: farmasi, sains data, aktuaria, atmosfer-antariksa, kimia, biologi, fisika, dan matematika.",
    badgeColor:
      "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70",
  },
};

export interface ProdiItem {
  id: string;
  name: string;
  shortName: string;
  faculty: FacultyCode;
  tagline: string;
  summary: string;
  akreditasi: AccreditationGrade;
  akreditasiNote: string;
  /** Mata pelajaran pilihan Kurikulum Merdeka Fase F pendukung SNBP (Kepmendikbudristek 345/M/2022) */
  mapelPendukung: string[];
  /** Ketentuan syarat kesehatan buta warna dari PMB ITERA */
  statusButaWarna: ColorBlindPolicy;
  /** Apakah membutuhkan portofolio khusus saat daftar SNBP/SNBT */
  wajibPortofolio?: boolean;
  /** Estimasi daya tampung jalur SNBT (referensi PMB ITERA / SIDATA) */
  dayaTampungSnbt: number;
  tingkatKeketatan: TightnessLevel;
  /** Estimasi target skor aman UTBK (panduan belajar non-resmi) */
  estimasiSkorMin: number;
  estimasiSkorMax: number;
  peminatNote: string;
  belajarApaAja: string[];
  prospekKerja: string[];
  keywords: string[];
  cocokUntuk: string;
  iconName: ProdiIconName;
}

export const PRODI_LIST: ProdiItem[] = [
  // =========================================================================
  // FAKULTAS TEKNOLOGI INDUSTRI (FTI) — 21 Program Studi S1
  // =========================================================================
  {
    id: "teknik-informatika",
    name: "Teknik Informatika",
    shortName: "Informatika",
    faculty: "FTI",
    tagline: "Merancang aplikasi, kecerdasan buatan (AI), cloud, dan keamanan siber.",
    summary:
      "Fokus pada rekayasa perangkat lunak, algoritma, kecerdasan buatan, dan arsitektur sistem digital untuk memecahkan persoalan nyata lewat teknologi komputasi.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "LAM INFOKOM — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Matematika Tingkat Lanjut", "Informatika"],
    statusButaWarna: "Boleh Total",
    dayaTampungSnbt: 126,
    tingkatKeketatan: "Sangat Ketat",
    estimasiSkorMin: 600,
    estimasiSkorMax: 660,
    peminatNote: "Termasuk Top 3 peminat terbanyak di ITERA (>1.100 pendaftar SNBT).",
    belajarApaAja: [
      "Algoritma, struktur data, dan pemrograman web/mobile",
      "Kecerdasan Buatan (AI), Machine Learning, dan Computer Vision",
      "Keamanan siber (Cyber Security) dan jaringan komputer",
      "Rekayasa perangkat lunak, cloud computing, dan basis data",
    ],
    prospekKerja: [
      "Software Engineer / Full-Stack Developer",
      "AI & Machine Learning Engineer",
      "Cyber Security Specialist",
      "Cloud & DevOps Engineer",
    ],
    keywords: ["coding", "informatika", "software", "web", "ai", "game", "cyber", "aplikasi", "matematika tingkat lanjut"],
    cocokUntuk: "Kamu menyukai logika pemrograman, sistem digital, dan ingin membangun produk aplikasi atau teknologi AI.",
    iconName: "Code2",
  },
  {
    id: "teknik-pertambangan",
    name: "Teknik Pertambangan",
    shortName: "T. Pertambangan",
    faculty: "FTI",
    tagline: "Eksplorasi, perencanaan tambang modern, K3, dan reklamasi berkelanjutan.",
    summary:
      "Mempelajari proses eksplorasi bahan galian, desain tambang terbuka dan bawah tanah, mekanika batuan, hingga pemulihan lahan pascatambang.",
    akreditasi: "Baik",
    akreditasiNote: "BAN-PT (SK No. 9507/SK/BAN-PT/Ak/S/XI/2022, s.d. Nov 2027)",
    mapelPendukung: ["Fisika", "Matematika Tingkat Lanjut", "Geografi"],
    statusButaWarna: "Wajib Normal",
    dayaTampungSnbt: 111,
    tingkatKeketatan: "Sangat Ketat",
    estimasiSkorMin: 620,
    estimasiSkorMax: 680,
    peminatNote: "Prodi dengan peminat tertinggi di ITERA (>1.700 pendaftar SNBT).",
    belajarApaAja: [
      "Geologi dasar, eksplorasi mineral, dan pemodelan cadangan",
      "Perencanaan tambang terbuka (surface) dan bawah tanah",
      "Mekanika batuan, ventilasi tambang, dan teknik peledakan aman",
      "Keselamatan kerja (K3/HSE) dan reklamasi lingkungan tambang",
    ],
    prospekKerja: [
      "Mine Planning & Production Engineer",
      "Geotechnical & Blasting Engineer",
      "HSE / Environmental Mining Specialist",
      "Konsultan Pertambangan & Sumber Daya Mineral",
    ],
    keywords: ["tambang", "mineral", "batubara", "lapangan", "geologi", "energi", "fisika", "geografi"],
    cocokUntuk: "Kamu tangguh di lapangan, tertarik pada sumber daya mineral, dan siap berkarier di sektor pertambangan modern.",
    iconName: "Pickaxe",
  },
  {
    id: "teknik-industri",
    name: "Teknik Industri",
    shortName: "T. Industri",
    faculty: "FTI",
    tagline: "Integrasi rekayasa sistem, manajemen operasi, logistik, dan efisiensi bisnis.",
    summary:
      "Memadukan ilmu teknik dengan manajemen operasional, ergonomi, rantai pasok (supply chain), dan analisis ekonomi agar sistem produksi dan layanan berjalan optimal.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "LAM Teknik — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Matematika Tingkat Lanjut", "Fisika", "Ekonomi"],
    statusButaWarna: "Wajib Normal",
    dayaTampungSnbt: 102,
    tingkatKeketatan: "Sangat Ketat",
    estimasiSkorMin: 570,
    estimasiSkorMax: 630,
    peminatNote: "Termasuk Top 4 peminat terbanyak di ITERA (>1.000 pendaftar SNBT).",
    belajarApaAja: [
      "Manajemen rantai pasok (Supply Chain), logistik, dan produksi",
      "Ergonomi dan perancangan sistem kerja manusia-mesin",
      "Riset operasi, optimasi sistem, dan pengendalian kualitas",
      "Ekonomi teknik, manajemen proyek, dan analisis bisnis",
    ],
    prospekKerja: [
      "Supply Chain & Operations Analyst",
      "Business & Management Consultant",
      "Product / Project Manager",
      "Quality Assurance & Process Engineer",
    ],
    keywords: ["industri", "manajemen", "bisnis", "ekonomi", "logistik", "efisiensi", "strategi", "operasional"],
    cocokUntuk: "Kamu suka mengelola sistem, menggabungkan hitungan analitis dengan manajemen bisnis dan efisiensi operasional.",
    iconName: "Factory",
  },
  {
    id: "teknik-elektro",
    name: "Teknik Elektro",
    shortName: "T. Elektro",
    faculty: "FTI",
    tagline: "Sistem tenaga listrik, robotika, elektronika cerdas, dan kendali otomatis.",
    summary:
      "Mempelajari sistem kelistrikan skala besar, elektronika daya, mikrokontroler, Internet of Things (IoT), sistem kendali, dan pemrosesan sinyal.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "LAM Teknik — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Fisika", "Matematika Tingkat Lanjut"],
    statusButaWarna: "Boleh Parsial",
    dayaTampungSnbt: 102,
    tingkatKeketatan: "Ketat",
    estimasiSkorMin: 530,
    estimasiSkorMax: 585,
    peminatNote: "Salah satu prodi teknik inti dengan permintaan industri tinggi.",
    belajarApaAja: [
      "Rangkaian listrik, elektronika analog-digital, dan mikrokontroler",
      "Sistem tenaga listrik, transmisi, dan pembangkit energi terbarukan",
      "Sistem kendali otomatis, robotika, dan perangkat IoT",
      "Pemrosesan sinyal dan sistem tertanam (embedded systems)",
    ],
    prospekKerja: [
      "Electrical & Power Systems Engineer (PLN / Industri)",
      "Robotics & Automation Engineer",
      "Embedded Systems & IoT Developer",
      "Hardware & Electronics Engineer",
    ],
    keywords: ["elektro", "listrik", "robot", "iot", "hardware", "mikrokontroler", "fisika", "energi"],
    cocokUntuk: "Kamu suka merakit elektronika, mendalami kelistrikan, robotika, serta sistem kendali otomatis.",
    iconName: "Cpu",
  },
  {
    id: "teknik-mesin",
    name: "Teknik Mesin",
    shortName: "T. Mesin",
    faculty: "FTI",
    tagline: "Desain mekanik 3D, manufaktur presisi, konversi energi, dan otomotif.",
    summary:
      "Mendalami perancangan mesin, termodinamika, mekanika fluida, material konstruksi, serta proses manufaktur untuk otomotif, pembangkit energi, dan alat berat.",
    akreditasi: "Unggul",
    akreditasiNote: "LAM Teknik — peringkat tertinggi Unggul",
    mapelPendukung: ["Fisika", "Matematika Tingkat Lanjut"],
    statusButaWarna: "Boleh Parsial",
    dayaTampungSnbt: 72,
    tingkatKeketatan: "Ketat",
    estimasiSkorMin: 525,
    estimasiSkorMax: 580,
    peminatNote: "Berakreditasi Unggul dengan persaingan konsisten tinggi.",
    belajarApaAja: [
      "Desain mekanik berbantuan komputer (CAD/CAM) dan manufaktur",
      "Termodinamika, perpindahan panas, dan mekanika fluida",
      "Konversi energi, turbin, dan sistem otomotif/kendaraan listrik",
      "Perawatan (maintenance) dan keandalan mesin industri",
    ],
    prospekKerja: [
      "Mechanical Design Engineer",
      "Maintenance & Reliability Engineer",
      "Energy, Migas & Manufacturing Engineer",
      "R&D Engineer Otomotif & Alat Berat",
    ],
    keywords: ["mesin", "otomotif", "cad", "manufaktur", "energi", "fisika", "mobil", "turbin"],
    cocokUntuk: "Kamu menyukai fisika mekanika, otomotif, desain komponen 3D, dan sistem konversi energi.",
    iconName: "Cog",
  },
  {
    id: "teknik-kimia",
    name: "Teknik Kimia",
    shortName: "T. Kimia",
    faculty: "FTI",
    tagline: "Rancang pabrik dan proses pengolahan bahan baku jadi produk bernilai tinggi.",
    summary:
      "Berfokus pada perancangan proses industri yang mengubah bahan mentah (energi, petrokimia, oleokimia, bioenergi) menjadi produk bermanfaat secara efisien dan aman.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "LAM Teknik — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Kimia", "Matematika Tingkat Lanjut", "Fisika"],
    statusButaWarna: "Wajib Normal",
    dayaTampungSnbt: 93,
    tingkatKeketatan: "Ketat",
    estimasiSkorMin: 540,
    estimasiSkorMax: 590,
    peminatNote: "Diminati karena prospek luas di petrokimia, energi, dan FMCG.",
    belajarApaAja: [
      "Neraca massa, neraca energi, dan termodinamika teknik kimia",
      "Operasi teknik kimia, reaktor, dan pemisahan bahan",
      "Perancangan pabrik kimia, simulasi proses, dan keselamatan pabrik",
      "Teknologi bioenergi, polimer, dan pengolahan sawit/oleokimia",
    ],
    prospekKerja: [
      "Process Engineer di Pabrik Petrokimia, Migas, & FMCG",
      "Production & Plant Operations Engineer",
      "Quality Control & HSE Engineer",
      "Peneliti Bioenergi & Teknologi Proses Hijau",
    ],
    keywords: ["kimia", "pabrik", "proses", "petrokimia", "energi", "sawit", "fmcg", "reaktor"],
    cocokUntuk: "Kamu kuat di Kimia dan Matematika serta tertarik merancang proses industri skala pabrik.",
    iconName: "FlaskConical",
  },
  {
    id: "teknik-geologi",
    name: "Teknik Geologi",
    shortName: "T. Geologi",
    faculty: "FTI",
    tagline: "Membaca sejarah bumi untuk eksplorasi sumber daya dan mitigasi bencana.",
    summary:
      "Mempelajari struktur batuan, tektonik, sumber daya mineral dan panas bumi, hidrogeologi, serta pemetaan geologi untuk pembangunan dan kebencanaan.",
    akreditasi: "Baik",
    akreditasiNote: "LAM Teknik (SK No. 0274/SK/LAM Teknik/AS/VIII/2023, s.d. Agu 2028)",
    mapelPendukung: ["Fisika", "Kimia", "Geografi"],
    statusButaWarna: "Wajib Normal",
    dayaTampungSnbt: 75,
    tingkatKeketatan: "Ketat",
    estimasiSkorMin: 530,
    estimasiSkorMax: 590,
    peminatNote: "Masuk jajaran prodi kebumian favorit dengan banyak peminat.",
    belajarApaAja: [
      "Mineralogi, petrologi (ilmu batuan), dan stratigrafi",
      "Pemetaan geologi lapangan dan geologi struktur",
      "Eksplorasi minyak, gas, panas bumi, dan mineral",
      "Geologi teknik dan mitigasi bencana geologi (gempa/longsor)",
    ],
    prospekKerja: [
      "Exploration Geologist (Tambang, Migas, & Geotermal)",
      "Engineering Geologist untuk Proyek Infrastruktur",
      "Hydrogeologist & Konsultan Kebencanaan",
      "Peneliti Badan Geologi / Kementerian ESDM",
    ],
    keywords: ["geologi", "batuan", "bumi", "gunung", "gempa", "geografi", "tambang", "lapangan"],
    cocokUntuk: "Kamu suka eksplorasi alam terbuka, tertarik pada batuan, gunung api, kebencanaan, dan sumber daya bumi.",
    iconName: "Mountain",
  },
  {
    id: "teknik-geofisika",
    name: "Teknik Geofisika",
    shortName: "T. Geofisika",
    faculty: "FTI",
    tagline: "Memetakan bawah permukaan bumi pakai metode fisika dan gelombang seismik.",
    summary:
      "Menggunakan prinsip fisika (seismik, gravitasi, geomagnetik, geolistrik) untuk memindai isi bumi guna pencarian migas, panas bumi, air tanah, dan mitigasi gempa.",
    akreditasi: "Unggul",
    akreditasiNote: "LAM Teknik — peringkat tertinggi Unggul",
    mapelPendukung: ["Fisika", "Matematika Tingkat Lanjut"],
    statusButaWarna: "Boleh Parsial",
    dayaTampungSnbt: 120,
    tingkatKeketatan: "Moderat",
    estimasiSkorMin: 520,
    estimasiSkorMax: 575,
    peminatNote: "Berakreditasi Unggul dengan kuota kursi SNBT cukup besar (±120).",
    belajarApaAja: [
      "Metode seismik, geolistrik, gravitasi, dan geomagnetik",
      "Pengolahan sinyal dan pemodelan komputasi geofisika",
      "Eksplorasi panas bumi (geotermal), migas, dan mineral",
      "Seismologi dan pemantauan gempa/tsunami",
    ],
    prospekKerja: [
      "Geophysicist di Industri Migas, Tambang, & Geotermal",
      "Seismic Data Processor & Interpreter",
      "Analis Kebencanaan & Seismologi (BMKG / PVMBG)",
      "Konsultan Survei Bawah Permukaan & Geoteknik",
    ],
    keywords: ["geofisika", "seismik", "gempa", "panas bumi", "fisika", "bumi", "migas", "bmkg"],
    cocokUntuk: "Kamu kuat di Fisika dan pengolahan data serta ingin mengeksplorasi struktur bawah permukaan bumi.",
    iconName: "Radio",
  },
  {
    id: "teknik-material",
    name: "Teknik Material",
    shortName: "T. Material",
    faculty: "FTI",
    tagline: "Rekayasa logam, polimer, keramik, hingga nanomaterial masa depan.",
    summary:
      "Mempelajari hubungan antara struktur mikro, proses pembuatan, dan sifat bahan untuk menciptakan material ringan, kuat, tahan korosi, dan ramah lingkungan.",
    akreditasi: "Unggul",
    akreditasiNote: "LAM Teknik — peringkat tertinggi Unggul",
    mapelPendukung: ["Fisika", "Kimia", "Matematika Tingkat Lanjut"],
    statusButaWarna: "Boleh Parsial",
    dayaTampungSnbt: 75,
    tingkatKeketatan: "Moderat",
    estimasiSkorMin: 505,
    estimasiSkorMax: 560,
    peminatNote: "Berakreditasi Unggul dengan persaingan cukup seimbang.",
    belajarApaAja: [
      "Metalurgi fisik, polimer, keramik, dan komposit modern",
      "Karakterisasi material, uji kekuatan, dan analisis kegagalan",
      "Teknologi baterai, semikonduktor, dan biomaterial",
      "Pengendalian korosi dan rekayasa permukaan",
    ],
    prospekKerja: [
      "Materials & Metallurgy Engineer",
      "Quality Control & Failure Analysis Specialist",
      "Corrosion & Inspection Engineer (Migas / Manufaktur)",
      "Peneliti Nanomaterial & Energi Baterai",
    ],
    keywords: ["material", "logam", "metalurgi", "baterai", "kimia", "fisika", "polimer", "nano"],
    cocokUntuk: "Kamu tertarik gabungan Fisika dan Kimia untuk meneliti serta merekayasa bahan teknologi mutakhir.",
    iconName: "Layers",
  },
  {
    id: "teknologi-pangan",
    name: "Teknologi Pangan",
    shortName: "Tek. Pangan",
    faculty: "FTI",
    tagline: "Inovasi pengolahan, keamanan gizi, dan kualitas produk makanan-minuman.",
    summary:
      "Mempelajari sains dan teknik di balik pengolahan bahan pangan dari pascapanen hingga produk makanan/minuman yang bergizi, higienis, halal, dan tahan lama.",
    akreditasi: "Unggul",
    akreditasiNote: "Peringkat tertinggi Unggul — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Kimia", "Biologi"],
    statusButaWarna: "Wajib Normal",
    dayaTampungSnbt: 87,
    tingkatKeketatan: "Ketat",
    estimasiSkorMin: 525,
    estimasiSkorMax: 580,
    peminatNote: "Berakreditasi Unggul dan diminati untuk karier industri F&B.",
    belajarApaAja: [
      "Kimia pangan, mikrobiologi pangan, dan analisis gizi",
      "Teknologi pengawetan, pengemasan, dan pengembangan produk baru",
      "Sistem jaminan mutu pangan (HACCP, ISO, sertifikasi halal)",
      "Pengolahan komoditas unggulan lokal Sumatera",
    ],
    prospekKerja: [
      "Food R&D & Product Development Specialist",
      "Quality Assurance / Quality Control (QA/QC) Industri F&B",
      "Auditor Keamanan Pangan & Halal (BPOM / LPPOM)",
      "Wirausaha Kuliner & Industri Pangan Modern",
    ],
    keywords: ["pangan", "makanan", "minuman", "gizi", "kimia", "biologi", "halal", "bpom"],
    cocokUntuk: "Kamu menyukai Kimia dan Biologi serta tertarik berinovasi menciptakan produk makanan dan minuman berkualitas.",
    iconName: "UtensilsCrossed",
  },
  {
    id: "teknik-fisika",
    name: "Teknik Fisika",
    shortName: "T. Fisika",
    faculty: "FTI",
    tagline: "Fisika terapan untuk gedung pintar, akustik, optik, energi, dan instrumentasi.",
    summary:
      "Menjembatani sains fisika murni dengan rekayasa multidisiplin: mulai dari rekayasa akustik, pencahayaan gedung hijau, fotonika, hingga sistem instrumentasi industri.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "LAM Teknik — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Fisika", "Matematika Tingkat Lanjut"],
    statusButaWarna: "Boleh Parsial",
    dayaTampungSnbt: 57,
    tingkatKeketatan: "Peluang Tinggi",
    estimasiSkorMin: 470,
    estimasiSkorMax: 530,
    peminatNote: "Prodi akreditasi Baik Sekali dengan peluang lolos yang relatif terbuka.",
    belajarApaAja: [
      "Fisika bangunan, akustik ruang, dan efisiensi energi gedung",
      "Instrumentasi presisi, sensor, dan kontrol proses industri",
      "Optik, laser, fotonika, dan pemodelan sistem fisis",
      "Teknologi energi terbarukan dan audit energi",
    ],
    prospekKerja: [
      "Instrumentation & Control Engineer",
      "Green Building & Energy Audit Consultant",
      "Acoustic & Lighting Engineer",
      "R&D Engineer di Industri Teknologi Tinggi",
    ],
    keywords: ["fisika", "akustik", "energi", "sensor", "optik", "gedung hijau", "instrumentasi"],
    cocokUntuk: "Kamu suka memecahkan problem teknik multidisiplin berbasis Fisika terapan dan efisiensi energi.",
    iconName: "Atom",
  },
  {
    id: "teknik-biosistem",
    name: "Teknik Biosistem",
    shortName: "T. Biosistem",
    faculty: "FTI",
    tagline: "Smart farming, drone pertanian, bioenergi, dan mekanisasi sistem hayati.",
    summary:
      "Menerapkan rekayasa mesin, sensor IoT, dan otomasi pada sektor pertanian, lingkungan hayati, dan biomassa untuk mewujudkan pertanian modern berkelanjutan.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "LAM Teknik — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Biologi", "Fisika", "Matematika Tingkat Lanjut"],
    statusButaWarna: "Boleh Total",
    dayaTampungSnbt: 75,
    tingkatKeketatan: "Moderat",
    estimasiSkorMin: 485,
    estimasiSkorMax: 540,
    peminatNote: "Akreditasi Baik Sekali dengan prospek kuat di agroteknologi modern.",
    belajarApaAja: [
      "Pertanian presisi (smart farming), sensor IoT, dan drone agrikultur",
      "Alat dan mesin pertanian (alsintan) serta pascapanen",
      "Rekayasa irigasi, rumah kaca cerdas (smart greenhouse)",
      "Bioenergi dan pengolahan biomassa ramah lingkungan",
    ],
    prospekKerja: [
      "Agritech & Smart Farming Engineer",
      "Agricultural Machinery & Irrigation Engineer",
      "Bioenergy & Sustainability Specialist",
      "Konsultan Agribisnis & Perkebunan Modern",
    ],
    keywords: ["biosistem", "pertanian", "smart farming", "drone", "biologi", "fisika", "bioenergi"],
    cocokUntuk: "Kamu ingin menggabungkan teknologi otomasi/rekayasa dengan sektor pertanian dan keberlanjutan hayati.",
    iconName: "Sprout",
  },
  {
    id: "teknologi-industri-pertanian",
    name: "Teknologi Industri Pertanian",
    shortName: "TIP (Agroindustri)",
    faculty: "FTI",
    tagline: "Ubah hasil bumi & perkebunan jadi produk agroindustri bernilai ekspor.",
    summary:
      "Memadukan teknologi proses, rekayasa mutu, dan manajemen bisnis agroindustri untuk mengolah komoditas pertanian/perkebunan (kopi, kakao, sawit, karet) menjadi produk siap pasar.",
    akreditasi: "Terakreditasi",
    akreditasiNote: "LAM PTIP (SK No. 038/SK/LAMPTIP/Ak.T/S/XI/2026, berlaku s.d. Nov 2031)",
    mapelPendukung: ["Biologi", "Kimia", "Ekonomi"],
    statusButaWarna: "Wajib Normal",
    dayaTampungSnbt: 90,
    tingkatKeketatan: "Moderat",
    estimasiSkorMin: 495,
    estimasiSkorMax: 550,
    peminatNote: "Kuat di ekosistem agroindustri Lampung & Sumatera dengan daya tampung luas.",
    belajarApaAja: [
      "Teknologi pengolahan hasil perkebunan dan agroindustri",
      "Manajemen mutu, rantai pasok, dan kelayakan bisnis agro",
      "Pengemasan produk, pemasaran, dan rekayasa limbah agro",
      "Analisis ekonomi dan kewirausahaan berbasis sumber daya alam",
    ],
    prospekKerja: [
      "Agroindustry Operations & Supply Chain Manager",
      "Quality Control & Production Supervisor Perkebunan/F&B",
      "Agribusiness Analyst di Perbankan / BUMN Perkebunan",
      "Agro-entrepreneur & Eksportir Komoditas",
    ],
    keywords: ["pertanian", "agroindustri", "bisnis", "ekonomi", "kopi", "sawit", "manajemen", "biologi"],
    cocokUntuk: "Kamu tertarik pada bisnis dan manajemen industri yang mengolah hasil pertanian serta perkebunan unggulan.",
    iconName: "Wheat",
  },
  {
    id: "rekayasa-kehutanan",
    name: "Rekayasa Kehutanan",
    shortName: "Rek. Kehutanan",
    faculty: "FTI",
    tagline: "Konservasi hutan tropis, karbon hijau, dan pemanfaatan biomassa berkelanjutan.",
    summary:
      "Mempelajari teknologi pengelolaan hutan tropis, pemetaan GIS kehutanan, rehabilitasi ekosistem, ekonomi karbon, dan pengolahan hasil hutan non-kayu secara lestari.",
    akreditasi: "Terakreditasi",
    akreditasiNote: "LAM PTIP (SK No. 141/SK/LAMPTIP/Ak.T/S/XI/2026, berlaku s.d. Nov 2031)",
    mapelPendukung: ["Biologi", "Geografi"],
    statusButaWarna: "Boleh Parsial",
    dayaTampungSnbt: 78,
    tingkatKeketatan: "Peluang Tinggi",
    estimasiSkorMin: 470,
    estimasiSkorMax: 525,
    peminatNote: "Peluang masuk cukup terbuka dengan isu lingkungan & carbon credit yang makin relevan.",
    belajarApaAja: [
      "Silvikultur, ekologi hutan tropis, dan konservasi satwa",
      "Pemetaan kehutanan berbasis drone dan GIS",
      "Teknologi biomassa, hasil hutan bukan kayu, dan ekowisata",
      "Pengukuran cadangan karbon (carbon accounting) & mitigasi iklim",
    ],
    prospekKerja: [
      "Forestry & Conservation Engineer",
      "Carbon Project & ESG Sustainability Analyst",
      "GIS & Remote Sensing Specialist Kehutanan",
      "ASN Kementerian Kehutanan / NGO Lingkungan Global",
    ],
    keywords: ["hutan", "kehutanan", "alam", "konservasi", "karbon", "biologi", "geografi", "iklim"],
    cocokUntuk: "Kamu mencintai alam, peduli pelestarian hutan dan iklim, serta suka kombinasi riset lapangan dan teknologi pemetaan.",
    iconName: "Trees",
  },
  {
    id: "teknik-telekomunikasi",
    name: "Teknik Telekomunikasi",
    shortName: "T. Telekomunikasi",
    faculty: "FTI",
    tagline: "Jaringan 5G, satelit, fiber optik, radar, dan konektivitas digital masa depan.",
    summary:
      "Fokus pada perancangan sistem komunikasi nirkabel (4G/5G/6G), antena, jaringan serat optik, komunikasi satelit, serta infrastruktur internet berkecepatan tinggi.",
    akreditasi: "Terakreditasi",
    akreditasiNote: "LAM Teknik (SK No. 0435/SK/LAM Teknik/AS/XII/2026, berlaku s.d. Des 2031)",
    mapelPendukung: ["Fisika", "Matematika Tingkat Lanjut", "Informatika"],
    statusButaWarna: "Boleh Parsial",
    dayaTampungSnbt: 57,
    tingkatKeketatan: "Moderat",
    estimasiSkorMin: 500,
    estimasiSkorMax: 555,
    peminatNote: "Prodi spesialis jaringan telekomunikasi dengan daya serap industri tech/operator.",
    belajarApaAja: [
      "Sistem komunikasi seluler (5G), radar, dan desain antena",
      "Jaringan fiber optik, routing, dan keamanan jaringan",
      "Komunikasi satelit dan teknologi Internet of Things (IoT)",
      "Pemrosesan sinyal digital dan gelombang elektromagnetik",
    ],
    prospekKerja: [
      "Telecommunication & RF Network Engineer (Telkom, Indosat, XL)",
      "Satellite & Fiber Optic Infrastructure Engineer",
      "Network Security & Cloud Connectivity Specialist",
      "IoT & Wireless Systems Developer",
    ],
    keywords: ["telekomunikasi", "5g", "jaringan", "internet", "satelit", "sinyal", "informatika", "fisika"],
    cocokUntuk: "Kamu penasaran bagaimana internet, jaringan 5G, fiber optik, dan komunikasi satelit bekerja di balik layar.",
    iconName: "Wifi",
  },
  {
    id: "teknik-sistem-energi",
    name: "Teknik Sistem Energi",
    shortName: "T. Sistem Energi",
    faculty: "FTI",
    tagline: "Transisi energi bersih: tenaga surya, panas bumi, angin, dan manajemen energi.",
    summary:
      "Menjawab tantangan krisis energi global melalui perancangan sistem pembangkit energi baru terbarukan (PLTS, geotermal, bioenergi), efisiensi energi, dan kebijakan transisi energi.",
    akreditasi: "Terakreditasi",
    akreditasiNote: "LAM Teknik (SK No. 0441/SK/LAM Teknik/AS/XII/2026, berlaku s.d. Des 2031)",
    mapelPendukung: ["Fisika", "Kimia", "Matematika Tingkat Lanjut"],
    statusButaWarna: "Boleh Total",
    dayaTampungSnbt: 60,
    tingkatKeketatan: "Moderat",
    estimasiSkorMin: 490,
    estimasiSkorMax: 545,
    peminatNote: "Prodi masa depan seiring target Net Zero Emission Indonesia.",
    belajarApaAja: [
      "Energi surya (PLTS), panas bumi, angin, hidro, dan bioenergi",
      "Audit energi, konservasi, dan penyimpanan energi (baterai/hidrogen)",
      "Pemodelan sistem ketenagalistrikan dan smart grid",
      "Ekonomi energi dan kebijakan transisi energi berkelanjutan",
    ],
    prospekKerja: [
      "Renewable Energy Project Engineer (PLTS / Geotermal)",
      "Energy Auditor & Efficiency Specialist",
      "Energy Policy & Net-Zero Consultant",
      "Engineer di BUMN Energi (PLN, Pertamina NRE) & IPP Global",
    ],
    keywords: ["energi", "terbarukan", "surya", "plts", "panas bumi", "hijau", "fisika", "listrik"],
    cocokUntuk: "Kamu ingin berada di garis depan transisi energi bersih seperti tenaga surya, panas bumi, dan smart grid.",
    iconName: "Zap",
  },
  {
    id: "teknik-biomedis",
    name: "Teknik Biomedis",
    shortName: "T. Biomedis",
    faculty: "FTI",
    tagline: "Merancang alat kesehatan modern, prostetik bionik, dan teknologi medis AI.",
    summary:
      "Menggabungkan ilmu teknik (elektronika, material, komputasi) dengan kedokteran dan biologi untuk menciptakan alat diagnostik, implan medis, serta pengolahan citra medis.",
    akreditasi: "Baik",
    akreditasiNote: "BAN-PT (SK No. 9920/SK/BAN-PT/Ak/S/XI/2022, s.d. Nov 2027)",
    mapelPendukung: ["Biologi", "Fisika", "Kimia"],
    statusButaWarna: "Wajib Normal",
    dayaTampungSnbt: 87,
    tingkatKeketatan: "Ketat",
    estimasiSkorMin: 525,
    estimasiSkorMax: 580,
    peminatNote: "Banyak diincar siswa peminat kesehatan yang juga menyukai teknologi.",
    belajarApaAja: [
      "Instrumentasi medis (ECG, MRI, USG, ventilator) & kalibrasi",
      "Biomaterial, biomekanika, dan rekayasa alat bantu prostetik",
      "Pengolahan sinyal dan citra medis berbasis AI",
      "Anatomi fisiologi manusia dan manajemen alat rumah sakit",
    ],
    prospekKerja: [
      "Biomedical / Clinical Engineer di Rumah Sakit Modern",
      "Medical Device R&D & Product Specialist",
      "Health-Tech & Medical AI Engineer",
      "Regulator & Penguji Mutu Alat Kesehatan (Kemenkes)",
    ],
    keywords: ["biomedis", "kesehatan", "medis", "alat medis", "dokter", "biologi", "fisika", "robot"],
    cocokUntuk: "Kamu tertarik dunia medis dan kesehatan tetapi lebih suka menciptakan alat dan teknologi kesehatannya.",
    iconName: "HeartPulse",
  },
  {
    id: "rekayasa-kosmetik",
    name: "Rekayasa Kosmetik",
    shortName: "Rek. Kosmetik",
    faculty: "FTI",
    tagline: "Prodi pertama di Indonesia untuk formulasi skincare, kosmetik, & parfum modern.",
    summary:
      "Mempelajari kimia formulasi, bahan alam nusantara, pengujian keamanan kulit, produksi skala industri, hingga regulasi BPOM dan bisnis brand kecantikan.",
    akreditasi: "Baik",
    akreditasiNote: "BAN-PT / LAM — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Kimia", "Biologi"],
    statusButaWarna: "Wajib Normal",
    dayaTampungSnbt: 63,
    tingkatKeketatan: "Ketat",
    estimasiSkorMin: 515,
    estimasiSkorMax: 570,
    peminatNote: "Prodi unik satu-satunya di Indonesia dengan peminat terus melonjak.",
    belajarApaAja: [
      "Formulasi skincare, make-up, haircare, dan wewangian",
      "Ekstraksi bahan aktif alami dan dermatologi dasar",
      "Uji stabilitas, keamanan produk, serta standar CPKB & BPOM",
      "Teknologi pengemasan kosmetik dan pengembangan merek (brand)",
    ],
    prospekKerja: [
      "Cosmetic Formulator & R&D Scientist",
      "Quality Control & Regulatory Affairs (BPOM / Halal)",
      "Product Development Manager di Industri Kecantikan",
      "Founder Brand Skincare / Kosmetik Independen",
    ],
    keywords: ["kosmetik", "skincare", "kecantikan", "parfum", "kimia", "biologi", "brand", "bpom"],
    cocokUntuk: "Kamu menyukai Kimia/Biologi, antusias dengan industri skincare dan kecantikan, serta ingin meracik produk sendiri.",
    iconName: "Sparkles",
  },
  {
    id: "rekayasa-minyak-dan-gas",
    name: "Rekayasa Minyak dan Gas",
    shortName: "Rek. Migas",
    faculty: "FTI",
    tagline: "Teknik pengeboran, reservoir, dan produksi energi minyak, gas, & panas bumi.",
    summary:
      "Mendalami karakter reservoir bawah tanah, teknik pemboran, produksi minyak dan gas bumi, serta pengelolaan energi hidrokarbon secara aman dan efisien.",
    akreditasi: "Baik",
    akreditasiNote: "BAN-PT / LAM — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Fisika", "Kimia", "Matematika Tingkat Lanjut"],
    statusButaWarna: "Wajib Normal",
    dayaTampungSnbt: 57,
    tingkatKeketatan: "Ketat",
    estimasiSkorMin: 540,
    estimasiSkorMax: 605,
    peminatNote: "Kuota selektif (±57 kursi SNBT) dengan peminat sektor energi tinggi.",
    belajarApaAja: [
      "Teknik reservoir, pemodelan cadangan, dan petrofisika",
      "Teknik pemboran (drilling) dan penyelesaian sumur",
      "Teknik produksi migas, pipa distribusi, dan fasilitas permukaan",
      "Ekonomi migas, K3 offshore/onshore, dan transisi geotermal",
    ],
    prospekKerja: [
      "Reservoir & Petroleum Engineer",
      "Drilling & Well Completion Engineer",
      "Production & Field Operations Engineer (Pertamina / KKKS)",
      "Geothermal & Energy Transition Engineer",
    ],
    keywords: ["migas", "minyak", "gas", "perminyakan", "energi", "fisika", "kimia", "tambang"],
    cocokUntuk: "Kamu tertantang berkarier di industri energi minyak, gas, dan panas bumi dengan basis kuat Fisika-Kimia.",
    iconName: "Flame",
  },
  {
    id: "rekayasa-instrumentasi-dan-automasi",
    name: "Rekayasa Instrumentasi dan Automasi",
    shortName: "Rek. Instrumentasi & Automasi",
    faculty: "FTI",
    tagline: "Otak di balik pabrik pintar (Industri 4.0), PLC, sensor, dan robot industri.",
    summary:
      "Berfokus pada perancangan sistem pengukuran presisi, sensor industri, pemrograman PLC/SCADA, dan otomasi mesin untuk pabrik modern dan sistem cerdas.",
    akreditasi: "Baik",
    akreditasiNote: "BAN-PT / LAM — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Fisika", "Matematika Tingkat Lanjut", "Informatika"],
    statusButaWarna: "Boleh Parsial",
    dayaTampungSnbt: 63,
    tingkatKeketatan: "Peluang Tinggi",
    estimasiSkorMin: 460,
    estimasiSkorMax: 520,
    peminatNote: "Peluang lolos sangat menarik dengan kebutuhan tinggi di manufaktur 4.0.",
    belajarApaAja: [
      "Pemrograman PLC, SCADA, dan kontrol proses industri",
      "Teknologi sensor cerdas, aktuator, dan kalibrasi instrumen",
      "Industrial IoT (IIoT), robotika manufaktur, dan mekatronika",
      "Keandalan sistem otomasi pabrik pintar",
    ],
    prospekKerja: [
      "Automation & PLC Control Engineer",
      "Instrumentation Engineer (Migas, Manufaktur, Pembangkit)",
      "Industrial Robotics & IIoT Specialist",
      "System Integrator Industri 4.0",
    ],
    keywords: ["automasi", "otomasi", "plc", "robot", "sensor", "industri 4.0", "fisika", "informatika"],
    cocokUntuk: "Kamu menyukai kombinasi elektronika, pemrograman kendali, dan membuat mesin industri bekerja otomatis.",
    iconName: "Gauge",
  },
  {
    id: "rekayasa-keolahragaan",
    name: "Rekayasa Keolahragaan",
    shortName: "Rek. Keolahragaan",
    faculty: "FTI",
    tagline: "Padukan sport science, biomekanika, dan teknologi analitik performa atlet.",
    summary:
      "Prodi inovatif yang menggabungkan ilmu keolahragaan dengan rekayasa teknologi — mulai dari biomekanika gerak, perangkat wearable atlet, data analitik olahraga, hingga manajemen event sport.",
    akreditasi: "Baik",
    akreditasiNote: "BAN-PT / LAM — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["PJOK", "Biologi", "Fisika"],
    statusButaWarna: "Boleh Parsial",
    dayaTampungSnbt: 45,
    tingkatKeketatan: "Peluang Tinggi",
    estimasiSkorMin: 460,
    estimasiSkorMax: 515,
    peminatNote: "Prodi unik berbasis sport-tech dengan persaingan masih terbuka.",
    belajarApaAja: [
      "Biomekanika gerak manusia dan fisiologi olahraga",
      "Teknologi perangkat wearable, sensor performa, dan sport analytics",
      "Perancangan fasilitas, peralatan olahraga, dan pencegahan cedera",
      "Manajemen industri olahraga dan nutrisi kebugaran",
    ],
    prospekKerja: [
      "Sports Performance & Biomechanics Analyst",
      "Sport-Tech & Equipment Engineer",
      "Manajer Fasilitas & Event Olahraga Profesional",
      "Konsultan Kebugaran & Sport Science Klub/Nasional",
    ],
    keywords: ["olahraga", "sport", "pjok", "atlet", "biomekanika", "kebugaran", "biologi", "fisika"],
    cocokUntuk: "Kamu antusias dengan dunia olahraga dan ingin menggabungkannya dengan sains serta teknologi performa.",
    iconName: "Activity",
  },

  // =========================================================================
  // FAKULTAS TEKNOLOGI INFRASTRUKTUR & KEWILAYAHAN (FTIK) — 11 Program Studi S1
  // =========================================================================
  {
    id: "teknik-sipil",
    name: "Teknik Sipil",
    shortName: "T. Sipil",
    faculty: "FTIK",
    tagline: "Membangun gedung tahan gempa, jembatan, jalan tol, bandara, dan bendungan.",
    summary:
      "Mempelajari perencanaan, perhitungan struktur, geoteknik, transportasi, sumber daya air, hingga manajemen konstruksi proyek infrastruktur besar.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "LAM Teknik — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Fisika", "Matematika Tingkat Lanjut"],
    statusButaWarna: "Boleh Total",
    dayaTampungSnbt: 117,
    tingkatKeketatan: "Sangat Ketat",
    estimasiSkorMin: 550,
    estimasiSkorMax: 610,
    peminatNote: "Masuk 5 besar peminat tertinggi di ITERA (±750+ pendaftar SNBT).",
    belajarApaAja: [
      "Analisis struktur beton, baja, dan bangunan tahan gempa",
      "Geoteknik (mekanika tanah, pondasi, dan kestabilan lereng)",
      "Rekayasa transportasi, jalan raya, dan jembatan",
      "Manajemen proyek konstruksi dan estimasi biaya (RAB)",
    ],
    prospekKerja: [
      "Structural & Civil Engineer",
      "Site / Project Manager BUMN Karya & Kontraktor",
      "Konsultan Perencana Infrastruktur & Transportasi",
      "ASN Kementerian PUPR & Pemerintah Daerah",
    ],
    keywords: ["sipil", "bangunan", "gedung", "jembatan", "konstruksi", "proyek", "jalan", "fisika"],
    cocokUntuk: "Kamu tertarik pada proyek konstruksi fisik, perhitungan struktur, dan pembangunan infrastruktur publik.",
    iconName: "Building2",
  },
  {
    id: "pwk",
    name: "Perencanaan Wilayah dan Kota (PWK)",
    shortName: "PWK (Planologi)",
    faculty: "FTIK",
    tagline: "Merancang kota masa depan: tata ruang, transportasi, smart city, & kebijakan.",
    summary:
      "Menggabungkan aspek spasial, sosial, ekonomi, dan lingkungan untuk menata wilayah, kota, dan desa agar nyaman dihuni, bebas macet, dan berkelanjutan.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "BAN-PT — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Ekonomi", "Geografi", "Matematika"],
    statusButaWarna: "Boleh Total",
    dayaTampungSnbt: 126,
    tingkatKeketatan: "Ketat",
    estimasiSkorMin: 530,
    estimasiSkorMax: 590,
    peminatNote: "Favorit bagi peminat Ekonomi, Geografi, dan kebijakan tata ruang.",
    belajarApaAja: [
      "Perencanaan tata ruang kota, wilayah, dan kawasan pariwisata",
      "Pemetaan digital & Sistem Informasi Geografis (SIG/GIS)",
      "Analisis kependudukan, sosial-ekonomi regional, dan transportasi",
      "Konsep Smart City dan mitigasi bencana perkotaan",
    ],
    prospekKerja: [
      "Urban & Regional Planner (Konsultan Tata Ruang)",
      "Analis Kebijakan Pembangunan (Bappenas, Bappeda, ATR/BPN)",
      "GIS & Spatial Data Analyst",
      "Real Estate & Property Feasibility Analyst",
    ],
    keywords: ["pwk", "planologi", "kota", "tata ruang", "ekonomi", "geografi", "sosiologi", "smart city", "gis"],
    cocokUntuk: "Kamu suka melihat gambaran besar, menyukai Geografi/Ekonomi, dan ingin menata kota serta kebijakan publik.",
    iconName: "Map",
  },
  {
    id: "arsitektur",
    name: "Arsitektur",
    shortName: "Arsitektur",
    faculty: "FTIK",
    tagline: "Memadukan kreativitas desain ruang, estetika tropis, dan rekayasa bangunan.",
    summary:
      "Mendalami perancangan bangunan hunian hingga ruang publik yang estetis, fungsional, kontekstual terhadap iklim tropis Sumatera, dan ramah lingkungan.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "BAN-PT — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Matematika", "Fisika", "Seni Budaya"],
    statusButaWarna: "Wajib Normal",
    dayaTampungSnbt: 90,
    tingkatKeketatan: "Ketat",
    estimasiSkorMin: 525,
    estimasiSkorMax: 580,
    peminatNote: "Konsisten menjadi salah satu prodi paling diminati di FTIK.",
    belajarApaAja: [
      "Studio perancangan arsitektur bangunan dan ruang publik",
      "Pemodelan 3D, CAD, dan Building Information Modeling (BIM/Revit)",
      "Arsitektur tropis, bangunan hijau, dan desain interior",
      "Struktur bangunan dasar, pencahayaan, dan pembuatan maket",
    ],
    prospekKerja: [
      "Arsitek Profesional (Firma / Praktik Mandiri)",
      "Interior & Spatial Designer",
      "BIM Specialist & 3D Architectural Visualizer",
      "Property Developer & Konsultan Green Building",
    ],
    keywords: ["arsitektur", "desain", "bangunan", "rumah", "gambar", "interior", "seni budaya", "3d"],
    cocokUntuk: "Kamu memiliki rasa estetika ruang yang kuat, gemar menggambar/mendesain, dan ingin merancang bangunan ikonik.",
    iconName: "Compass",
  },
  {
    id: "teknik-lingkungan",
    name: "Teknik Lingkungan",
    shortName: "T. Lingkungan",
    faculty: "FTIK",
    tagline: "Teknologi air bersih, pengolahan limbah, pengendalian polusi, & ESG industri.",
    summary:
      "Mengatasi masalah pencemaran air, udara, dan tanah melalui rekayasa instalasi pengolahan air/limbah, ekonomi sirkular, AMDAL, dan audit keberlanjutan industri.",
    akreditasi: "Unggul",
    akreditasiNote: "LAM Teknik — SK Terbaru Desember 2026 (Unggul)",
    mapelPendukung: ["Kimia", "Biologi", "Fisika"],
    statusButaWarna: "Wajib Normal",
    dayaTampungSnbt: 87,
    tingkatKeketatan: "Ketat",
    estimasiSkorMin: 520,
    estimasiSkorMax: 575,
    peminatNote: "Baru meraih peringkat Unggul (Des 2026) dengan prospek ESG luas.",
    belajarApaAja: [
      "Teknologi pengolahan air minum dan air limbah industri",
      "Manajemen persampahan modern dan limbah B3",
      "Pengendalian pencemaran udara dan pemodelan kualitas lingkungan",
      "Penyusunan AMDAL, audit lingkungan, dan standar ESG",
    ],
    prospekKerja: [
      "Environmental & Sustainability Engineer",
      "ESG (Environmental, Social & Governance) Officer",
      "Konsultan AMDAL & HSE di BUMN / Perusahaan Global",
      "Spesialis Pengolahan Air & Ekonomi Sirkular",
    ],
    keywords: ["lingkungan", "air", "limbah", "amdal", "esg", "kimia", "biologi", "iklim", "hijau"],
    cocokUntuk: "Kamu peduli keberlanjutan bumi dan ingin merancang solusi teknik nyata untuk air bersih serta pengelolaan limbah.",
    iconName: "Leaf",
  },
  {
    id: "teknik-geomatika",
    name: "Teknik Geomatika",
    shortName: "T. Geomatika",
    faculty: "FTIK",
    tagline: "Pemetaan presisi dengan satelit, drone LiDAR, GPS geodetik, dan WebGIS.",
    summary:
      "Berfokus pada pengumpulan, pemrosesan, dan analisis data spasial permukaan bumi maupun laut menggunakan drone, citra satelit, fotogrametri, dan survei kadaster.",
    akreditasi: "Unggul",
    akreditasiNote: "LAM Teknik — SK Terbaru Desember 2026 (Unggul)",
    mapelPendukung: ["Fisika", "Matematika Tingkat Lanjut", "Geografi"],
    statusButaWarna: "Wajib Normal",
    dayaTampungSnbt: 90,
    tingkatKeketatan: "Moderat",
    estimasiSkorMin: 480,
    estimasiSkorMax: 540,
    peminatNote: "Baru meraih akreditasi Unggul (Des 2026) dengan persaingan strategis.",
    belajarApaAja: [
      "Survei pemetaan terestris, GPS/GNSS geodetik, dan hidrografi",
      "Fotogrametri drone, LiDAR, dan penginderaan jauh satelit",
      "Sistem Informasi Geografis (GIS) dan pemetaan digital 3D",
      "Kadastral/pertanahan dan pemetaan batas wilayah",
    ],
    prospekKerja: [
      "Geomatics & Survey Engineer (Tambang, Infrastruktur, Migas)",
      "GIS & Drone Mapping Specialist",
      "ASN Kementerian ATR/BPN & Badan Informasi Geospasial (BIG)",
      "Konsultan Pemetaan Digital & Smart Mapping",
    ],
    keywords: ["geomatika", "peta", "drone", "satelit", "gis", "geografi", "survei", "lidar"],
    cocokUntuk: "Kamu menyukai teknologi pemetaan, drone, satelit, dan survei geospasial baik di lapangan maupun komputer.",
    iconName: "Globe",
  },
  {
    id: "teknik-kelautan",
    name: "Teknik Kelautan",
    shortName: "T. Kelautan",
    faculty: "FTIK",
    tagline: "Rekayasa pelabuhan, anjungan lepas pantai, pelindung pantai, & energi laut.",
    summary:
      "Merancang infrastruktur pesisir dan lepas pantai seperti pelabuhan, pemecah gelombang, pipa bawah laut, hingga pemanfaatan energi arus dan gelombang laut.",
    akreditasi: "Unggul",
    akreditasiNote: "LAM Teknik — peringkat tertinggi Unggul",
    mapelPendukung: ["Fisika", "Matematika Tingkat Lanjut"],
    statusButaWarna: "Boleh Total",
    dayaTampungSnbt: 57,
    tingkatKeketatan: "Moderat",
    estimasiSkorMin: 500,
    estimasiSkorMax: 560,
    peminatNote: "Berakreditasi Unggul dengan peran vital di negara maritim Indonesia.",
    belajarApaAja: [
      "Hidrodinamika gelombang, arus, dan pasang surut laut",
      "Perencanaan pelabuhan, dermaga, dan struktur pelindung pantai",
      "Struktur bangunan lepas pantai (offshore) & pipa bawah laut",
      "Mitigasi abrasi, tsunami, dan rekayasa energi laut",
    ],
    prospekKerja: [
      "Coastal & Port Engineer (Pelindo / BUMN Karya)",
      "Offshore Structural Engineer (Industri Migas Lepas Pantai)",
      "Konsultan Rekayasa Pesisir & Maritim",
      "ASN Kementerian Kelautan, Perhubungan, & PUPR",
    ],
    keywords: ["kelautan", "laut", "pelabuhan", "maritim", "pantai", "offshore", "fisika"],
    cocokUntuk: "Kamu tertarik dengan dunia maritim serta perhitungan struktur pelabuhan, pesisir, dan anjungan lepas pantai.",
    iconName: "Anchor",
  },
  {
    id: "dkv",
    name: "Desain Komunikasi Visual (DKV)",
    shortName: "DKV",
    faculty: "FTIK",
    tagline: "Branding, ilustrasi, UI/UX, animasi, fotografi, dan produksi konten kreatif.",
    summary:
      "Mengasah kemampuan menyampaikan pesan secara visual lewat desain grafis, identitas merek, ilustrasi, animasi, videografi, hingga desain antarmuka produk digital.",
    akreditasi: "Baik",
    akreditasiNote: "BAN-PT (SK No. 6535/SK/BAN-PT/Ak/S/V/2026, berlaku Mei 2026–2031)",
    mapelPendukung: ["Seni Budaya", "Bahasa Indonesia", "Matematika"],
    statusButaWarna: "Wajib Normal",
    wajibPortofolio: true,
    dayaTampungSnbt: 75,
    tingkatKeketatan: "Ketat",
    estimasiSkorMin: 510,
    estimasiSkorMax: 570,
    peminatNote: "Wajib mengunggah portofolio bidang Seni Rupa/Desain di SNBP & SNBT.",
    belajarApaAja: [
      "Desain grafis, tipografi, dan perancangan identitas merek (branding)",
      "Ilustrasi digital, komik, dan desain karakter",
      "Fotografi, videografi, motion graphic, dan animasi 2D/3D",
      "Desain UI/UX produk digital, kemasan, dan kampanye kreatif",
    ],
    prospekKerja: [
      "Brand & Graphic Designer",
      "UI/UX & Product Designer di Perusahaan Teknologi",
      "Illustrator, Motion Designer, & Animator",
      "Creative / Art Director di Agensi & Media",
    ],
    keywords: ["dkv", "desain", "seni budaya", "gambar", "ilustrasi", "animasi", "video", "foto", "ui ux", "branding", "portofolio"],
    cocokUntuk: "Kamu ekspresif secara visual, hobi menggambar/editing, dan ingin berkarier di industri kreatif serta digital.",
    iconName: "Palette",
  },
  {
    id: "arsitektur-lanskap",
    name: "Arsitektur Lanskap",
    shortName: "Arsitektur Lanskap",
    faculty: "FTIK",
    tagline: "Menata taman kota, ruang terbuka hijau, kawasan wisata, & ekologi tapak.",
    summary:
      "Memadukan seni desain ruang luar dengan ilmu ekologi tanaman untuk merancang taman kota, resor ekowisata, kebun raya, dan lanskap kota tahan iklim.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "BAN-PT — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Biologi", "Seni Budaya", "Matematika"],
    statusButaWarna: "Wajib Normal",
    dayaTampungSnbt: 60,
    tingkatKeketatan: "Peluang Tinggi",
    estimasiSkorMin: 460,
    estimasiSkorMax: 520,
    peminatNote: "Akreditasi Baik Sekali dengan peluang masuk yang relatif tinggi.",
    belajarApaAja: [
      "Desain tapak, taman kota, dan ruang terbuka hijau publik",
      "Ekologi lanskap dan pemilihan vegetasi tropis",
      "Perancangan kawasan resor, taman wisata, dan konservasi",
      "Pemodelan visual ruang luar 3D dan tata drainase hijau",
    ],
    prospekKerja: [
      "Landscape Architect (Firma Desain / Properti / Resor)",
      "Urban Green Space & Eco-Tourism Planner",
      "Konsultan Rehabilitasi Lanskap & Taman Publik",
      "Pengelola Kebun Raya & Kawasan Konservasi",
    ],
    keywords: ["lanskap", "taman", "desain", "alam", "biologi", "seni budaya", "hijau", "wisata"],
    cocokUntuk: "Kamu menyukai desain visual sekaligus tanaman dan ekologi untuk menciptakan ruang luar yang asri dan estetis.",
    iconName: "Flower2",
  },
  {
    id: "teknik-perkeretaapian",
    name: "Teknik Perkeretaapian",
    shortName: "T. Perkeretaapian",
    faculty: "FTIK",
    tagline: "Prodi S1 perkeretaapian pertama di Indonesia: jalan rel, persinyalan, & MRT/KAI.",
    summary:
      "Menyiapkan insinyur spesialis transportasi rel modern — mencakup rekayasa jalan rel, sarana kereta, sistem persinyalan otomatis, hingga manajemen operasi kereta cepat dan MRT/LRT.",
    akreditasi: "Baik",
    akreditasiNote: "BAN-PT / LAM — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Fisika", "Matematika Tingkat Lanjut"],
    statusButaWarna: "Wajib Normal",
    dayaTampungSnbt: 54,
    tingkatKeketatan: "Moderat",
    estimasiSkorMin: 490,
    estimasiSkorMax: 550,
    peminatNote: "Prodi langka dengan prospek spesifik di KAI, MRT, LRT, dan Kemenhub.",
    belajarApaAja: [
      "Rekayasa prasarana jalan rel, jembatan kereta, dan stasiun",
      "Sistem persinyalan, telekomunikasi, dan kelistrikan kereta",
      "Dinamika sarana (lokomotif/kereta) dan keselamatan operasi",
      "Manajemen transportasi massal berbasis rel (KAI, LRT, MRT, HSR)",
    ],
    prospekKerja: [
      "Railway Infrastructure & Track Engineer",
      "Signaling & Railway Operations Specialist (PT KAI / MRT / LRT)",
      "Rolling Stock Engineer (PT INKA & Industri Kereta)",
      "ASN Direktorat Jenderal Perkeretaapian Kemenhub",
    ],
    keywords: ["kereta", "perkeretaapian", "mrt", "lrt", "kai", "transportasi", "rel", "fisika"],
    cocokUntuk: "Kamu tertarik dengan transportasi massal modern seperti kereta cepat, MRT/LRT, dan rekayasa prasarana rel.",
    iconName: "TrainFront",
  },
  {
    id: "rekayasa-tata-kelola-air-terpadu",
    name: "Rekayasa Tata Kelola Air Terpadu",
    shortName: "Rek. Tata Kelola Air",
    faculty: "FTIK",
    tagline: "Solusi banjir, kekeringan, pengelolaan DAS, dan ketahanan air nasional.",
    summary:
      "Mempelajari pengelolaan sumber daya air dari hulu hingga hilir: hidrologi, pengendalian banjir, irigasi cerdas, konservasi embung/waduk, dan tata kelola kebijakan air.",
    akreditasi: "Baik",
    akreditasiNote: "BAN-PT / LAM — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Fisika", "Geografi", "Biologi"],
    statusButaWarna: "Boleh Total",
    dayaTampungSnbt: 54,
    tingkatKeketatan: "Peluang Tinggi",
    estimasiSkorMin: 450,
    estimasiSkorMax: 510,
    peminatNote: "Prodi strategis baru dengan peluang masuk sangat terbuka.",
    belajarApaAja: [
      "Hidrologi, hidrolika, dan pemodelan daerah aliran sungai (DAS)",
      "Pengendalian banjir perkotaan dan mitigasi kekeringan",
      "Perencanaan embung, waduk, dan jaringan irigasi terpadu",
      "Kebijakan pengelolaan sumber daya air berkelanjutan",
    ],
    prospekKerja: [
      "Water Resources & Hydrology Engineer",
      "Konsultan Pengendalian Banjir & Irigasi",
      "Analis Pengelolaan DAS & Balai Wilayah Sungai (PUPR)",
      "Spesialis Ketahanan Air di Sektor Perkebunan & Industri",
    ],
    keywords: ["air", "banjir", "sungai", "hidrologi", "embung", "geografi", "fisika", "lingkungan"],
    cocokUntuk: "Kamu peduli isu banjir, krisis air bersih, dan ingin merancang sistem tata kelola air dari hulu ke hilir.",
    iconName: "Droplets",
  },
  {
    id: "pariwisata",
    name: "Pariwisata",
    shortName: "Pariwisata",
    faculty: "FTIK",
    tagline: "Pengembangan destinasi wisata berkelanjutan, hospitality, & digital tourism.",
    summary:
      "Menggabungkan perencanaan kawasan wisata, ekonomi kreatif, pemasaran digital pariwisata, dan manajemen perhotelan/event berbasis kekayaan alam dan budaya.",
    akreditasi: "Baik",
    akreditasiNote: "BAN-PT (SK No. 6462/SK/BAN-PT/Ak/S/V/2025, berlaku Mei 2025–2030)",
    mapelPendukung: ["Ekonomi", "Geografi", "Sosiologi", "Bahasa Inggris"],
    statusButaWarna: "Boleh Total",
    dayaTampungSnbt: 54,
    tingkatKeketatan: "Peluang Tinggi",
    estimasiSkorMin: 465,
    estimasiSkorMax: 525,
    peminatNote: "Sangat cocok bagi peminat Ekonomi, Sosiologi, Geografi, dan Bahasa Inggris.",
    belajarApaAja: [
      "Perencanaan dan pengembangan destinasi ekowisata & geopark",
      "Manajemen hospitality, MICE (event/konferensi), dan bisnis travel",
      "Digital tourism marketing dan pengalaman wisatawan",
      "Ekonomi kreatif serta pemberdayaan masyarakat wisata",
    ],
    prospekKerja: [
      "Tourism Destination Planner & Consultant",
      "Hospitality, Resort, & Event (MICE) Manager",
      "Digital Tourism & Travel Product Strategist",
      "ASN Kemenparekraf / Dinas Pariwisata Daerah",
    ],
    keywords: ["pariwisata", "wisata", "travel", "hotel", "event", "ekonomi", "sosiologi", "geografi", "bahasa inggris"],
    cocokUntuk: "Kamu komunikatif, menyukai Ekonomi/Geografi/Bahasa Inggris, dan tertarik mengembangkan destinasi wisata modern.",
    iconName: "Plane",
  },

  // =========================================================================
  // FAKULTAS SAINS (FS) — 9 Program Studi S1
  // =========================================================================
  {
    id: "farmasi",
    name: "Farmasi",
    shortName: "Farmasi",
    faculty: "FS",
    tagline: "Riset formulasi obat, bahan alam nusantara, skincare, dan farmasi klinis.",
    summary:
      "Mendalami ilmu kefarmasian mulai dari kimia obat, farmakologi, formulasi sediaan farmasi dan kosmetik, pemanfaatan herbal Sumatera, hingga layanan klinis.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "LAM-PTKes — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Biologi", "Kimia"],
    statusButaWarna: "Wajib Normal",
    dayaTampungSnbt: 105,
    tingkatKeketatan: "Sangat Ketat",
    estimasiSkorMin: 610,
    estimasiSkorMax: 670,
    peminatNote: "Peminat tertinggi ke-2 di ITERA (>1.400 pendaftar SNBT).",
    belajarApaAja: [
      "Farmakologi, toksikologi, dan mekanisme kerja obat di tubuh",
      "Formulasi obat, obat herbal terstandar, dan sediaan kosmetik",
      "Kimia medisinal, analisis mutu farmasi, dan mikrobiologi",
      "Farmasi klinis, komunitas, dan regulasi BPOM",
    ],
    prospekKerja: [
      "Apoteker Klinis / Industri (setelah Program Profesi Apoteker)",
      "R&D Formulator Obat, Suplemen, & Skincare",
      "Quality Control & Regulatory Affairs Industri Farmasi",
      "ASN BPOM / Kemenkes & Pengusaha Apotek",
    ],
    keywords: ["farmasi", "obat", "kesehatan", "apoteker", "kimia", "biologi", "medis", "skincare", "bpom"],
    cocokUntuk: "Kamu teliti, kuat di Kimia dan Biologi, serta ingin berkarier di dunia kesehatan, obat, atau industri farmasi.",
    iconName: "Pill",
  },
  {
    id: "sains-data",
    name: "Sains Data",
    shortName: "Sains Data",
    faculty: "FS",
    tagline: "Mengolah Big Data, statistika, Python, dan Machine Learning jadi keputusan tajam.",
    summary:
      "Memadukan statistika, matematika komputasi, pemrograman, dan kecerdasan buatan untuk membaca pola data bisnis, keuangan, media sosial, hingga riset ilmiah.",
    akreditasi: "Baik",
    akreditasiNote: "BAN-PT (SK No. 3024/SK/BAN-PT/Ak/S/VIII/2023, s.d. Agu 2028)",
    mapelPendukung: ["Matematika Tingkat Lanjut", "Informatika"],
    statusButaWarna: "Boleh Total",
    dayaTampungSnbt: 78,
    tingkatKeketatan: "Ketat",
    estimasiSkorMin: 540,
    estimasiSkorMax: 600,
    peminatNote: "Prodi era digital dengan tren peminat terus naik setiap tahun.",
    belajarApaAja: [
      "Pemrograman Python, SQL, R, dan infrastruktur Big Data",
      "Statistika terapan, probabilitas, dan visualisasi data interaktif",
      "Machine Learning, Deep Learning, dan Predictive Analytics",
      "Data Mining dan Business Intelligence",
    ],
    prospekKerja: [
      "Data Scientist di Perusahaan Tech & E-Commerce",
      "Data Analyst & Business Intelligence Specialist",
      "Machine Learning / AI Analyst",
      "Data Engineer di Perbankan & Fintech",
    ],
    keywords: ["sains data", "data", "statistik", "python", "ai", "coding", "informatika", "matematika tingkat lanjut", "bisnis"],
    cocokUntuk: "Kamu senang menganalisis pola angka, coding Python, dan menarik kesimpulan cerdas berbasis data.",
    iconName: "BarChart3",
  },
  {
    id: "sains-aktuaria",
    name: "Sains Aktuaria",
    shortName: "Sains Aktuaria",
    faculty: "FS",
    tagline: "Spesialis pemodelan risiko finansial, asuransi, investasi, & dana pensiun.",
    summary:
      "Mengaplikasikan matematika keuangan, probabilitas, statistika, dan ilmu ekonomi untuk menghitung serta mengelola risiko finansial di perbankan, asuransi, dan pasar modal.",
    akreditasi: "Unggul",
    akreditasiNote: "LAMSAMA — peringkat tertinggi Unggul",
    mapelPendukung: ["Matematika Tingkat Lanjut", "Ekonomi"],
    statusButaWarna: "Boleh Total",
    dayaTampungSnbt: 78,
    tingkatKeketatan: "Ketat",
    estimasiSkorMin: 520,
    estimasiSkorMax: 580,
    peminatNote: "Berakreditasi Unggul dengan profesi aktuaris berprospek penghasilan tinggi.",
    belajarApaAja: [
      "Matematika keuangan, teori risiko, dan probabilitas aktuaria",
      "Valuasi asuransi jiwa/umum, dana pensiun, dan jaminan sosial",
      "Ekonomi makro-mikro, akuntansi, dan manajemen investasi",
      "Pemodelan aktuaria komputasional & persiapan sertifikasi PAI",
    ],
    prospekKerja: [
      "Aktuaris Profesional (Asuransi & Reasuransi)",
      "Risk Management Specialist di Perbankan & OJK",
      "Financial, Pricing, & Investment Analyst",
      "Konsultan Dana Pensiun & Fintech",
    ],
    keywords: ["aktuaria", "keuangan", "uang", "bank", "asuransi", "investasi", "ekonomi", "matematika tingkat lanjut"],
    cocokUntuk: "Kamu kuat di Matematika dan tertarik dunia finansial, perbankan, investasi, serta analisis risiko.",
    iconName: "Calculator",
  },
  {
    id: "kimia",
    name: "Kimia",
    shortName: "Kimia",
    faculty: "FS",
    tagline: "Riset molekul, sintesis material fungsional, analisis lab, dan biokimia.",
    summary:
      "Mendalami kimia organik, anorganik, analitik, fisik, dan biokimia untuk penelitian obat, energi, pangan, material baru, serta pengujian laboratorium industri.",
    akreditasi: "Unggul",
    akreditasiNote: "LAMSAMA — peringkat tertinggi Unggul",
    mapelPendukung: ["Kimia"],
    statusButaWarna: "Wajib Normal",
    dayaTampungSnbt: 60,
    tingkatKeketatan: "Moderat",
    estimasiSkorMin: 490,
    estimasiSkorMax: 550,
    peminatNote: "Berakreditasi Unggul dengan kekuatan riset lab dan peluang masuk strategis.",
    belajarApaAja: [
      "Kimia organik, anorganik, analitik, fisik, dan biokimia",
      "Analisis instrumen lab (HPLC, GC-MS, Spektroskopi)",
      "Sintesis senyawa bahan alam, katalis, dan material maju",
      "Kimia lingkungan dan pengendalian mutu laboratorium",
    ],
    prospekKerja: [
      "Chemist & Lab Analyst di Industri Farmasi, Pangan, & Migas",
      "Quality Control (QC) & R&D Scientist",
      "Peneliti BRIN / Lembaga Riset Nasional & Akademisi",
      "Spesialis Analisis Forensik & Lingkungan",
    ],
    keywords: ["kimia", "lab", "molekul", "riset", "senyawa", "analisis", "biokimia"],
    cocokUntuk: "Kamu menyukai eksperimen laboratorium Kimia, analisis senyawa, dan riset ilmiah yang teliti.",
    iconName: "FlaskConical",
  },
  {
    id: "biologi",
    name: "Biologi",
    shortName: "Biologi",
    faculty: "FS",
    tagline: "Bioteknologi, genetika, mikrobiologi, dan keanekaragaman hayati tropis.",
    summary:
      "Mengeksplorasi sains hayati modern mulai dari biologi molekuler, rekayasa mikroba, kultur jaringan, hingga konservasi flora-fauna Sumatera bersama Kebun Raya ITERA.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "LAMSAMA — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Biologi"],
    statusButaWarna: "Wajib Normal",
    dayaTampungSnbt: 60,
    tingkatKeketatan: "Moderat",
    estimasiSkorMin: 480,
    estimasiSkorMax: 540,
    peminatNote: "Akreditasi Baik Sekali dengan dukungan fasilitas lab dan Kebun Raya ITERA.",
    belajarApaAja: [
      "Genetika, biologi molekuler, dan bioinformatika dasar",
      "Mikrobiologi pangan, industri, dan kesehatan",
      "Ekologi tropis dan konservasi biodiversitas Sumatera",
      "Kultur jaringan tumbuhan dan bioteknologi terapan",
    ],
    prospekKerja: [
      "Peneliti Bioteknologi & Biomedis (BRIN / Swasta)",
      "Mikrobiolog & QC Industri Pangan/Minuman/Farmasi",
      "Konsultan Konservasi & Keanekaragaman Hayati",
      "Bio-entrepreneur (Kultur Jaringan & Bioindustri)",
    ],
    keywords: ["biologi", "genetika", "dna", "mikroba", "hewan", "tumbuhan", "bioteknologi", "lab"],
    cocokUntuk: "Kamu gemar meneliti makhluk hidup, mikrobiologi, genetika, serta konservasi ekosistem tropis.",
    iconName: "Dna",
  },
  {
    id: "matematika",
    name: "Matematika",
    shortName: "Matematika",
    faculty: "FS",
    tagline: "Fondasi pemodelan komputasi, riset operasi, kriptografi, & analitik finansial.",
    summary:
      "Bukan sekadar berhitung — Matematika ITERA melatih pemodelan matematis untuk optimasi industri, keuangan kuantitatif, kriptografi digital, dan ilmu data.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "LAMSAMA — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Matematika Tingkat Lanjut"],
    statusButaWarna: "Boleh Total",
    dayaTampungSnbt: 60,
    tingkatKeketatan: "Moderat",
    estimasiSkorMin: 480,
    estimasiSkorMax: 540,
    peminatNote: "Akreditasi Baik Sekali dengan jalur karier fleksibel ke tech & finance.",
    belajarApaAja: [
      "Analisis matematika, aljabar, dan persamaan diferensial",
      "Pemodelan matematika, optimasi, dan riset operasi",
      "Statistika komputasi, kriptografi, dan teori graf",
      "Matematika keuangan dan komputasi ilmiah",
    ],
    prospekKerja: [
      "Quantitative & Operations Research Analyst",
      "Data & Business Intelligence Analyst",
      "Risk & Financial Modeler di Perbankan/Fintech",
      "Peneliti, Dosen, & Pengembang Algoritma",
    ],
    keywords: ["matematika", "matematika tingkat lanjut", "logika", "algoritma", "optimasi", "kriptografi", "analis"],
    cocokUntuk: "Kamu menyukai pembuktian logis, pemodelan matematika, dan pemecahan masalah abstrak maupun terapan.",
    iconName: "Sigma",
  },
  {
    id: "fisika",
    name: "Fisika",
    shortName: "Fisika",
    faculty: "FS",
    tagline: "Eksplorasi fisika material, energi, komputasi, nuklir-medis, & instrumentasi.",
    summary:
      "Membekali pemahaman fundamental hukum alam yang diterapkan pada pengembangan material maju, fisika medis, geofisika lingkungan, energi, dan pemodelan komputasi.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "LAMSAMA — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Fisika"],
    statusButaWarna: "Wajib Normal",
    dayaTampungSnbt: 45,
    tingkatKeketatan: "Peluang Tinggi",
    estimasiSkorMin: 430,
    estimasiSkorMax: 490,
    peminatNote: "Akreditasi Baik Sekali dengan peluang lolos sangat besar di SNBT.",
    belajarApaAja: [
      "Mekanika klasik, elektromagnetisme, kuantum, dan termodinamika",
      "Fisika material, semikonduktor, dan energi terbarukan",
      "Fisika medis (radioterapi/pencitraan) dan instrumentasi lab",
      "Fisika komputasi dan simulasi numerik",
    ],
    prospekKerja: [
      "Fisikawan Medis di Rumah Sakit (dengan pelatihan profesi)",
      "Peneliti Sains Material & Energi (BRIN / Industri)",
      "Instrumentation & Calibration Specialist",
      "Data & Computational Modeler",
    ],
    keywords: ["fisika", "kuantum", "medis", "material", "energi", "riset", "komputasi"],
    cocokUntuk: "Kamu sangat ingin memahami cara kerja alam semesta secara mendalam dan menerapkannya pada riset teknologi.",
    iconName: "Atom",
  },
  {
    id: "sap",
    name: "Sains Atmosfer dan Keplanetan (SAP)",
    shortName: "Sains Atmosfer & Keplanetan",
    faculty: "FS",
    tagline: "Prodi unik satu-satunya di Indonesia: astronomi, cuaca, iklim, & observatorium OAIL.",
    summary:
      "Mengintegrasikan astronomi observasional, ilmu keplanetan, meteorologi, dan klimatologi — didukung langsung oleh Observatorium Astronomi ITERA Lampung (OAIL).",
    akreditasi: "Unggul",
    akreditasiNote: "LAMSAMA — Unggul (berlaku hingga 14 Mei 2030)",
    mapelPendukung: ["Fisika", "Matematika Tingkat Lanjut", "Geografi"],
    statusButaWarna: "Boleh Parsial",
    dayaTampungSnbt: 72,
    tingkatKeketatan: "Peluang Tinggi",
    estimasiSkorMin: 440,
    estimasiSkorMax: 500,
    peminatNote: "Berakreditasi Unggul dengan tingkat persaingan yang masih sangat bersahabat.",
    belajarApaAja: [
      "Astronomi observasional, astrofisika, dan tata surya",
      "Meteorologi, prakiraan cuaca, dan dinamika perubahan iklim",
      "Pengolahan citra satelit cuaca dan instrumentasi teleskop",
      "Mitigasi kebencanaan hidrometeorologi & cuaca antariksa",
    ],
    prospekKerja: [
      "Peneliti Astronomi & Antariksa (BRIN / Observatorium)",
      "Prakirawan Cuaca & Analis Iklim (BMKG)",
      "Climate Risk & Satellite Data Analyst",
      "Komunikator Sains & Pengelola Planetarium",
    ],
    keywords: ["astronomi", "bintang", "planet", "antariksa", "cuaca", "iklim", "bmkg", "teleskop", "fisika", "geografi"],
    cocokUntuk: "Kamu mengagumi langit, bintang, planet, atau ingin mendalami prediksi cuaca dan perubahan iklim.",
    iconName: "Telescope",
  },
  {
    id: "sains-lingkungan-kelautan",
    name: "Sains Lingkungan Kelautan",
    shortName: "Sains Lingk. Kelautan",
    faculty: "FS",
    tagline: "Oseanografi, ekosistem terumbu karang, kualitas laut, & mitigasi pesisir.",
    summary:
      "Mempelajari proses fisika, kimia, dan biologi laut serta pengelolaan lingkungan pesisir untuk konservasi ekosistem laut, perikanan berkelanjutan, dan pemantauan pencemaran.",
    akreditasi: "Baik",
    akreditasiNote: "LAMSAMA / BAN-PT — cek update di penjamu.itera.ac.id",
    mapelPendukung: ["Biologi", "Kimia", "Geografi"],
    statusButaWarna: "Boleh Total",
    dayaTampungSnbt: 48,
    tingkatKeketatan: "Peluang Tinggi",
    estimasiSkorMin: 470,
    estimasiSkorMax: 530,
    peminatNote: "Peluang masuk terbuka dengan fokus oseanografi dan konservasi laut.",
    belajarApaAja: [
      "Oseanografi fisika, kimia laut, dan dinamika pesisir",
      "Ekologi terumbu karang, mangrove, dan keanekaragaman biota laut",
      "Pemantauan pencemaran laut dan mikroplastik",
      "Penginderaan jauh kelautan dan konservasi wilayah pesisir",
    ],
    prospekKerja: [
      "Marine Environmental Scientist & Oceanographer",
      "Konsultan Konservasi Laut & Pesisir (NGO / Swasta)",
      "Analis Kualitas Perairan & AMDAL Kelautan",
      "Peneliti Kelautan (BRIN / KKP)",
    ],
    keywords: ["laut", "kelautan", "oseanografi", "karang", "biologi", "kimia", "geografi", "konservasi"],
    cocokUntuk: "Kamu tertarik dengan ekosistem laut, oseanografi, dan penelitian konservasi wilayah pesisir.",
    iconName: "Waves",
  },
];

export function getProdiById(id: string): ProdiItem | undefined {
  return PRODI_LIST.find((p) => p.id === id);
}

export const PRODI_STATS = {
  total: PRODI_LIST.length,
  unggulCount: PRODI_LIST.filter((p) => p.akreditasi === "Unggul").length,
  baikSekaliCount: PRODI_LIST.filter((p) => p.akreditasi === "Baik Sekali").length,
  totalSnbtQuota: PRODI_LIST.reduce((sum, p) => sum + p.dayaTampungSnbt, 0),
};
