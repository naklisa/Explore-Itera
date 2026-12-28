/**
 * DATA PETA 3D FULL CAMPUS ITERA (SKALA LUAS ~1,85x) & 5 MINI-GAME INTERAKTIF
 * ---------------------------------------------------------------------------
 * Koordinat (x, z) setiap gedung diproyeksikan langsung dari data geografis
 * asli OpenStreetMap kawasan ITERA (Way Huwi, Lampung Selatan, pusat sekitar
 * -5.3602 LS, 105.3142 BT) dengan skala luas (116 x 88 unit) agar jarak
 * antar-gedung lega dan realistis saat dijelajahi di mode 1st/3rd Person:
 *   - Sumbu -Z = Utara (Jl. Terusan Ryacudu & Gerbang Depan)
 *   - Sumbu +Z = Selatan (Gedung F, Embung E, Kebun Raya, OAIL)
 *   - Sumbu -X = Barat (Embung A/B, PLTS, GKU 1, Labtek 1–3, Kebun Raya)
 *   - Sumbu +X = Timur (Gedung B/E, Asrama TB 1–5, Masjid At-Tanwir, GSG)
 */

export type TimeOfDay = "day" | "sunset" | "night";

export type GameMode =
  | "explore"
  | "free-roam"
  | "maba-sprint"
  | "energy-night"
  | "scooter-race"
  | "geoguessr"
  | "photo-hunt";

export const WORLD_SCALE = 1.85;

export const FREE_ROAM_START: [number, number, number] = [3.7, 0, -21.0];

export type ZoneId =
  | "gerbang"
  | "gedung-af"
  | "gku"
  | "labtek"
  | "embung"
  | "plts"
  | "asrama"
  | "masjid"
  | "kebun-raya"
  | "oail";

export interface CampusZone {
  id: ZoneId;
  name: string;
  shortName: string;
  category: string;
  /** Posisi pusat zona pada bidang 3D (x, z) berbasis koordinat OSM ITERA */
  position: [number, number, number];
  /** Posisi kamera saat Smooth Fly-To ke zona ini */
  cameraPos: [number, number, number];
  /** Titik fokus kamera saat Smooth Fly-To */
  cameraTarget: [number, number, number];
  /** Daftar gedung nyata ITERA di zona ini */
  buildings: string[];
  description: string;
  funFact: string;
  photoSrc?: string;
  photoAlt?: string;
  accentHex: string;
  geoHint: string;
}

export const OVERVIEW_CAMERA: {
  position: [number, number, number];
  target: [number, number, number];
} = {
  position: [0, 68, 76],
  target: [0, 0, 2],
};

