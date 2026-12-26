/**
 * DATA VIBE KAMPUS (GALERI & MYTH VS FACT ITERA)
 * ----------------------------------------------------------------------
 * CARA MENGGANTI FOTO ASLI KAMPUS:
 * 1. Simpan foto asli (.jpg / .webp / .png) ke folder: `public/images/campus/`
 *    Contoh: `public/images/campus/gku-itera.jpg`
 * 2. Ganti properti `imageSrc` pada masing-masing objek di `CAMPUS_GALLERY`
 *    sesuai nama file fotomu.
 * 3. Rasio foto yang disarankan: Landscape 16:10 atau 4:3 (ukuran < 500KB agar ngebut di HP).
 */

export interface CampusSpot {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  /** Path gambar di folder public/. Ganti dengan foto asli .jpg/.webp sebelum deploy! */
  imageSrc: string;
  imageAlt: string;
  photoHint: string;
}

export const CAMPUS_GALLERY: CampusSpot[] = [
  {
    id: "gku-itera",
    title: "Gedung Kuliah Umum (GKU 1 & 2)",
    subtitle: "Ikon Kampus & Pusat Kuliah TPB",
    badge: "Spot Ikonik",
    description:
      "Gedung megah berarsitektur modern yang jadi saksi perjuangan mahasiswa baru di tahun pertama (TPB). Adem, luas, dan jadi spot foto wajib bareng temen seangkatan!",
    // GANTI FOTO ASLI: simpan di public/images/campus/gku-itera.jpg lalu ubah path ini
    imageSrc: "/images/campus/gku-itera.svg",
    imageAlt: "Gedung Kuliah Umum (GKU) Institut Teknologi Sumatera",
    photoHint: "Ganti file: public/images/campus/gku-itera.svg → foto asli GKU",
  },
  {
    id: "embung-itera",
    title: "Embung ITERA",
    subtitle: "Spot Sunset & Healing Favorit Mahasiswa",
    badge: "Wajib Nongkrong",
    description:
      "Capek habis kelas atau praktikum? Tinggal duduk santai di pinggir Embung ITERA sore hari! Anginnya sepoi-sepoi, langit senja Lampungnya estetik banget buat healing gratis.",
    // GANTI FOTO ASLI: simpan di public/images/campus/embung-itera.jpg lalu ubah path ini
    imageSrc: "/images/campus/embung-itera.svg",
    imageAlt: "Pemandangan sore di Embung ITERA",
    photoHint: "Ganti file: public/images/campus/embung-itera.svg → foto asli Embung",
  },
  {
    id: "kebun-raya-itera",
    title: "Kebun Raya ITERA",
    subtitle: "Paru-Paru Hijau & Lab Alam Kampus",
    badge: "Asri & Instagramable",
    description:
      "Nggak semua kampus punya Kebun Raya sendiri! Luasnya puluhan hektar berisi koleksi tumbuhan khas Sumatera, labirin estetik, dan udara segar buat jogging pagi.",
    // GANTI FOTO ASLI: simpan di public/images/campus/kebun-raya-itera.jpg lalu ubah path ini
    imageSrc: "/images/campus/kebun-raya-itera.svg",
    imageAlt: "Kawasan hijau Kebun Raya ITERA",
    photoHint: "Ganti file: public/images/campus/kebun-raya-itera.svg → foto asli Kebun Raya",
  },
  {
    id: "oail-itera",
    title: "Observatorium Astronomi (OAIL)",
    subtitle: "Pusat Riset Langit & Teleskop Sumatera",
    badge: "Fasilitas Langka",
    description:
      "Salah satu kebanggaan ITERA! Observatorium Astronomi ITERA Lampung sering ngadain pengamatan bulan, gerhana, hingga riset antariksa dengan fasilitas teleskop keren.",
    // GANTI FOTO ASLI: simpan di public/images/campus/oail-itera.jpg lalu ubah path ini
    imageSrc: "/images/campus/oail-itera.svg",
    imageAlt: "Observatorium Astronomi ITERA Lampung (OAIL)",
    photoHint: "Ganti file: public/images/campus/oail-itera.svg → foto asli OAIL/Teleskop",
  },
  {
    id: "ukm-himpunan",
    title: "Kegiatan UKM & Himpunan",
    subtitle: "Rame, Solid, & Penuh Pengembangan Diri",
    badge: "Campus Life",
    description:
      "Dari festival seni, robotika, e-sport, pecinta alam, sampai himpunan jurusan yang super solid — kuliah di ITERA nggak bakal garing dan bikin jaringan relasimu luas banget!",
    // GANTI FOTO ASLI: simpan di public/images/campus/ukm-himpunan.jpg lalu ubah path ini
    imageSrc: "/images/campus/ukm-himpunan.svg",
    imageAlt: "Keseruan kegiatan UKM dan Himpunan Mahasiswa ITERA",
    photoHint: "Ganti file: public/images/campus/ukm-himpunan.svg → foto asli kegiatan UKM",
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
    myth: "\"Katanya di ITERA Lampung panasnya nggak ngotak, beneran?\"",
    factTitle: "Faktanya: Terik di siang bolong, tapi makin adem & asri!",
    fact: "Siang hari memang khas tropis Sumatera, tapi ruang kelas dan lab sudah full AC. Area kampus juga makin rimbun berkat Kebun Raya ITERA, pepohonan, dan deretan Embung yang sejuk banget buat nongkrong sore!",
  },
  {
    id: "akses-kota",
    category: "Lokasi & Akses",
    myth: "\"Kampusnya jauh di pelosok Lampung Selatan, susah ke mana-mana?\"",
    factTitle: "Faktanya: Persis di perbatasan Bandar Lampung & dekat tol!",
    fact: "Walaupun secara peta masuk Lampung Selatan, ITERA nempel langsung dengan kota Bandar Lampung! Cuma 15–20 menit ke mal/pusat kota, super dekat Gerbang Tol Kotabaru, dan area sekitar (Way Huwi–Sukarame) ramai kuliner & kafe 24 jam.",
  },
  {
    id: "anak-ips",
    category: "Lintas Jurusan",
    myth: "\"Institut Teknologi cuma buat anak IPA doang, anak IPS nggak bisa masuk?\"",
    factTitle: "Faktanya: Anak IPS & lintas minat punya banyak peluang keren!",
    fact: "Di era Kurikulum Merdeka & jalur SNBT/Mandiri, siswa dengan latar IPS atau lintas minat bebas banget daftar prodi kece seperti DKV, PWK, Arsitektur, Teknik Industri, hingga Sains Aktuaria!",
  },
  {
    id: "organisasi-ukm",
    category: "Kehidupan Kampus",
    myth: "\"Anak teknik & sains di ITERA isinya cuma belajar & praktikum, nggak seru?\"",
    factTitle: "Faktanya: Puluhan UKM & event kampus jalan terus!",
    fact: "Ada puluhan UKM aktif — musik, tari, fotografi, robotika, olahraga, e-sport, pers mahasiswa, hingga paduan suara — ditambah Himpunan Mahasiswa Prodi yang solid banget bikin event nasional & konser kampus.",
  },
  {
    id: "biaya-kuliah",
    category: "Biaya Kuliah",
    myth: "\"Kuliah di PTN teknologi pasti UKT-nya mahal banget dan bikin berat orang tua?\"",
    factTitle: "Faktanya: UKT berkeadilan + banyak jalur beasiswa!",
    fact: "Sebagai Perguruan Tinggi Negeri, sistem UKT ITERA disesuaikan dengan kondisi ekonomi keluarga. Ditambah lagi kuota KIP-Kuliah, Beasiswa Unggulan, GenBI, hingga biaya hidup Lampung yang super bersahabat!",
  },
  {
    id: "harus-jago-awal",
    category: "Akademik Awal",
    myth: "\"Harus udah jago coding, gambar, atau Fisika tingkat dewa dulu dari SMA?\"",
    factTitle: "Faktanya: Tahun pertama ada TPB — semua diajarin dari dasar!",
    fact: "Tenang! Semua mahasiswa baru ITERA melewati Tahap Persiapan Bersama (TPB) di tahun pertama untuk menyamakan fondasi sains, logika, dan adaptasi kuliah. Asal mau belajar dan nggak malu nanya kating, pasti aman!",
  },
];
