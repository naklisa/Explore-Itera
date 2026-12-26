/**
 * DATA KATALOG PROGRAM STUDI ITERA (PER FAKULTAS: FTI, FTIK, FS)
 * ----------------------------------------------------------------------
 * Catatan untuk Panitia sebelum deploy:
 * - Cek kembali status "akreditasi" masing-masing prodi di laman resmi
 *   pmb.itera.ac.id / BAN-PT / LAM agar selalu paling mutakhir.
 * - Kamu bebas menambah prodi lain mengikuti struktur tipe `ProdiItem` di bawah.
 */

export type FacultyCode = "FTI" | "FTIK" | "FS";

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
    shortDesc: "Fokus pada rekayasa sistem, perangkat lunak, manufaktur, energi, dan industri modern.",
    badgeColor: "bg-sky-50 text-sky-800 border-sky-200",
  },
  FTIK: {
    code: "FTIK",
    name: "Fakultas Teknologi Infrastruktur & Kewilayahan",
    shortDesc: "Fokus pada pembangunan infrastruktur, arsitektur, desain kreatif, lingkungan, dan tata ruang.",
    badgeColor: "bg-amber-50 text-amber-800 border-amber-200",
  },
  FS: {
    code: "FS",
    name: "Fakultas Sains",
    shortDesc: "Fokus pada sains terapan, data, farmasi, hayati, aktuaria, hingga antariksa.",
    badgeColor: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
};

export interface ProdiItem {
  id: string;
  name: string;
  shortName: string;
  faculty: FacultyCode;
  tagline: string;
  summary: string;
  /** Label akreditasi — mudah diedit jika ada pembaruan BAN-PT / LAM */
  akreditasi: string;
  akreditasiNote: string;
  belajarApaAja: string[];
  prospekKerja: string[];
  /** Kata kunci untuk memudahkan pencarian berdasarkan minat / hobi / mapel */
  keywords: string[];
  cocokUntuk: string;
  iconName:
    | "Code2"
    | "Cpu"
    | "Factory"
    | "Cog"
    | "Pickaxe"
    | "Building2"
    | "Compass"
    | "Palette"
    | "Map"
    | "Leaf"
    | "BarChart3"
    | "Pill"
    | "Telescope"
    | "Dna"
    | "Calculator";
}