export const CAMPUS_ZONES: CampusZone[] = [
  {
    id: "gerbang",
    name: "Gerbang Utama ITERA",
    shortName: "Gerbang",
    category: "Akses Jl. Terusan Ryacudu",
    position: [3.7, 0, -23.7],
    cameraPos: [4.5, 13.5, -39.5],
    cameraTarget: [3.7, 2.0, -22.5],
    buildings: [
      "Gerbang Depan ITERA",
      "Boulevard Masuk",
      "Pos Keamanan",
      "Sentra ATM",
    ],
    description:
      "Pintu masuk utama Institut Teknologi Sumatera di sisi utara yang terhubung langsung dengan Jl. Terusan Ryacudu dan dekat Gerbang Tol Kotabaru.",
    funFact:
      "Dari Gerbang Depan ini mahasiswa langsung disambut poros boulevard dua jalur menuju Bundaran Utama dan Gedung A–B.",
    accentHex: "#F59E0B",
    geoHint:
      "Berada di sisi paling utara menempel langsung dengan jalan raya utama dua jalur yang ramai mobil & motor melintas.",
  },
  {
    id: "gedung-af",
    name: "Kompleks Gedung A–F",
    shortName: "Gedung A–F",
    category: "Rektorat, Kuliah & Layanan",
    position: [2.8, 0, -14.4],
    cameraPos: [19.0, 20.0, -29.0],
    cameraTarget: [2.2, 2.0, -13.5],
    buildings: [
      "Gedung A (Rektorat)",
      "Gedung B & Galeri ITERA",
      "Poliklinik ITERA",
      "Gedung C & D",
      "Gedung E & Gedung F",
    ],
    description:
      "Deretan gedung perkuliahan awal, perkantoran rektorat (Gedung A), ruang aula, layanan kesehatan Poliklinik, hingga Galeri ITERA yang tersebar mengitari poros tengah kampus.",
    funFact:
      "Gedung A dan B berdiri berhadapan tepat di gerbang masuk, sementara Gedung C–D berada di tepi Embung Jogging Track dan Gedung E–F mengapit poros tengah.",
    photoSrc: "/images/campus/ukm-himpunan.webp",
    photoAlt:
      "Suasana aktivitas mahasiswa dan pameran karya di lingkungan gedung ITERA",
    accentHex: "#38BDF8",
    geoHint:
      "Blok gedung kuliah & rektorat tepat di belakang gerbang utama yang mengapit boulevard masuk kampus.",
  },
  {
    id: "gku",
    name: "Gedung Kuliah Umum (GKU 1 & 2)",
    shortName: "GKU 1 & 2",
    category: "Pusat Kuliah TPB",
    position: [-2.2, 0, 2.2],
    cameraPos: [14.5, 17.5, 17.5],
    cameraTarget: [-2.4, 2.5, 2.2],
    buildings: ["GKU 2 (Poros Tengah)", "GKU 1 (Sisi Barat)", "UPA Perpustakaan"],
    description:
      "Dua gedung perkuliahan modern bertingkat yang menjadi rumah utama mahasiswa baru selama Tahap Persiapan Bersama (TPB) serta ruang kelas besar dan perpustakaan.",
    funFact:
      "GKU 2 berada di jantung kampus dekat bundaran utama, sedangkan GKU 1 berdiri gagah di sisi barat di antara Labtek 1 dan Labtek 2.",
    photoSrc: "/images/campus/gku-itera.jpg",
    photoAlt: "Gedung Kuliah Umum (GKU) Institut Teknologi Sumatera",
    accentHex: "#F59E0B",
    geoHint:
      "Gedung perkuliahan besar berlantai banyak dengan fasad kaca memanjang dan aksen emas di tengah kampus.",
  },
  {
    id: "labtek",
    name: "Kompleks Labtek (1–3, OZT & GSG)",
    shortName: "Labtek",
    category: "Laboratorium & Riset Prodi",
    position: [-32.4, 0, 7.0],
    cameraPos: [-48.5, 22.0, 23.0],
    cameraTarget: [-31.0, 2.5, 6.4],
    buildings: [
      "Labtek 1",
      "Labtek 2",
      "Labtek 3",
      "Labtek OZT (Ofyar Z. Tamin)",
      "Gedung Serbaguna (GSG)",
    ],
    description:
      "Pusat praktikum bersama (sharing facility) untuk 41 prodi teknik dan sains ITERA — mulai dari lab komputer, elektronika, material, hingga riset teknologi terpadu.",
    funFact:
      "Labtek OZT dinamai untuk mengenang Rektor pertama sekaligus perintis ITERA, Prof. Ir. Ofyar Z. Tamin, M.Sc. (Eng)., Ph.D.",
    accentHex: "#6366F1",
    geoHint:
      "Gugusan gedung laboratorium berfasad biru-putih di sisi barat kampus yang mengapit GKU 1.",
  },
  {
    id: "embung",
    name: "Deretan Embung ITERA",
    shortName: "Embung",
    category: "Konservasi Air & Spot Senja",
    position: [-6.3, 0, -6.3],
    cameraPos: [-19.5, 15.5, -19.5],
    cameraTarget: [-6.3, 0.5, -6.3],
    buildings: [
      "Embung A (Depan Jl. Ryacudu)",
      "Embung B (Sisi Barat)",
      "Embung C & Jogging Track",
      "Embung E (Selatan)",
      "Embung Timur",
    ],
    description:
      "Jaringan embung konservasi air yang menjadi ikon kesejukan Forest Campus ITERA, dilengkapi lintasan jogging dan spot favorit menikmati matahari terbenam.",
    funFact:
      "Embung A dekat gerbang depan memiliki outdoor gym dan jogging track, sementara Embung E di sisi selatan merupakan embung terluas di ITERA.",
    photoSrc: "/images/campus/embung-itera.webp",
    photoAlt: "Refleksi senja di Embung ITERA",
    accentHex: "#0EA5E9",
    geoHint:
      "Kolam air biru luas dengan tanggul batu, lintasan jogging track melingkar, dan batu loncatan di tengah kampus.",
  },
  {
    id: "plts",
    name: "PLTS ITERA 1 MWp",
    shortName: "PLTS 1 MWp",
    category: "Lab Energi Terbarukan",
    position: [-21.1, 0, -0.7],
    cameraPos: [-32.5, 16.5, -14.5],
    cameraTarget: [-21.1, 1.0, -0.7],
    buildings: ["Ladang Panel Surya 1 MWp", "Gardu Inverter & Lab Energi"],
    description:
      "Pembangkit Listrik Tenaga Surya berkapasitas 1 Megawatt-peak di atas lahan sekitar 1 hektare yang sekaligus menjadi laboratorium energi terbarukan terbesar di kampus Sumatera.",
    funFact:
      "Terletak tepat di sisi barat Masjid Baitul Ilmi dan di sebelah timur kompleks Labtek 1, menyuplai energi listrik ramah lingkungan ke gedung-gedung kampus.",
    accentHex: "#2563EB",
    geoHint:
      "Hamparan deretan panel surya biru mengilap tersusun miring rapi di lahan terbuka dekat Labtek 1.",
  },
  {
    id: "asrama",
    name: "Asrama Mahasiswa (TB 1–5)",
    shortName: "Asrama TB",
    category: "Hunian Maba Tahun Pertama",
    position: [32.9, 0, -11.5],
    cameraPos: [49.0, 21.0, -25.0],
    cameraTarget: [32.4, 2.2, -10.7],
    buildings: [
      "Asrama TB 1",
      "Asrama TB 2",
      "Asrama TB 3",
      "Asrama TB 4 & TB 5",
      "Lapangan Olahraga Asrama",
    ],
    description:
      "Kompleks gedung hunian bertingkat di sisi timur kampus khusus mahasiswa baru tahun pertama (TPB), dilengkapi pembinaan karakter, keamanan 24 jam, dan akses dekat ke ruang kuliah.",
    funFact:
      "Tinggal di Asrama TB memudahkan maba beradaptasi dari luar kota tanpa pusing mencari kos di semester awal.",
    accentHex: "#10B981",
    geoHint:
      "Deretan 5 blok gedung hunian sejajar beratap hijau di sisi timur kampus dekat lapangan olahraga.",
  },
  {
    id: "masjid",
    name: "Masjid Kampus & Kantin RK",
    shortName: "Masjid & RK",
    category: "Ibadah & Kuliner Kampus",
    position: [-13.3, 0, -8.5],
    cameraPos: [-23.5, 14.5, -19.5],
    cameraTarget: [-13.3, 1.8, -8.3],
    buildings: [
      "Masjid Baitul Ilmi (Tengah-Barat)",
      "Kantin Rumah Kayu (RK)",
      "Masjid Raya At-Tanwir (Timur Laut)",
    ],
    description:
      "Sarana ibadah utama kampus — Masjid Baitul Ilmi yang bersebelahan langsung dengan Kantin Rumah Kayu (spot makan favorit mahasiswa) serta Masjid Raya At-Tanwir di sisi timur laut.",
    funFact:
      "Setelah salat di Masjid Baitul Ilmi, mahasiswa bisa langsung berjalan kaki beberapa langkah ke Kantin Rumah Kayu untuk makan siang terjangkau.",
    accentHex: "#14B8A6",
    geoHint:
      "Bangunan ibadah berkubah hijau-emas lengkap dengan menara, tepat di sebelah Kantin Rumah Kayu beratap kayu hangat.",
  },
  {
    id: "kebun-raya",
    name: "Kebun Raya ITERA",
    shortName: "Kebun Raya",
    category: "Paru-Paru Hijau 75,5 Ha",
    position: [-26.3, 0, 28.1],
    cameraPos: [-42.0, 21.0, 44.0],
    cameraTarget: [-26.3, 1.8, 27.8],
    buildings: [
      "Kawasan Hutan Konservasi",
      "Taman Labirin & Gazebo",
      "Lintasan Jogging Hijau",
    ],
    description:
      "Kawasan konservasi flora pamah Sumatera seluas 75,5 hektare di sudut barat daya kampus yang menjadi laboratorium alam, paru-paru hijau, dan spot rekreasi sejuk.",
    funFact:
      "ITERA merupakan salah satu dari sangat sedikit perguruan tinggi di Indonesia yang memiliki Kebun Raya resmi di dalam area kampusnya sendiri.",
    photoSrc: "/images/campus/kebun-raya-itera.jpg",
    photoAlt: "Kawasan hijau dan gerbang Kebun Raya ITERA",
    accentHex: "#22C55E",
    geoHint:
      "Hamparan taman hijau paling rimbun di sudut barat daya kampus dengan gazebo taman dan jalan setapak melingkar.",
  },
  {
    id: "oail",
    name: "Observatorium Astronomi (OAIL)",
    shortName: "OAIL",
    category: "Pusat Riset Antariksa",
    position: [28.7, 0, 26.8],
    cameraPos: [44.5, 18.5, 41.0],
    cameraTarget: [28.7, 3.2, 26.8],
    buildings: [
      "Kubah Teleskop Robotik OAIL",
      "Taman Alat Pengamatan Langit",
      "Akses GSG & Bukit Timur",
    ],
    description:
      "Observatorium Astronomi ITERA Lampung (OAIL) menjadi pusat pengamatan langit modern Sumatera untuk pengamatan bulan, planet, gerhana, hingga riset Sains Atmosfer & Keplanetan.",
    funFact:
      "Saat malam hari (coba ganti waktu ke Malam!), kubah putih teleskop OAIL terlihat ikonik di bawah langit berbintang.",
    photoSrc: "/images/campus/oail-itera.webp",
    photoAlt: "Kubah teleskop Observatorium Astronomi ITERA Lampung (OAIL)",
    accentHex: "#A855F7",
    geoHint:
      "Bangunan putih berkubah setengah bola dengan celah teleskop yang berdiri di atas bukit kecil di sisi tenggara kampus.",
  },
];

