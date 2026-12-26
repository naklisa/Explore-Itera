/**
 * DATA VIBE KAMPUS (GALERI & MYTH VS FACT ITERA)
 * ----------------------------------------------------------------------
 * CARA MENGGANTI FOTO ASLI KAMPUS:
 * 1. Simpan foto asli (.jpg / .webp / .png) ke folder: `public/images/campus/`
 *    Contoh: `public/images/campus/gku-itera.jpg`
 * 2. Ubah properti `imageSrc` pada masing-masing objek di `CAMPUS_GALLERY`.
 * 3. Rasio foto yang disarankan: Landscape 16:10 atau 4:3 (ukuran < 500KB agar cepat di HP).
 */

export interface CampusSpot {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  /** Path gambar di folder public/. Ganti dengan foto asli .jpg/.webp sebelum deploy final */
  imageSrc: string;
  imageAlt: string;
  photoHint: string;
}

export const CAMPUS_GALLERY: CampusSpot[] = [
  {
    id: "gku-itera",
    title: "Gedung Kuliah Umum (GKU 1 & 2)",
    subtitle: "Ikon Kampus & Pusat Kuliah Tahun Pertama (TPB)",
    badge: "Spot Ikonik",
    description:
      "Gedung berarsitektur modern yang menjadi pusat aktivitas mahasiswa baru di Tahap Persiapan Bersama (TPB). Ruang kelas nyaman ber-AC, luas, dan menjadi spot foto wajib mahasiswa ITERA.",
    // GANTI FOTO ASLI: simpan di public/images/campus/gku-itera.jpg lalu ubah path ini
    imageSrc: "/images/campus/gku-itera.svg",
    imageAlt: "Gedung Kuliah Umum (GKU) Institut Teknologi Sumatera",
    photoHint: "Ganti file: public/images/campus/gku-itera.svg",
  },
  {
    id: "embung-itera",
    title: "Embung ITERA",
    subtitle: "Spot Senja & Rehat Favorit Mahasiswa",
    badge: "Favorit Sore",
    description:
      "ITERA memiliki kawasan embung luas yang berfungsi sekaligus sebagai ruang terbuka hijau dan penyejuk kampus. Menjelang sore, area pinggir embung jadi tempat favorit berolahraga dan menikmati senja.",
    // GANTI FOTO ASLI: simpan di public/images/campus/embung-itera.jpg lalu ubah path ini
    imageSrc: "/images/campus/embung-itera.svg",
    imageAlt: "Pemandangan sore di Embung ITERA",
    photoHint: "Ganti file: public/images/campus/embung-itera.svg",
  },
  {
    id: "kebun-raya-itera",
    title: "Kebun Raya ITERA",
    subtitle: "Paru-Paru Hijau & Laboratorium Alam Kampus",
    badge: "Asri & Luas",
    description:
      "Tidak banyak kampus yang memiliki Kebun Raya sendiri di dalam kawasannya. Luasnya puluhan hektar dengan koleksi flora khas Sumatera, area labirin estetik, dan lintasan jogging yang sejuk.",
    // GANTI FOTO ASLI: simpan di public/images/campus/kebun-raya-itera.jpg lalu ubah path ini
    imageSrc: "/images/campus/kebun-raya-itera.svg",
    imageAlt: "Kawasan hijau Kebun Raya ITERA",
    photoHint: "Ganti file: public/images/campus/kebun-raya-itera.svg",
  },
  {
    id: "oail-itera",
    title: "Observatorium Astronomi (OAIL)",
    subtitle: "Pusat Riset Langit & Teleskop Sumatera",
    badge: "Fasilitas Langka",
    description:
      "Observatorium Astronomi ITERA Lampung (OAIL) menjadi salah satu pusat pengamatan langit modern di Indonesia — rutin menggelar pengamatan bulan, planet, gerhana, hingga riset antariksa.",
    // GANTI FOTO ASLI: simpan di public/images/campus/oail-itera.jpg lalu ubah path ini
    imageSrc: "/images/campus/oail-itera.svg",
    imageAlt: "Observatorium Astronomi ITERA Lampung (OAIL)",
    photoHint: "Ganti file: public/images/campus/oail-itera.svg",
  },
  {
    id: "ukm-himpunan",
    title: "Kegiatan UKM & Himpunan",
    subtitle: "Aktif, Solid, & Kaya Ruang Pengembangan Diri",
    badge: "Campus Life",
    description:
      "Mulai dari UKM robotika, musik, fotografi, olahraga, e-sport, pecinta alam, hingga Himpunan Mahasiswa Prodi yang solid — kuliah di ITERA membuka banyak ruang untuk mengasah soft skill dan relasi.",
    // GANTI FOTO ASLI: simpan di public/images/campus/ukm-himpunan.jpg lalu ubah path ini
    imageSrc: "/images/campus/ukm-himpunan.svg",
    imageAlt: "Keseruan kegiatan UKM dan Himpunan Mahasiswa ITERA",
    photoHint: "Ganti file: public/images/campus/ukm-himpunan.svg",
  },
];