export const PRODI_LIST: ProdiItem[] = [
  // =========================================================================
  // FAKULTAS TEKNOLOGI INDUSTRI (FTI) — 5 Prodi Populer
  // =========================================================================
  {
    id: "teknik-informatika",
    name: "Teknik Informatika",
    shortName: "Informatika",
    faculty: "FTI",
    tagline: "Ngoding aplikasi, AI, sampai keamanan siber dari nol!",
    summary:
      "Prodi favorit buat kamu yang kepo gimana aplikasi, website, game, dan kecerdasan buatan (AI) dibuat. Cocok banget buat si logis yang suka mecahin masalah lewat teknologi digital.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "Status dapat diperbarui sesuai SK LAM INFOKOM terbaru",
    belajarApaAja: [
      "Algoritma, pemrograman web & mobile app",
      "Kecerdasan Buatan (AI) & Machine Learning",
      "Keamanan siber (Cyber Security) & jaringan komputer",
      "Rekayasa perangkat lunak & manajemen basis data",
      "UI/UX engineering dan pengembangan gim",
    ],
    prospekKerja: [
      "Software Engineer / Full-Stack Developer",
      "AI & Machine Learning Engineer",
      "Cyber Security Analyst",
      "Mobile App & Game Developer",
      "Tech Startup Founder / Product Engineer",
    ],
    keywords: [
      "coding",
      "ngoding",
      "komputer",
      "it",
      "aplikasi",
      "web",
      "game",
      "ai",
      "hacker",
      "cyber",
      "software",
      "startup",
      "matematika",
    ],
    cocokUntuk:
      "Kamu punya pola pikir logis dan antusias bikin solusi digital, aplikasi, atau teknologi AI yang dipakai banyak orang.",
    iconName: "Code2",
  },
  {
    id: "teknik-elektro",
    name: "Teknik Elektro",
    shortName: "T. Elektro",
    faculty: "FTI",
    tagline: "Dari robotika, IoT, telekomunikasi, sampai energi listrik modern.",
    summary:
      "Bukan cuma urusan kabel! Di Teknik Elektro kamu bakal ngulik sistem kendali otomatis, robot pintar, perangkat Internet of Things (IoT), telekomunikasi, hingga energi terbarukan.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "Status dapat diperbarui sesuai SK LAM Teknik terbaru",
    belajarApaAja: [
      "Rangkaian elektronika, mikrokontroler & IoT",
      "Sistem kendali otomatis & robotika",
      "Sistem tenaga listrik & energi baru terbarukan (PLTS)",
      "Teknik telekomunikasi & pemrosesan sinyal",
      "Instrumentasi cerdas berbasis sensor",
    ],
    prospekKerja: [
      "Robotics & Automation Engineer",
      "Electrical & Power Plant Engineer (PLN, energi)",
      "IoT & Embedded Systems Developer",
      "Telecommunication Engineer (5G / Jaringan)",
      "Hardware Engineer di industri manufaktur modern",
    ],
    keywords: [
      "listrik",
      "robot",
      "robotika",
      "arduino",
      "iot",
      "elektronika",
      "hardware",
      "sinyal",
      "fisika",
      "energi",
      "pln",
    ],
    cocokUntuk:
      "Kamu suka ngulik cara kerja perangkat elektronik, robotika, sistem kendali, dan tertarik bikin hardware yang beneran berfungsi.",
    iconName: "Cpu",
  },
  {
    id: "teknik-industri",
    name: "Teknik Industri",
    shortName: "T. Industri",
    faculty: "FTI",
    tagline: "Perpaduan keren antara teknik, manajemen bisnis, & efisiensi sistem.",
    summary:
      "Sering dijuluki 'tekniknya anak manajemen'! Kamu belajar cara bikin sistem kerja pabrik, logistik, bisnis, dan SDM berjalan paling efektif, hemat biaya, tapi kualitas tetap juara.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "Status dapat diperbarui sesuai SK LAM Teknik terbaru",
    belajarApaAja: [
      "Manajemen rantai pasok (Supply Chain) & logistik",
      "Ergonomi & perancangan sistem kerja manusia-mesin",
      "Analisis ekonomi teknik, bisnis, & kualitas produk",
      "Optimasi produksi & simulasi sistem industri",
      "Manajemen proyek dan kewirausahaan teknologi",
    ],
    prospekKerja: [
      "Supply Chain & Operations Analyst",
      "Business & Management Consultant",
      "Product Manager / Project Manager",
      "Quality Assurance & Process Improvement Engineer",
      "HR & Industrial Systems Specialist di BUMN/MNC",
    ],
    keywords: [
      "manajemen",
      "bisnis",
      "efisiensi",
      "pabrik",
      "logistik",
      "strategi",
      "ips",
      "ekonomi",
      "organisasi",
      "manajer",
      "bumn",
    ],
    cocokUntuk:
      "Kamu jago ngatur strategi, suka dunia bisnis-manajemen, tapi tetap mau punya bekal analisis sistematis ala anak teknik.",
    iconName: "Factory",
  },
  {
    id: "teknik-mesin",
    name: "Teknik Mesin",
    shortName: "T. Mesin",
    faculty: "FTI",
    tagline: "Rancang mesin, otomotif, konversi energi, hingga manufaktur canggih.",
    summary:
      "Cocok buat kamu yang penasaran gimana mesin kendaraan, turbin pembangkit, hingga alat berat dirancang dan bekerja. Banyak praktik desain 3D (CAD) dan eksperimen seru di bengkel/lab!",
    akreditasi: "Baik Sekali",
    akreditasiNote: "Status dapat diperbarui sesuai SK LAM Teknik terbaru",
    belajarApaAja: [
      "Desain mekanik 3D (CAD) & manufaktur modern",
      "Termodinamika, fluida, & konversi energi",
      "Material teknik & kekuatan struktur mesin",
      "Otomotif, kendaraan listrik, & sistem propulsi",
      "Perawatan (maintenance) mesin industri berat",
    ],
    prospekKerja: [
      "Mechanical Design Engineer (Otomotif / Manufaktur)",
      "Energy & Oil-Gas Field Engineer",
      "Reliability & Maintenance Engineer",
      "R&D Engineer Kendaraan & Alat Berat",
      "Project Engineer di BUMN & Industri EPC",
    ],
    keywords: [
      "mesin",
      "otomotif",
      "mobil",
      "motor",
      "bengkel",
      "fisika",
      "cad",
      "3d",
      "manufaktur",
      "energi",
      "migas",
    ],
    cocokUntuk:
      "Kamu suka hal mekanis, otomotif, fisika terapan, dan tertantang merancang mesin atau sistem energi yang nyata.",
    iconName: "Cog",
  },
  {
    id: "teknik-pertambangan",
    name: "Teknik Pertambangan",
    shortName: "T. Pertambangan",
    faculty: "FTI",
    tagline: "Eksplorasi kekayaan mineral & energi bumi secara modern dan berkelanjutan.",
    summary:
      "Sumatera kaya banget sumber daya alam! Di sini kamu belajar eksplorasi, perencanaan tambang modern, keselamatan kerja, sampai reklamasi lahan pascatambang biar tetap ramah lingkungan.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "Status dapat diperbarui sesuai SK LAM Teknik terbaru",
    belajarApaAja: [
      "Geologi dasar, mineralogi, & eksplorasi sumber daya",
      "Perencanaan tambang terbuka & bawah tanah",
      "Mekanika batuan & teknik peledakan aman",
      "Pengolahan bahan galian & metalurgi dasar",
      "Keselamatan kerja (K3) & reklamasi lingkungan tambang",
    ],
    prospekKerja: [
      "Mine Planning Engineer",
      "Exploration & Geotechnical Engineer",
      "HSE (Health, Safety & Environment) Specialist",
      "Mining Consultant & Pengawas Operasional Tambang",
      "Karier di perusahaan tambang nasional & multinasional",
    ],
    keywords: [
      "tambang",
      "batu",
      "bumi",
      "geologi",
      "lapangan",
      "energi",
      "mineral",
      "gaji",
      "proyek",
      "alam",
    ],
    cocokUntuk:
      "Kamu suka tantangan kerja lapangan, tertarik sama sumber daya bumi dan geologi, serta siap berkarier di sektor energi & pertambangan.",
    iconName: "Pickaxe",
  },

  // =========================================================================
  // FAKULTAS TEKNOLOGI INFRASTRUKTUR & KEWILAYAHAN (FTIK) — 5 Prodi Populer
  // =========================================================================
  {
    id: "teknik-sipil",
    name: "Teknik Sipil",
    shortName: "T. Sipil",
    faculty: "FTIK",
    tagline: "Bangun gedung tahan gempa, jembatan ikonik, & jalan tol modern.",
    summary:
      "Di balik gedung tinggi, bendungan, bandara, dan jalan tol Sumatera, ada lulusan Teknik Sipil! Kamu belajar menghitung kekuatan struktur sampai mengelola proyek konstruksi besar.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "Status dapat diperbarui sesuai SK LAM Teknik terbaru",
    belajarApaAja: [
      "Analisis struktur beton, baja, & bangunan tahan gempa",
      "Geoteknik (mekanika tanah & pondasi)",
      "Teknik transportasi, jalan raya, & jembatan",
      "Sumber daya air, drainase, & pengendalian banjir",
      "Manajemen konstruksi & estimasi biaya proyek (RAB)",
    ],
    prospekKerja: [
      "Structural & Civil Engineer",
      "Site Manager / Project Manager Konstruksi (BUMN Karya)",
      "Konsultan Perencana Infrastruktur & Transportasi",
      "Quantity Surveyor & Estimator Proyek",
      "ASN Kementerian PUPR & Pemerintah Daerah",
    ],
    keywords: [
      "bangunan",
      "gedung",
      "jembatan",
      "jalan",
      "proyek",
      "konstruksi",
      "struktur",
      "fisika",
      "lapangan",
      "kontraktor",
    ],
    cocokUntuk:
      "Kamu tertarik sama infrastruktur fisik, hitung-hitungan struktur, dan bangga melihat proyek bangunan nyata berdiri kokoh.",
    iconName: "Building2",
  },
  {
    id: "arsitektur",
    name: "Arsitektur",
    shortName: "Arsitektur",
    faculty: "FTIK",
    tagline: "Padukan seni estetika & teknik merancang ruang hidup yang ikonik.",
    summary:
      "Suka menggambar dan membayangkan desain rumah, kafe estetik, atau gedung ramah lingkungan? Arsitektur ITERA melatih kreativitas desain sekaligus pemahaman struktur dan iklim tropis.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "Status dapat diperbarui sesuai SK BAN-PT terbaru",
    belajarApaAja: [
      "Studio perancangan arsitektur dari hunian hingga gedung publik",
      "Gambar teknik, pemodelan 3D (SketchUp, AutoCAD, BIM/Revit)",
      "Arsitektur tropis, hijau (green building), & budaya nusantara",
      "Desain interior, pencahayaan, & kenyamanan ruang",
      "Pembuatan maket dan presentasi konsep visual",
    ],
    prospekKerja: [
      "Arsitek Profesional (Firma Arsitektur / Mandiri)",
      "Interior & Spatial Designer",
      "3D Architectural Visualizer & BIM Modeler",
      "Urban & Landscape Designer",
      "Property Developer & Konsultan Bangunan Hijau",
    ],
    keywords: [
      "gambar",
      "desain",
      "rumah",
      "estetik",
      "interior",
      "bangunan",
      "seni",
      "kreatif",
      "sketsa",
      "3d",
      "maket",
    ],
    cocokUntuk:
      "Kamu punya jiwa visual yang kuat, suka menggambar atau menata ruang, dan pengin merancang bangunan estetik sekaligus fungsional.",
    iconName: "Compass",
  },
  {
    id: "dkv",
    name: "Desain Komunikasi Visual (DKV)",
    shortName: "DKV",
    faculty: "FTIK",
    tagline: "Ubah ide kreatif jadi visual, branding, animasi, & karya digital keren!",
    summary:
      "Prodi surganya anak kreatif! Di DKV ITERA kamu belajar komunikasi lewat karya visual — mulai dari ilustrasi, branding, desain UI/UX, fotografi, motion graphic, sampai videografi.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "Status dapat diperbarui sesuai SK BAN-PT terbaru",
    belajarApaAja: [
      "Desain grafis, tipografi, & identitas merek (Branding)",
      "Ilustrasi digital, komik, & desain karakter",
      "Fotografi, videografi, & sinematografi kreatif",
      "Animasi 2D/3D & motion graphic",
      "Desain UI/UX aplikasi, kemasan produk, & konten media",
    ],
    prospekKerja: [
      "Graphic Designer & Brand Strategist",
      "UI/UX Designer di Startup & Tech Company",
      "Illustrator, Concept Artist, & Animator",
      "Creative Director / Art Director di Agensi",
      "Content Creator, Videographer, & Freelancer Global",
    ],
    keywords: [
      "desain",
      "gambar",
      "seni",
      "ilustrasi",
      "editing",
      "video",
      "foto",
      "branding",
      "animasi",
      "ui ux",
      "kreatif",
      "ips",
      "poster",
    ],
    cocokUntuk:
      "Kamu ekspresif, peka sama estetika visual, dan betah berjam-jam bikin karya desain, ilustrasi, konten, atau animasi.",
    iconName: "Palette",
  },
  {
    id: "pwk",
    name: "Perencanaan Wilayah dan Kota (PWK)",
    shortName: "PWK (Planologi)",
    faculty: "FTIK",
    tagline: "Jadi arsitek kota masa depan — atur transportasi, ruang hijau, & smart city!",
    summary:
      "Sering kesal lihat macet atau kota yang kurang tertata? Di PWK (Planologi), kamu belajar merancang kota dan wilayah pintar (smart city) yang nyaman, berkelanjutan, dan menggabungkan aspek teknis serta sosial-ekonomi.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "Status dapat diperbarui sesuai SK BAN-PT terbaru",
    belajarApaAja: [
      "Perencanaan tata ruang kota, desa, & kawasan wisata",
      "Pemetaan digital & Sistem Informasi Geografis (SIG/GIS)",
      "Sistem transportasi perkotaan & infrastruktur wilayah",
      "Analisis sosial, kependudukan, & ekonomi regional",
      "Konsep Smart City & mitigasi bencana perkotaan",
    ],
    prospekKerja: [
      "Urban & Regional Planner (Konsultan Tata Ruang)",
      "Analis Kebijakan Publik & ASN (Bappenas, Bappeda, ATR/BPN)",
      "GIS & Spatial Data Specialist",
      "Property & Real Estate Feasibility Analyst",
      "Smart City & Sustainability Consultant",
    ],
    keywords: [
      "kota",
      "planologi",
      "geografi",
      "peta",
      "gis",
      "sosial",
      "ips",
      "kebijakan",
      "smart city",
      "transportasi",
      "wisata",
    ],
    cocokUntuk:
      "Kamu suka melihat gambaran besar (big picture), peduli tata kota dan isu sosial-geografi, serta suka menyusun strategi pembangunan.",
    iconName: "Map",
  },
  {
    id: "teknik-lingkungan",
    name: "Teknik Lingkungan",
    shortName: "T. Lingkungan",
    faculty: "FTIK",
    tagline: "Selamatkan bumi lewat teknologi air bersih, pengelolaan limbah, & energi hijau.",
    summary:
      "Buat kamu yang peduli perubahan iklim dan kelestarian bumi, Teknik Lingkungan mengajarkan solusi rekayasa nyata: dari teknologi pengolahan air minum, daur ulang limbah industri, sampai audit lingkungan (AMDAL).",
    akreditasi: "Baik Sekali",
    akreditasiNote: "Status dapat diperbarui sesuai SK LAM Teknik terbaru",
    belajarApaAja: [
      "Teknologi pengolahan air bersih & air limbah",
      "Pengelolaan sampah modern & ekonomi sirkular",
      "Pengendalian pencemaran udara & kualitas lingkungan",
      "AMDAL (Analisis Mengenai Dampak Lingkungan) & ESG",
      "Kesehatan lingkungan & mitigasi perubahan iklim",
    ],
    prospekKerja: [
      "Environmental & Sustainability Engineer",
      "ESG (Environmental, Social & Governance) Specialist",
      "Konsultan AMDAL & Audit Lingkungan Industri",
      "HSE / Environmental Officer di BUMN & Perusahaan Global",
      "Water & Waste Management Specialist",
    ],
    keywords: [
      "lingkungan",
      "alam",
      "hijau",
      "limbah",
      "air",
      "iklim",
      "kimia",
      "biologi",
      "esg",
      "bumi",
      "sustainability",
    ],
    cocokUntuk:
      "Kamu peduli isu lingkungan dan keberlanjutan, suka gabungan sains dan rekayasa, serta ingin membuat dampak nyata bagi bumi.",
    iconName: "Leaf",
  },

  // =========================================================================
  // FAKULTAS SAINS (FS) — 5 Prodi Populer
  // =========================================================================
  {
    id: "sains-data",
    name: "Sains Data",
    shortName: "Sains Data",
    faculty: "FS",
    tagline: "Ubah jutaan data mentah jadi prediksi masa depan & keputusan cerdas!",
    summary:
      "Salah satu prodi paling dicari di era digital! Sains Data ITERA memadukan statistika, matematika, pemrograman Python, dan Machine Learning untuk membaca tren bisnis, media sosial, sampai kesehatan.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "Status dapat diperbarui sesuai SK LAMSAMA terbaru",
    belajarApaAja: [
      "Pemrograman Python, R, & pengolahan Big Data",
      "Statistika terapan & visualisasi data interaktif",
      "Machine Learning, Deep Learning, & Predictive Modeling",
      "Data Mining & analisis sentimen media sosial",
      "Business Intelligence untuk pengambilan keputusan",
    ],
    prospekKerja: [
      "Data Scientist di Tech Company & E-Commerce",
      "Data Analyst & Business Intelligence Specialist",
      "Machine Learning / AI Analyst",
      "Quantitative & Market Research Analyst",
      "Data Engineer di Perbankan & Fintech",
    ],
    keywords: [
      "data",
      "statistik",
      "ai",
      "python",
      "coding",
      "matematika",
      "analis",
      "bisnis",
      "prediksi",
      "fintech",
      "startup",
    ],
    cocokUntuk:
      "Kamu suka memecahkan pola angka, tertarik pada teknologi AI dan pemrograman, serta senang menarik insight tajam dari data.",
    iconName: "BarChart3",
  },
  {
    id: "farmasi",
    name: "Farmasi",
    shortName: "Farmasi",
    faculty: "FS",
    tagline: "Racik inovasi obat, skincare, herbal nusantara, hingga layanan kesehatan!",
    summary:
      "Suka Biologi & Kimia? Di Farmasi ITERA kamu nggak cuma belajar soal obat-obatan medis, tapi juga formulasi kosmetik/skincare, bahan alam khas Sumatera, hingga farmasi klinis!",
    akreditasi: "Baik Sekali",
    akreditasiNote: "Status dapat diperbarui sesuai SK LAM-PTKes terbaru",
    belajarApaAja: [
      "Farmakologi & interaksi obat dalam tubuh manusia",
      "Formulasi sediaan obat, herbal, & kosmetik/skincare",
      "Kimia farmasi & analisis mutu produk kesehatan",
      "Mikrobiologi farmasi & bioteknologi kesehatan",
      "Farmasi klinis, komunitas, & regulasi BPOM",
    ],
    prospekKerja: [
      "Apoteker Klinis di Rumah Sakit & Industri (setelah Profesi)",
      "R&D Formulator Obat, Suplemen, & Skincare/Kosmetik",
      "Quality Control (QC) & Regulatory Affairs di Pabrik Farmasi",
      "Peneliti Bahan Alam & Obat Herbal Modern",
      "ASN di BPOM, Kemenkes, atau Entrepreneur Klinik/Apotek",
    ],
    keywords: [
      "obat",
      "kesehatan",
      "dokter",
      "medis",
      "skincare",
      "kosmetik",
      "kimia",
      "biologi",
      "lab",
      "apoteker",
      "bpom",
    ],
    cocokUntuk:
      "Kamu teliti, menyukai Biologi dan Kimia, serta tertarik dunia kesehatan, riset obat, atau industri skincare & kosmetik.",
    iconName: "Pill",
  },
  {
    id: "sap",
    name: "Sains Atmosfer dan Keplanetan (SAP)",
    shortName: "Sains Atmosfer & Keplanetan",
    faculty: "FS",
    tagline: "Prodi unik satu-satunya di Indonesia — kulik cuaca, iklim, & luar angkasa!",
    summary:
      "Punya mimpi kerja bareng teleskop, ngamatin bintang/planet, atau memprediksi cuaca & perubahan iklim? SAP ITERA terhubung langsung dengan Observatorium Astronomi ITERA Lampung (OAIL)!",
    akreditasi: "Baik Sekali",
    akreditasiNote: "Status dapat diperbarui sesuai SK LAMSAMA terbaru",
    belajarApaAja: [
      "Astronomi observasional, astrofisika, & tata surya",
      "Meteorologi, pemodelan cuaca, & perubahan iklim",
      "Penginderaan jauh satelit & cuaca antariksa",
      "Instrumentasi teleskop & pengolahan citra astronomi",
      "Analisis kebencanaan hidrometeorologi",
    ],
    prospekKerja: [
      "Peneliti Astronomi & Antariksa (BRIN / Observatorium)",
      "Prakirawan Cuaca & Analis Iklim (BMKG)",
      "Climate Risk & Satellite Data Analyst",
      "Edukator Sains, Planetarium, & Komunikator Astronomi",
      "Peneliti Kebencanaan & Lingkungan Atmosfer Global",
    ],
    keywords: [
      "astronomi",
      "bintang",
      "planet",
      "antariksa",
      "luar angkasa",
      "roket",
      "cuaca",
      "iklim",
      "bmkg",
      "fisika",
      "geografi",
      "teleskop",
    ],
    cocokUntuk:
      "Kamu punya rasa ingin tahu tinggi tentang alam semesta, cuaca, iklim, dan ingin kuliah di prodi langka nan keren dengan fasilitas observatorium!",
    iconName: "Telescope",
  },
  {
    id: "biologi",
    name: "Biologi",
    shortName: "Biologi",
    faculty: "FS",
    tagline: "Eksplorasi genetika, bioteknologi modern, & keanekaragaman hayati Sumatera.",
    summary:
      "Belajar Biologi di ITERA itu modern dan aplikatif! Mulai dari rekayasa genetika, mikrobiologi pangan, konservasi satwa & tumbuhan tropis (bareng Kebun Raya ITERA), sampai bioteknologi industri.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "Status dapat diperbarui sesuai SK LAMSAMA terbaru",
    belajarApaAja: [
      "Bioteknologi modern, genetika, & biologi molekuler",
      "Mikrobiologi pangan, industri, & kesehatan",
      "Ekologi tropis & konservasi keanekaragaman hayati",
      "Kultur jaringan tumbuhan & bioinformatika dasar",
      "Eksplorasi lapangan dan riset laboratorium hayati",
    ],
    prospekKerja: [
      "Peneliti Bioteknologi & Bioindustri (BRIN / Swasta)",
      "Quality Control & Mikrobiolog Industri Pangan/Minuman",
      "Konservasionis & Konsultan Keanekaragaman Hayati",
      "Laboran & Analis Biomedis / Genetika",
      "Bio-entrepreneur (Kultur Jaringan, Pangan Fungsional)",
    ],
    keywords: [
      "biologi",
      "hewan",
      "tumbuhan",
      "alam",
      "lab",
      "genetika",
      "dna",
      "mikroba",
      "pangan",
      "konservasi",
      "riset",
    ],
    cocokUntuk:
      "Kamu gemar mengeksplorasi makhluk hidup, riset laboratorium maupun alam terbuka, serta tertarik pada bioteknologi dan konservasi.",
    iconName: "Dna",
  },
  {
    id: "sains-aktuaria",
    name: "Sains Aktuaria",
    shortName: "Sains Aktuaria",
    faculty: "FS",
    tagline: "Hitung risiko keuangan, investasi, & asuransi — profesi elite bergaji tinggi!",
    summary:
      "Suka matematika dan dunia finansial? Sains Aktuaria memadukan matematika, statistika, ekonomi, dan manajemen risiko untuk memprediksi ketidakpastian keuangan di perbankan, asuransi, hingga fintech.",
    akreditasi: "Baik Sekali",
    akreditasiNote: "Status dapat diperbarui sesuai SK LAMSAMA terbaru",
    belajarApaAja: [
      "Matematika keuangan, probabilitas, & statistika aktuaria",
      "Manajemen risiko finansial & valuasi asuransi",
      "Ekonomi makro-mikro, akuntansi, & pasar modal",
      "Pemodelan aktuaria dengan pemrograman & data",
      "Persiapan ujian sertifikasi profesi aktuaris (PAI)",
    ],
    prospekKerja: [
      "Aktuaris Profesional di Perusahaan Asuransi & Reasuransi",
      "Risk Management Analyst di Perbankan & OJK",
      "Financial & Investment Analyst",
      "Dana Pensiun & Konsultan Aktuaria",
      "Pricing & Quantitative Analyst di Fintech",
    ],
    keywords: [
      "uang",
      "keuangan",
      "finance",
      "bank",
      "asuransi",
      "investasi",
      "saham",
      "matematika",
      "statistik",
      "ekonomi",
      "ips",
      "bisnis",
    ],
    cocokUntuk:
      "Kamu teliti dengan angka, tertarik dunia finansial, investasi, dan bisnis, serta mengincar profesi spesialis manajemen risiko.",
    iconName: "Calculator",
  },
];

export function getProdiById(id: string): ProdiItem | undefined {
  return PRODI_LIST.find((p) => p.id === id);
}