export function getZoneById(id: ZoneId): CampusZone {
  return CAMPUS_ZONES.find((z) => z.id === id) ?? CAMPUS_ZONES[0];
}

// ============================================================================
// KONFIGURASI 5 MINI-GAME INTERAKTIF (TERSKALA 1.85x)
// ============================================================================

export interface MiniGameMeta {
  id: Exclude<GameMode, "explore" | "free-roam">;
  title: string;
  tagline: string;
  controlHint: string;
  durationHint: string;
  badge: string;
  accentClass: string;
}

export const MINI_GAMES: MiniGameMeta[] = [
  {
    id: "maba-sprint",
    title: "Maba Telat Kuliah!",
    tagline:
      "Kejar jadwal kuliah mepet dari Asrama TB ke GKU, Gedung C, Labtek 2, hingga Embung sambil ambil Speed Boost dan lompati rintangan.",
    controlHint: "Jalan + Lompat (WASD / Analog 360° + Lompat)",
    durationHint: "±1 menit",
    badge: "Sprint & Lompat",
    accentClass: "bg-amber-500/15 text-amber-300 border-amber-500/35",
  },
  {
    id: "energy-night",
    title: "Nyalakan Energi Kampus!",
    tagline:
      "ITERA sedang blackout di malam hari! Lompat ke 5 pad energi (PLTS, GKU, Labtek, Embung, OAIL) untuk menerangi seluruh kampus.",
    controlHint: "Jalan + Lompat (Mode Malam Otomatis)",
    durationHint: "±1–2 menit",
    badge: "Misi Sains Malam",
    accentClass: "bg-sky-500/15 text-sky-300 border-sky-500/35",
  },
  {
    id: "scooter-race",
    title: "Skuter Keliling ITERA",
    tagline:
      "Naik skuter listrik 3D menyusuri boulevard asli ITERA melewati 8 cincin checkpoint emas secepat mungkin!",
    controlHint: "Kemudikan Skuter + Lompat (Time Attack)",
    durationHint: "±45 detik",
    badge: "Balap Ring Race",
    accentClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
  },
  {
    id: "geoguessr",
    title: "GeoGuessr Mini ITERA",
    tagline:
      "5 ronde tebak nama gedung tanpa label! Putar kamera 3D, amati ciri khas bangunannya, dan tebak seakurat mungkin.",
    controlHint: "1 Tangan — Putar Kamera & Pilih Jawaban",
    durationHint: "±1 menit",
    badge: "Tebak Gedung",
    accentClass: "bg-indigo-500/15 text-indigo-300 border-indigo-500/35",
  },
  {
    id: "photo-hunt",
    title: "ITERA 3D Photo Hunt",
    tagline:
      "Selesaikan 5 misi fotografer kampus (termasuk Sunset di Embung & OAIL Malam), jepret langsung dari 3D, dan unduh hasil PNG-nya!",
    controlHint: "1 Tangan — Cari Angle, Atur Waktu & Jepret",
    durationHint: "±1–2 menit",
    badge: "Foto & Unduh PNG",
    accentClass: "bg-rose-500/15 text-rose-300 border-rose-500/35",
  },
];