export interface MythFactItem {
  id: string;
  category: string;
  myth: string;
  factTitle: string;
  fact: string;
}

export const MYTH_VS_FACT_LIST: MythFactItem[] = [
  {
    id: "cuaca-lampung",
    category: "Cuaca & Suasana",
    myth: "\"Katanya cuaca di ITERA Lampung panas sekali sepanjang hari?\"",
    factTitle: "Faktanya: Terik di siang hari, tapi kelas ber-AC dan area kampus makin rimbun.",
    fact: "Siang hari memang khas iklim tropis Sumatera, namun ruang kuliah dan laboratorium sudah dilengkapi AC. Kawasan ITERA juga semakin sejuk berkat Kebun Raya, pepohonan hijau, dan deretan Embung yang adem di sore hari.",
  },
  {
    id: "akses-kota",
    category: "Lokasi & Akses",
    myth: "\"Kampusnya jauh di pelosok Lampung Selatan dan susah akses ke kota?\"",
    factTitle: "Faktanya: Tepat di perbatasan Bandar Lampung dan sangat dekat akses tol.",
    fact: "Secara administratif masuk Lampung Selatan, tetapi lokasi ITERA menempel langsung dengan Kota Bandar Lampung — hanya sekitar 15–20 menit ke pusat kota/mal, dekat Gerbang Tol Kotabaru, dan kawasan Way Huwi–Sukarame sangat ramai kuliner serta kosan.",
  },
  {
    id: "mapel-kurikulum-merdeka",
    category: "Kurikulum Merdeka",
    myth: "\"Masuk ITERA wajib ambil paket mapel Fisika-Kimia-Biologi semua?\"",
    factTitle: "Faktanya: Di Kurikulum Merdeka, pilihan prodi jauh lebih fleksibel lintas mapel.",
    fact: "Tidak ada lagi sekat kaku jurusan sekolah. Siswa yang mengambil Ekonomi, Geografi, Sosiologi, Seni Budaya, Informatika, maupun PJOK punya banyak pilihan prodi di ITERA — seperti PWK, Pariwisata, DKV, Teknik Industri, Sains Aktuaria, hingga Rekayasa Keolahragaan.",
  },
  {
    id: "organisasi-ukm",
    category: "Kehidupan Kampus",
    myth: "\"Kuliah di institut teknologi isinya cuma tugas dan praktikum, minim kegiatan seru?\"",
    factTitle: "Faktanya: Puluhan UKM, komunitas riset, dan event kampus aktif sepanjang tahun.",
    fact: "Ada puluhan UKM mulai dari musik, tari, fotografi, robotika, olahraga, e-sport, pers mahasiswa, hingga paduan suara — ditambah Himpunan Mahasiswa Prodi yang rutin menggelar kompetisi nasional dan festival kampus.",
  },
  {
    id: "biaya-kuliah",
    category: "Biaya Kuliah",
    myth: "\"Biaya kuliah dan hidup di kampus teknologi pasti mahal bagi keluarga?\"",
    factTitle: "Faktanya: Skema UKT PTN berkeadilan + banyak beasiswa + biaya hidup terjangkau.",
    fact: "Sebagai Perguruan Tinggi Negeri, penetapan UKT ITERA menyesuaikan kondisi ekonomi keluarga. Ditambah kuota KIP-Kuliah, Beasiswa Unggulan, GenBI, serta biaya kos dan makan di Lampung yang jauh lebih hemat.",
  },
  {
    id: "harus-jago-awal",
    category: "Akademik Awal",
    myth: "\"Harus sudah mahir coding, menggambar teknik, atau sains tingkat tinggi sejak SMA?\"",
    factTitle: "Faktanya: Tahun pertama ada program TPB untuk menyamakan fondasi dari dasar.",
    fact: "Seluruh mahasiswa baru ITERA mengikuti Tahap Persiapan Bersama (TPB) di dua semester awal untuk membangun dasar matematika, sains, dan adaptasi belajar. Kuncinya adalah konsisten belajar dan aktif berdiskusi.",
  },
];