// GAME 1: MABA TELAT KULIAH!
export interface SprintCheckpoint {
  id: string;
  zoneId: ZoneId;
  title: string;
  missionText: string;
  position: [number, number, number];
}

export const MABA_SPRINT_START: [number, number, number] = [33.0, 0, -17.0];

export const MABA_SPRINT_CHECKPOINTS: SprintCheckpoint[] = [
  {
    id: "sprint-1",
    zoneId: "asrama",
    title: "Asrama TB 1",
    missionText: "07:05 — Ambil KTM & jas lab di depan Asrama TB 1!",
    position: [25.5, 0, -11.8],
  },
  {
    id: "sprint-2",
    zoneId: "gku",
    title: "GKU 2 (Kelas TPB)",
    missionText: "07:15 — Lari ke GKU 2! Absen kelas Kalkulus TPB mau ditutup!",
    position: [3.2, 0, 2.8],
  },
  {
    id: "sprint-3",
    zoneId: "gedung-af",
    title: "Gedung C",
    missionText: "09:30 — Cepat ke Gedung C! Kumpulkan tugas ke ruang prodi!",
    position: [-4.8, 0, -13.2],
  },
  {
    id: "sprint-4",
    zoneId: "labtek",
    title: "Labtek 2",
    missionText: "13:00 — Kejar praktikum di Labtek 2 sisi barat kampus!",
    position: [-26.2, 0, 11.5],
  },
  {
    id: "sprint-5",
    zoneId: "embung",
    title: "Embung C & Kantin RK",
    missionText: "16:30 — Kuliah beres! Lari santai ke tepi Embung & Kantin RK!",
    position: [-10.4, 0, -5.5],
  },
];

export const SPRINT_BOOST_PADS: [number, number, number][] = [
  [15.2, 0, -8.3],
  [-0.9, 0, -5.9],
  [-16.2, 0, 4.1],
  [-20.3, 0, 9.6],
];

export const SPRINT_HURDLES: { pos: [number, number, number]; rotY: number }[] = [
  { pos: [11.5, 0, -3.0], rotY: 0.3 },
  { pos: [-2.2, 0, -9.6], rotY: 0 },
  { pos: [-14.8, 0, -2.8], rotY: 1.57 },
  { pos: [-21.3, 0, 7.0], rotY: 1.2 },
];

// GAME 2: NYALAKAN ENERGI KAMPUS!
export interface EnergyNode {
  id: ZoneId;
  label: string;
  position: [number, number, number];
  factReward: string;
}

export const ENERGY_NIGHT_START: [number, number, number] = [3.7, 0, -21.2];

export const ENERGY_NODES: EnergyNode[] = [
  {
    id: "plts",
    label: "PLTS 1 MWp",
    position: [-20.7, 0, -4.6],
    factReward: "PLTS ITERA 1 MWp menyala! Suplai energi surya aktif.",
  },
  {
    id: "gku",
    label: "GKU 1 & 2",
    position: [2.6, 0, 3.3],
    factReward: "Lampu GKU menyala terang! Kelas & perpustakaan kembali aktif.",
  },
  {
    id: "labtek",
    label: "Kompleks Labtek",
    position: [-26.2, 0, 4.1],
    factReward: "Daya Kompleks Labtek pulih! Laboratorium riset menyala.",
  },
  {
    id: "embung",
    label: "Deretan Embung",
    position: [-6.3, 0, -2.2],
    factReward: "Lampu jogging track Embung menyala indah memantul di air.",
  },
  {
    id: "oail",
    label: "Observatorium OAIL",
    position: [24.8, 0, 23.6],
    factReward: "Kubah OAIL aktif! Sinar teleskop menembus langit berbintang.",
  },
];

// GAME 3: SKUTER KELILING ITERA (8 Checkpoint Rings sepanjang jalan besar!)
export interface ScooterRing {
  id: string;
  label: string;
  position: [number, number, number];
  rotY: number;
}

export const SCOOTER_RACE_START: [number, number, number] = [3.7, 0, -22.5];

export const SCOOTER_RINGS: ScooterRing[] = [
  { id: "r1", label: "Poros Gerbang", position: [3.7, 0, -14.4], rotY: 0 },
  { id: "r2", label: "Bundaran Utama", position: [4.0, 0, -3.0], rotY: 0.4 },
  { id: "r3", label: "Jalur Embung C", position: [-9.6, 0, -3.0], rotY: 1.57 },
  { id: "r4", label: "Koridor PLTS", position: [-22.6, 0, 4.1], rotY: 0.1 },
  { id: "r5", label: "Belokan Labtek", position: [-22.2, 0, 16.5], rotY: 1.3 },
  { id: "r6", label: "Poros Gedung F", position: [-2.8, 0, 17.0], rotY: 1.57 },
  { id: "r7", label: "Tikungan OZT & GSG", position: [23.1, 0, 13.3], rotY: 0.4 },
  { id: "r8", label: "Finish Asrama TB", position: [23.1, 0, -8.3], rotY: 0 },
];

// GAME 5: ITERA 3D PHOTO HUNT
export interface PhotoMission {
  id: string;
  title: string;
  instruction: string;
  targetZoneId: ZoneId;
  requiredTime: TimeOfDay | "any";
  requiredTimeLabel: string;
}

export const PHOTO_HUNT_MISSIONS: PhotoMission[] = [
  {
    id: "photo-embung-sunset",
    title: "Senja di Embung ITERA",
    instruction:
      "Atur suasana ke Senja, lalu arahkan kamera ke Deretan Embung dan jepret!",
    targetZoneId: "embung",
    requiredTime: "sunset",
    requiredTimeLabel: "Senja",
  },
  {
    id: "photo-oail-night",
    title: "Kubah OAIL Malam Berbintang",
    instruction:
      "Ganti waktu ke Malam, arahkan kamera ke kubah putih OAIL di bukit tenggara, lalu jepret!",
    targetZoneId: "oail",
    requiredTime: "night",
    requiredTimeLabel: "Malam",
  },
  {
    id: "photo-plts-day",
    title: "Panel Surya PLTS Siang Cerah",
    instruction:
      "Ganti ke Siang cerah agar panel surya berkilau, fokuskan ke PLTS 1 MWp, lalu jepret!",
    targetZoneId: "plts",
    requiredTime: "day",
    requiredTimeLabel: "Siang",
  },
  {
    id: "photo-gerbang",
    title: "Ikon Gerbang Utama ITERA",
    instruction:
      "Arahkan kamera ke Gerbang Utama di sisi utara Jl. Terusan Ryacudu (waktu bebas), lalu jepret!",
    targetZoneId: "gerbang",
    requiredTime: "any",
    requiredTimeLabel: "Bebas",
  },
  {
    id: "photo-gku-night",
    title: "Cahaya Malam GKU 1 & 2",
    instruction:
      "Aktifkan suasana Malam agar jendela gedung menyala hangat, fokus ke GKU, lalu jepret!",
    targetZoneId: "gku",
    requiredTime: "night",
    requiredTimeLabel: "Malam",
  },
];
