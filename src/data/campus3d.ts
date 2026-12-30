/**
 * DATA PETA 3D SUPER BESAR FULL CAMPUS ITERA (204 x 154 UNIT) & 5 MINI-GAME
 * -------------------------------------------------------------------------
 * Tata letak mengikuti arah mata angin & denah nyata ITERA (Way Huwi, Lampung):
 *   - Sumbu -Z = Utara (Jl. Terusan Ryacudu, Gerbang Utama, Embung A, Masjid At-Tanwir)
 *   - Sumbu +Z = Selatan (Gedung F, Embung E, Kebun Raya, OAIL)
 *   - Sumbu -X = Barat (Embung B, Masjid Baitul Ilmi, Kantin RK, PLTS, GKU 1, Labtek 1–3)
 *   - Sumbu +X = Timur (Gedung B/E, Asrama TB 1–5, Labtek OZT, GSG, Embung Timur)
 *
 * Seluruh 25 lokasi gedung & struktur ditempatkan dalam kavling bersih
 * dengan jarak aman >= 1,0 unit dari seluruh ruas aspal jalan raya (0 overlap).
 */

export type TimeOfDay = "day" | "sunset" | "night";

export type QualityTier = "lite" | "full";

export type AvatarEmote = "none" | "wave" | "celebrate" | "sit" | "grad";

export type GameMode =
  | "explore"
  | "free-roam"
  | "maba-sprint"
  | "energy-night"
  | "scooter-race"
  | "geoguessr"
  | "photo-hunt"
  | "bus-driver"
  | "kantin-rush"
  | "archery";

export type ZoneGroup = "akademik" | "kuliah-lab" | "fasilitas" | "alam-riset";

export const ZONE_GROUP_LABELS: Record<ZoneGroup, string> = {
  akademik: "Gerbang & Gedung A–F",
  "kuliah-lab": "GKU, Labtek & GSG",
  fasilitas: "Asrama, Masjid & Kantin",
  "alam-riset": "Embung, PLTS & Riset",
};

export const WORLD_BOUNDS = {
  minX: -96,
  maxX: 96,
  minZ: -54,
  maxZ: 72,
} as const;

export const FREE_ROAM_START: [number, number, number] = [6.0, 0, -44.0];

export type ZoneId =
  | "gerbang"
  | "gedung-a"
  | "gedung-b"
  | "poliklinik"
  | "gedung-c"
  | "gedung-d"
  | "gedung-e"
  | "gedung-f"
  | "gku-2"
  | "gku-1"
  | "labtek-1"
  | "labtek-2"
  | "labtek-3"
  | "labtek-ozt"
  | "gsg"
  | "asrama"
  | "masjid-baitul-ilmi"
  | "kantin-rk"
  | "masjid-at-tanwir"
  | "embung-a"
  | "embung-c"
  | "embung-e"
  | "plts"
  | "kebun-raya"
  | "oail";

export interface CampusZone {
  id: ZoneId;
  group: ZoneGroup;
  name: string;
  shortName: string;
  category: string;
  /** Posisi pusat gedung/zona pada bidang 3D (x, y, z) */
  position: [number, number, number];
  /** Titik aman untuk teleport pemain (di area jalan/plaza terbuka, bebas collider) */
  teleportPos: [number, number, number];
  /** Posisi kamera saat Smooth Fly-To ke gedung ini */
  cameraPos: [number, number, number];
  /** Titik fokus kamera saat Smooth Fly-To */
  cameraTarget: [number, number, number];
  buildings: string[];
  description: string;
  funFact: string;
  photoSrc?: string;
  photoAlt?: string;
  accentHex: string;
  geoHint: string;
}

export interface BuildingCollider {
  id: string;
  cx: number;
  cz: number;
  halfW: number;
  halfD: number;
}

export interface AsramaBlockSpec {
  id: string;
  label: string;
  position: [number, number, number];
  size: [number, number, number];
}

export const ASRAMA_TB_BLOCKS: AsramaBlockSpec[] = [
  { id: "tb-1", label: "TB 1", position: [56, 0, -26], size: [8.4, 3.6, 4.0] },
  { id: "tb-2", label: "TB 2", position: [74, 0, -25], size: [8.4, 3.6, 4.0] },
  { id: "tb-3", label: "TB 3", position: [74, 0, -14], size: [8.4, 3.6, 4.0] },
  { id: "tb-4", label: "TB 4", position: [56, 0, -14], size: [8.4, 3.6, 4.0] },
  { id: "tb-5", label: "TB 5", position: [64, 0, -3], size: [8.4, 3.6, 4.0] },
];

export const OVERVIEW_CAMERA: {
  position: [number, number, number];
  target: [number, number, number];
} = {
  position: [0, 118, 128],
  target: [0, 0, 2],
};

/**
 * Daftar AABB Collider seluruh dinding bangunan agar pemain & skuter
 * tidak bisa menembus tembok (sliding collision X/Z terpisah).
 * Tengah Gerbang Utama tetap terbuka agar bisa dilintasi dengan leluasa.
 */
export const BUILDING_COLLIDERS: BuildingCollider[] = [
  // Gerbang Utama (hanya 2 tiang kiri-kanan + pos keamanan, tengah terbuka!)
  { id: "gerbang-kiri", cx: 0.8, cz: -49.5, halfW: 0.9, halfD: 1.2 },
  { id: "gerbang-kanan", cx: 11.2, cz: -49.5, halfW: 0.9, halfD: 1.2 },
  { id: "pos-keamanan", cx: 14.5, cz: -48.0, halfW: 1.4, halfD: 1.2 },

  // Gedung A - F + Poliklinik
  { id: "gedung-a", cx: -5.5, cz: -42.0, halfW: 3.9, halfD: 2.7 },
  { id: "gedung-b", cx: 17.5, cz: -42.0, halfW: 4.0, halfD: 2.6 },
  { id: "poliklinik", cx: 31.0, cz: -43.0, halfW: 2.7, halfD: 2.0 },
  { id: "gedung-c", cx: -8.0, cz: -29.0, halfW: 3.9, halfD: 2.3 },
  { id: "gedung-d", cx: -9.5, cz: -18.0, halfW: 3.7, halfD: 2.2 },
  { id: "gedung-e", cx: 24.0, cz: -10.0, halfW: 4.4, halfD: 2.6 },
  { id: "gedung-f", cx: -7.0, cz: 20.0, halfW: 4.4, halfD: 2.5 },

  // GKU 1 & GKU 2
  { id: "gku-2", cx: -5.0, cz: 6.0, halfW: 4.9, halfD: 3.0 },
  { id: "gku-1", cx: -58.0, cz: 11.0, halfW: 5.3, halfD: 3.0 },

  // Labtek 1, 2, 3, OZT & GSG
  { id: "labtek-1", cx: -58.0, cz: -2.0, halfW: 4.8, halfD: 2.7 },
  { id: "labtek-2", cx: -58.0, cz: 24.0, halfW: 5.0, halfD: 2.7 },
  { id: "labtek-3", cx: -76.0, cz: 4.0, halfW: 4.6, halfD: 2.8 },
  { id: "labtek-ozt", cx: 28.0, cz: 14.0, halfW: 4.6, halfD: 4.6 },
  { id: "gsg", cx: 62.0, cz: 24.0, halfW: 6.1, halfD: 3.9 },

  // Masjid & Kantin Rumah Kayu
  { id: "masjid-baitul-ilmi", cx: -29.0, cz: -27.0, halfW: 2.8, halfD: 2.6 },
  { id: "kantin-rk", cx: -29.0, cz: -16.0, halfW: 2.7, halfD: 1.8 },
  { id: "masjid-at-tanwir", cx: 64.0, cz: -44.0, halfW: 3.4, halfD: 3.2 },

  // Asrama TB 1 - TB 5
  { id: "asrama-tb-1", cx: 56.0, cz: -26.0, halfW: 4.3, halfD: 2.1 },
  { id: "asrama-tb-2", cx: 74.0, cz: -25.0, halfW: 4.3, halfD: 2.1 },
  { id: "asrama-tb-3", cx: 74.0, cz: -14.0, halfW: 4.3, halfD: 2.1 },
  { id: "asrama-tb-4", cx: 56.0, cz: -14.0, halfW: 4.3, halfD: 2.1 },
  { id: "asrama-tb-5", cx: 64.0, cz: -3.0, halfW: 4.3, halfD: 2.1 },

  // PLTS (pagar/gardu area panel surya) & Menara OAIL + Gedung Riset OAIL
  { id: "plts-array", cx: -32.0, cz: 16.0, halfW: 6.5, halfD: 4.7 },
  { id: "oail-tower", cx: 54.0, cz: 52.0, halfW: 3.0, halfD: 3.0 },
  { id: "oail-lab", cx: 49.4, cz: 54.4, halfW: 1.6, halfD: 1.3 },

  // Tugu Bundaran Tengah ITERA (pulau taman tengah, jalan lingkar sekitarnya bebas!)
  { id: "bundaran-island", cx: 6.0, cz: -6.0, halfW: 2.6, halfD: 2.6 },
];

export const CAMPUS_ZONES: CampusZone[] = [
  // ======================== GERBANG & GEDUNG A-F ============================
  {
    id: "gerbang",
    group: "akademik",
    name: "Gerbang Utama ITERA",
    shortName: "Gerbang",
    category: "Akses Jl. Terusan Ryacudu",
    position: [6.0, 0, -49.5],
    teleportPos: [6.0, 0, -44.0],
    cameraPos: [6.0, 16.0, -68.0],
    cameraTarget: [6.0, 2.2, -49.0],
    buildings: ["Gerbang Depan ITERA", "Pos Keamanan", "Poros Boulevard Masuk"],
    description:
      "Pintu masuk utama Institut Teknologi Sumatera di sisi utara yang terhubung langsung dengan Jl. Terusan Ryacudu dan dekat Gerbang Tol Kotabaru.",
    funFact:
      "Bagian tengah gerbang terbuka lebar menembus Boulevard utama dua jalur menuju Bundaran Tengah dan Gedung A–B.",
    accentHex: "#F59E0B",
    geoHint:
      "Gerbang lengkung berlambang emas di sisi paling utara tepat di tepi jalan raya utama dua arah.",
  },
  {
    id: "gedung-a",
    group: "akademik",
    name: "Gedung A (Rektorat)",
    shortName: "Gedung A",
    category: "Rektorat & Administrasi",
    position: [-5.5, 0, -42.0],
    teleportPos: [1.5, 0, -42.0],
    cameraPos: [-19.0, 15.0, -56.0],
    cameraTarget: [-5.5, 2.2, -42.0],
    buildings: ["Gedung A", "Ruang Rektorat", "Layanan Akademik & Humas"],
    description:
      "Gedung ikonik pertama di sisi kanan gerbang (barat boulevard) yang menjadi pusat pimpinan rektorat, administrasi kampus, dan ruang pertemuan resmi.",
    funFact:
      "Gedung A termasuk bangunan paling awal berdiri di ITERA dan berhadapan langsung dengan Gedung B mengapit boulevard masuk.",
    accentHex: "#F59E0B",
    geoHint:
      "Gedung bertingkat beratap navy-emas yang berdiri di sisi barat boulevard tepat setelah masuk Gerbang Utama.",
  },
  {
    id: "gedung-b",
    group: "akademik",
    name: "Gedung B (Galeri ITERA)",
    shortName: "Gedung B",
    category: "Layanan & Galeri Kampus",
    position: [17.5, 0, -42.0],
    teleportPos: [10.5, 0, -42.0],
    cameraPos: [30.0, 15.0, -56.0],
    cameraTarget: [17.5, 2.0, -42.0],
    buildings: ["Gedung B", "Galeri ITERA", "Ruang Layanan Mahasiswa"],
    description:
      "Bangunan akademik dan layanan di sisi timur poros gerbang masuk, menaungi Galeri ITERA serta ruang perkantoran dan kegiatan mahasiswa.",
    funFact:
      "Sering jadi titik kumpul tamu kunjungan sekolah dan pameran informasi kampus.",
    photoSrc: "/images/campus/ukm-himpunan.webp",
    photoAlt: "Aktivitas mahasiswa dan pameran karya di lingkungan gedung ITERA",
    accentHex: "#38BDF8",
    geoHint:
      "Gedung di sisi timur boulevard depan, berseberangan dengan Gedung A dan dekat Poliklinik.",
  },
  {
    id: "poliklinik",
    group: "akademik",
    name: "Poliklinik ITERA",
    shortName: "Poliklinik",
    category: "Layanan Kesehatan Kampus",
    position: [31.0, 0, -43.0],
    teleportPos: [31.0, 0, -37.5],
    cameraPos: [42.0, 13.0, -54.0],
    cameraTarget: [31.0, 1.4, -43.0],
    buildings: ["Poliklinik Kesehatan ITERA", "Ruang Periksa & P3K"],
    description:
      "Fasilitas layanan kesehatan dasar bagi mahasiswa, dosen, dan tenaga kependidikan ITERA di sisi timur laut area depan kampus.",
    funFact:
      "Mahasiswa aktif ITERA dapat mengakses layanan pemeriksaan kesehatan dasar di Poliklinik kampus.",
    accentHex: "#EF4444",
    geoHint:
      "Bangunan putih berlantai satu dengan tanda palang merah di atapnya, di sebelah timur Gedung B.",
  },
  {
    id: "gedung-c",
    group: "akademik",
    name: "Gedung C ITERA",
    shortName: "Gedung C",
    category: "Gedung Perkuliahan & Prodi",
    position: [-8.0, 0, -29.0],
    teleportPos: [1.0, 0, -29.0],
    cameraPos: [-22.0, 15.0, -39.0],
    cameraTarget: [-8.0, 2.0, -29.0],
    buildings: ["Gedung C", "Ruang Kelas", "Sekretariat Prodi"],
    description:
      "Gedung perkuliahan berlantai banyak yang menampung ruang kelas, ruang dosen, dan sekretariat program studi di sisi barat poros tengah.",
    funFact:
      "Berada strategis di antara Gedung A, Gedung D, dan Masjid Baitul Ilmi.",
    accentHex: "#38BDF8",
    geoHint:
      "Gedung kuliah di belakang Gedung A, sejajar di sebelah utara Gedung D dekat Boulevard.",
  },
  {
    id: "gedung-d",
    group: "akademik",
    name: "Gedung D ITERA",
    shortName: "Gedung D",
    category: "Gedung Perkuliahan & Riset",
    position: [-9.5, 0, -18.0],
    teleportPos: [0.5, 0, -18.0],
    cameraPos: [-22.0, 14.5, -10.0],
    cameraTarget: [-9.5, 1.8, -18.0],
    buildings: ["Gedung D", "Ruang Kuliah", "Lab Komputer & Prodi"],
    description:
      "Blok gedung perkuliahan di sisi utara Koridor Tengah Barat yang dekat dengan Bundaran Utama, Kantin Rumah Kayu, dan Embung C.",
    funFact:
      "Dari Gedung D tinggal menyeberang jalan sedikit untuk langsung menuju GKU 2 dan Embung C.",
    accentHex: "#0EA5E9",
    geoHint:
      "Gedung kuliah yang berdiri di antara Gedung C dan Koridor Tengah Barat dekat Bundaran.",
  },
  {
    id: "gedung-e",
    group: "akademik",
    name: "Gedung E ITERA",
    shortName: "Gedung E",
    category: "Gedung Perkuliahan & Fakultas",
    position: [24.0, 0, -10.0],
    teleportPos: [15.5, 0, -10.0],
    cameraPos: [38.0, 16.0, -22.0],
    cameraTarget: [24.0, 2.2, -10.0],
    buildings: ["Gedung E", "Ruang Kuliah Fakultas", "Ruang Seminar"],
    description:
      "Gedung kuliah modern berukuran besar di sisi timur Bundaran Utama yang digunakan untuk perkuliahan berbagai prodi dan kegiatan seminar akademik.",
    funFact:
      "Lokasinya sangat dekat dari kompleks Asrama TB — favorit maba yang kuliah pagi!",
    accentHex: "#6366F1",
    geoHint:
      "Gedung kuliah besar yang berdiri sendiri di kavling hijau sebelah timur Bundaran Utama.",
  },
  {
    id: "gedung-f",
    group: "akademik",
    name: "Gedung F ITERA",
    shortName: "Gedung F",
    category: "Gedung Perkuliahan & Prodi",
    position: [-7.0, 0, 20.0],
    teleportPos: [1.5, 0, 20.0],
    cameraPos: [-20.0, 16.0, 34.0],
    cameraTarget: [-7.0, 2.2, 20.0],
    buildings: ["Gedung F", "Ruang Kuliah", "Ruang Diskusi Prodi"],
    description:
      "Gedung perkuliahan di sisi selatan poros tengah, berada di antara GKU 2 dan Koridor Selatan menuju Embung E serta Kebun Raya.",
    funFact:
      "Menawarkan pemandangan terbuka ke arah Embung E dan Kebun Raya ITERA di sebelah selatan.",
    accentHex: "#0284C7",
    geoHint:
      "Gedung kuliah di sebelah selatan GKU 2 yang berbatasan dengan Koridor Selatan kampus.",
  },

  // ======================== GKU, LABTEK & GSG ===============================
  {
    id: "gku-2",
    group: "kuliah-lab",
    name: "Gedung Kuliah Umum 2 (GKU 2)",
    shortName: "GKU 2",
    category: "Pusat Kuliah TPB Tengah",
    position: [-5.0, 0, 6.0],
    teleportPos: [2.8, 0, 6.0],
    cameraPos: [12.0, 19.0, 20.0],
    cameraTarget: [-5.0, 2.8, 6.0],
    buildings: ["GKU 2", "Ruang Kelas Besar TPB", "Aula & Layanan Akademik"],
    description:
      "Gedung kuliah umum megah di jantung kampus dekat Bundaran Tengah yang menjadi lokasi kuliah bersama mahasiswa tahun pertama (TPB).",
    funFact:
      "Fasad kaca modern dan ruang kelas ber-AC membuat GKU 2 jadi salah satu ikon foto wajib mahasiswa baru ITERA.",
    photoSrc: "/images/campus/gku-itera.jpg",
    photoAlt: "Gedung Kuliah Umum (GKU) Institut Teknologi Sumatera",
    accentHex: "#F59E0B",
    geoHint:
      "Gedung putih bertingkat tinggi berlis emas di poros tengah kampus tepat di sebelah timur Embung C.",
  },
  {
    id: "gku-1",
    group: "kuliah-lab",
    name: "Gedung Kuliah Umum 1 (GKU 1)",
    shortName: "GKU 1",
    category: "Pusat Kuliah TPB & Perpustakaan",
    position: [-58.0, 0, 11.0],
    teleportPos: [-48.5, 0, 11.0],
    cameraPos: [-39.0, 19.0, 24.0],
    cameraTarget: [-58.0, 2.8, 11.0],
    buildings: ["GKU 1", "UPA Perpustakaan ITERA", "Ruang Kelas TPB Barat"],
    description:
      "Gedung kuliah umum megah di kawasan barat kampus yang diapit oleh Labtek 1 dan Labtek 2, dilengkapi ruang kelas besar serta perpustakaan.",
    funFact:
      "Di antara dua sesi kuliah TPB, mahasiswa sering mampir belajar dan mencari referensi di area perpustakaan GKU 1.",
    photoSrc: "/images/campus/gku-itera.jpg",
    photoAlt: "Gedung Kuliah Umum ITERA",
    accentHex: "#D4AF37",
    geoHint:
      "Gedung kuliah tinggi berwarna putih-emas di kawasan barat yang diapit langsung oleh Labtek 1 dan Labtek 2.",
  },
  {
    id: "labtek-1",
    group: "kuliah-lab",
    name: "Labtek 1 ITERA",
    shortName: "Labtek 1",
    category: "Laboratorium Teknik Terpadu",
    position: [-58.0, 0, -2.0],
    teleportPos: [-48.5, 0, -2.0],
    cameraPos: [-42.0, 17.0, -16.0],
    cameraTarget: [-58.0, 2.4, -2.0],
    buildings: ["Gedung Labtek 1", "Laboratorium Dasar & Rekayasa"],
    description:
      "Gedung laboratorium teknik terpadu di sisi barat laut kompleks Labtek untuk praktikum bersama prodi-prodi teknik dan sains.",
    funFact:
      "Berada tepat di seberang barat PLTS 1 MWp dan sebelah utara GKU 1.",
    accentHex: "#6366F1",
    geoHint:
      "Gedung laboratorium beratap biru di sisi paling utara deretan barat, tepat di utara GKU 1.",
  },
  {
    id: "labtek-2",
    group: "kuliah-lab",
    name: "Labtek 2 ITERA",
    shortName: "Labtek 2",
    category: "Laboratorium & Riset Prodi",
    position: [-58.0, 0, 24.0],
    teleportPos: [-48.5, 0, 24.0],
    cameraPos: [-40.0, 18.0, 38.0],
    cameraTarget: [-58.0, 2.4, 24.0],
    buildings: ["Gedung Labtek 2", "Laboratorium Komputer & Teknik"],
    description:
      "Gedung laboratorium terpadu di sisi selatan GKU 1 yang menjadi pusat praktikum mahasiswa berbagai program studi FTI, FTIK, dan FS.",
    funFact:
      "Suasananya paling ramai di jam praktikum siang dan berbatasan langsung dengan kawasan hijau Kebun Raya.",
    accentHex: "#4F46E5",
    geoHint:
      "Gedung laboratorium beratap biru di sebelah selatan GKU 1 dekat sudut barat daya Koridor Selatan.",
  },
  {
    id: "labtek-3",
    group: "kuliah-lab",
    name: "Labtek 3 ITERA",
    shortName: "Labtek 3",
    category: "Laboratorium & Studio Prodi",
    position: [-76.0, 0, 4.0],
    teleportPos: [-68.0, 0, 4.0],
    cameraPos: [-92.0, 18.0, 18.0],
    cameraTarget: [-76.0, 2.2, 4.0],
    buildings: ["Gedung Labtek 3", "Studio & Lab Pengujian"],
    description:
      "Gedung laboratorium terpadu di sisi paling barat kawasan Labtek untuk kegiatan riset, pengujian material, dan studio rekayasa.",
    funFact:
      "Berdiri tenang di sisi paling barat kampus tidak jauh dari Embung B yang asri.",
    accentHex: "#4338CA",
    geoHint:
      "Gedung laboratorium beratap biru yang berdiri paling barat di belakang Labtek 1 dan GKU 1.",
  },
  {
    id: "labtek-ozt",
    group: "kuliah-lab",
    name: "Labtek OZT (Ofyar Z. Tamin)",
    shortName: "Labtek OZT",
    category: "Lab Riset Ikonik Oktagon",
    position: [28.0, 0, 14.0],
    teleportPos: [38.0, 0, 14.0],
    cameraPos: [44.0, 19.0, 28.0],
    cameraTarget: [28.0, 2.8, 14.0],
    buildings: ["Labtek OZT (Oktagon)", "Ruang Riset & Inovasi"],
    description:
      "Gedung laboratorium riset berarsitektur oktagon (segi delapan) yang sangat ikonik di kawasan timur-tengah ITERA.",
    funFact:
      "Dinamai untuk mengenang Rektor pertama sekaligus perintis ITERA, Prof. Ir. Ofyar Z. Tamin, M.Sc. (Eng)., Ph.D.",
    accentHex: "#8B5CF6",
    geoHint:
      "Satu-satunya gedung berbentuk segi delapan (oktagon) bermahkota emas di kavling timur-selatan.",
  },
  {
    id: "gsg",
    group: "kuliah-lab",
    name: "Gedung Serbaguna (GSG ITERA)",
    shortName: "GSG",
    category: "Aula Besar, Wisuda & Expo",
    position: [62.0, 0, 24.0],
    teleportPos: [50.5, 0, 24.0],
    cameraPos: [78.0, 19.0, 39.0],
    cameraTarget: [62.0, 2.2, 24.0],
    buildings: ["Gedung Serbaguna (GSG)", "Aula Utama & Lapangan Indoor"],
    description:
      "Gedung serbaguna berkapasitas besar di sisi tenggara kampus untuk acara wisuda, PPLK mahasiswa baru, seminar nasional, dan turnamen olahraga.",
    funFact:
      "Setiap mahasiswa baru ITERA pasti merasakan momen penyambutan kampus dan kelak wisuda di kawasan GSG.",
    accentHex: "#F59E0B",
    geoHint:
      "Gedung beratap lebar dan megah di sisi timur Koridor Vertikal Timur dekat jalan menuju OAIL.",
  },

  // ======================== ASRAMA, MASJID & KANTIN =========================
  {
    id: "asrama",
    group: "fasilitas",
    name: "Asrama Mahasiswa (Asrama TB)",
    shortName: "Asrama TB",
    category: "Hunian Maba TB 1 – TB 5",
    position: [64.0, 0, -16.0],
    teleportPos: [48.5, 0, -18.0],
    cameraPos: [84.0, 26.0, -34.0],
    cameraTarget: [64.0, 2.4, -15.0],
    buildings: [
      "Asrama TB 1",
      "Asrama TB 2",
      "Asrama TB 3",
      "Asrama TB 4",
      "Asrama TB 5",
      "Lapangan Olahraga Asrama",
    ],
    description:
      "Kompleks 5 gedung hunian bertingkat (TB 1 s.d. TB 5) khusus mahasiswa baru tahun pertama (TPB), dilengkapi pembinaan karakter, keamanan 24 jam, dan lapangan olahraga.",
    funFact:
      "Tinggal di Asrama TB memudahkan maba dari luar kota langsung dapat teman lintas prodi tanpa pusing cari kos di awal kuliah.",
    accentHex: "#10B981",
    geoHint:
      "Deretan 5 blok gedung hunian beratap hijau (TB 1–5) di sisi timur kampus berdampingan dengan lapangan biru.",
  },
  {
    id: "masjid-baitul-ilmi",
    group: "fasilitas",
    name: "Masjid Baitul Ilmi ITERA",
    shortName: "Masjid Baitul Ilmi",
    category: "Sarana Ibadah Tengah-Barat",
    position: [-29.0, 0, -27.0],
    teleportPos: [-22.0, 0, -27.0],
    cameraPos: [-42.0, 15.0, -38.0],
    cameraTarget: [-29.0, 2.2, -27.0],
    buildings: ["Masjid Baitul Ilmi", "Area Kajian & Tempat Wudu"],
    description:
      "Masjid kampus utama di sisi tengah-barat ITERA yang sejuk dan sangat dekat dari Gedung C, Gedung D, Embung A, dan Kantin Rumah Kayu.",
    funFact:
      "Menjadi pusat kegiatan kajian mahasiswa, buka puasa bersama, dan istirahat tenang di sela jadwal kuliah.",
    accentHex: "#14B8A6",
    geoHint:
      "Masjid berkubah hijau-emas dengan menara di sebelah utara Kantin Rumah Kayu dan selatan Embung A.",
  },
  {
    id: "kantin-rk",
    group: "fasilitas",
    name: "Kantin Rumah Kayu (RK)",
    shortName: "Kantin RK",
    category: "Pusat Kuliner Mahasiswa",
    position: [-29.0, 0, -16.0],
    teleportPos: [-22.5, 0, -16.0],
    cameraPos: [-40.0, 13.0, -10.0],
    cameraTarget: [-29.0, 1.4, -16.0],
    buildings: ["Kantin Rumah Kayu (RK)", "Deretan Tenant Makanan & Minuman"],
    description:
      "Kantin ikonik bernuansa kayu hangat yang jadi spot makan siang dan nongkrong favorit mahasiswa ITERA dengan harga ramah kantong.",
    funFact:
      "Bersebelahan langsung dengan Masjid Baitul Ilmi dan hanya beberapa langkah dari Koridor Tengah Barat.",
    accentHex: "#D97706",
    geoHint:
      "Bangunan bernuansa kayu cokelat beratap limas tepat di sebelah selatan Masjid Baitul Ilmi.",
  },
  {
    id: "masjid-at-tanwir",
    group: "fasilitas",
    name: "Masjid Raya At-Tanwir ITERA",
    shortName: "Masjid At-Tanwir",
    category: "Masjid Raya Sisi Timur Laut",
    position: [64.0, 0, -44.0],
    teleportPos: [55.5, 0, -44.0],
    cameraPos: [78.0, 17.0, -56.0],
    cameraTarget: [64.0, 2.6, -44.0],
    buildings: ["Masjid Raya At-Tanwir", "Plaza Ibadah Timur Laut"],
    description:
      "Masjid megah di kawasan timur laut ITERA yang dekat dengan kompleks Asrama TB dan tepi selatan Jl. Terusan Ryacudu.",
    funFact:
      "Kapasitasnya luas sehingga sering digunakan untuk salat Jumat berjamaah dan agenda keagamaan besar penghuni Asrama TB.",
    accentHex: "#0D9488",
    geoHint:
      "Masjid berkubah hijau-emas berukuran paling besar di sudut timur laut dekat Jl. Terusan Ryacudu & Asrama TB.",
  },

  // ======================== EMBUNG, PLTS & RISET ============================
  {
    id: "embung-a",
    group: "alam-riset",
    name: "Embung A (Poros Depan)",
    shortName: "Embung A",
    category: "Konservasi Air & Jogging",
    position: [-34.0, 0, -44.0],
    teleportPos: [-34.0, 0, -38.5],
    cameraPos: [-34.0, 16.0, -60.0],
    cameraTarget: [-34.0, 0.5, -44.0],
    buildings: ["Embung A", "Tanggul Jogging & Outdoor Gym"],
    description:
      "Embung memanjang di sisi barat laut tepat di belakang Jl. Terusan Ryacudu yang menyejukkan kawasan depan kampus dan dilengkapi area olahraga.",
    funFact:
      "Sore hari menjadi salah satu spot jogging dan menikmati pantulan langit senja paling favorit mahasiswa.",
    photoSrc: "/images/campus/embung-itera.webp",
    photoAlt: "Refleksi senja di Embung ITERA",
    accentHex: "#0EA5E9",
    geoHint:
      "Kolam air biru memanjang lebar di sisi barat laut dekat Jl. Terusan Ryacudu dan Gedung A.",
  },
  {
    id: "embung-c",
    group: "alam-riset",
    name: "Embung C (Jogging Track)",
    shortName: "Embung C",
    category: "Taman Air Tengah Kampus",
    position: [-19.5, 0, 3.0],
    teleportPos: [-19.5, 0, -3.5],
    cameraPos: [-19.5, 16.0, -14.0],
    cameraTarget: [-19.5, 0.5, 3.0],
    buildings: ["Embung C", "Lintasan Jogging Melingkar", "Batu Loncatan"],
    description:
      "Embung berbentuk bundar ikonik di tengah kampus dengan jogging track bata merah dan batu loncatan yang berada tepat di sebelah barat GKU 2.",
    funFact:
      "Kamu bisa melompati deretan batu loncatan di tengah Embung C sambil menikmati suasana sore!",
    photoSrc: "/images/campus/embung-itera.webp",
    photoAlt: "Suasana Embung ITERA saat senja",
    accentHex: "#0284C7",
    geoHint:
      "Kolam bundar berlingkar lintasan jogging cokelat dengan 3 batu loncatan tepat di sebelah barat GKU 2.",
  },
  {
    id: "embung-e",
    group: "alam-riset",
    name: "Embung E (Embung Selatan)",
    shortName: "Embung E",
    category: "Embung Terluas di ITERA",
    position: [8.0, 0, 49.0],
    teleportPos: [8.0, 0, 39.5],
    cameraPos: [8.0, 20.0, 68.0],
    cameraTarget: [8.0, 0.5, 49.0],
    buildings: ["Embung E Selatan", "Kawasan Resapan & Ruang Hijau"],
    description:
      "Embung terbesar di kawasan selatan ITERA yang membentang di antara Kebun Raya ITERA dan bukit Observatorium Astronomi (OAIL).",
    funFact:
      "Berperan besar menjaga ekosistem air Forest Campus sekaligus menjadi panorama senja yang sangat luas.",
    photoSrc: "/images/campus/embung-itera.webp",
    photoAlt: "Pemandangan luas Embung ITERA",
    accentHex: "#0369A1",
    geoHint:
      "Kolam air biru paling luas di sisi selatan kampus, berada di antara Kebun Raya dan bukit OAIL.",
  },
  {
    id: "plts",
    group: "alam-riset",
    name: "PLTS ITERA 1 MWp",
    shortName: "PLTS 1 MWp",
    category: "Lab Energi Terbarukan",
    position: [-32.0, 0, 16.0],
    teleportPos: [-41.5, 0, 16.0],
    cameraPos: [-44.0, 18.0, 29.0],
    cameraTarget: [-32.0, 1.0, 16.0],
    buildings: ["Ladang Panel Surya 1 MWp", "Gardu Inverter & Lab Energi"],
    description:
      "Pembangkit Listrik Tenaga Surya berkapasitas 1 Megawatt-peak yang menjadi laboratorium energi terbarukan terbesar di kampus Sumatera.",
    funFact:
      "Berada di kavling khusus yang rapi di sisi timur Koridor Labtek, menyuplai listrik ramah lingkungan untuk kampus.",
    accentHex: "#2563EB",
    geoHint:
      "Hamparan deretan panel surya biru mengilap tersusun miring rapi di kavling antara Embung C dan Koridor Barat.",
  },
  {
    id: "kebun-raya",
    group: "alam-riset",
    name: "Kebun Raya ITERA",
    shortName: "Kebun Raya",
    category: "Paru-Paru Hijau 75,5 Ha",
    position: [-48.0, 0, 52.0],
    teleportPos: [-48.0, 0, 38.0],
    cameraPos: [-68.0, 24.0, 72.0],
    cameraTarget: [-48.0, 1.8, 52.0],
    buildings: [
      "Hutan Konservasi Flora Sumatera",
      "Gazebo Taman & Labirin",
      "Lintasan Jogging Hijau",
    ],
    description:
      "Kawasan konservasi flora pamah Sumatera seluas 75,5 hektare di sudut barat daya kampus yang menjadi laboratorium alam dan paru-paru hijau ITERA.",
    funFact:
      "ITERA termasuk sangat sedikit PTN di Indonesia yang memiliki Kebun Raya resmi di dalam area kampusnya sendiri.",
    photoSrc: "/images/campus/kebun-raya-itera.jpg",
    photoAlt: "Kawasan hijau dan gerbang Kebun Raya ITERA",
    accentHex: "#22C55E",
    geoHint:
      "Hamparan hutan taman hijau paling rimbun di sudut barat daya dengan gazebo bundar dan jalan setapak melingkar.",
  },
  {
    id: "oail",
    group: "alam-riset",
    name: "Observatorium Astronomi (OAIL)",
    shortName: "OAIL",
    category: "Pusat Riset Antariksa",
    position: [54.0, 0, 52.0],
    teleportPos: [44.0, 0, 44.0],
    cameraPos: [72.0, 22.0, 70.0],
    cameraTarget: [54.0, 3.6, 52.0],
    buildings: [
      "Kubah Teleskop Robotik OAIL",
      "Gedung Riset Astronomi",
      "Bukit Pengamatan Langit",
    ],
    description:
      "Observatorium Astronomi ITERA Lampung (OAIL) menjadi pusat pengamatan langit modern Sumatera untuk pengamatan bulan, planet, dan riset Sains Atmosfer & Keplanetan.",
    funFact:
      "Saat suasana diganti ke Malam, kubah putih teleskop OAIL memancarkan sorot cahaya ke langit berbintang.",
    photoSrc: "/images/campus/oail-itera.webp",
    photoAlt: "Kubah teleskop Observatorium Astronomi ITERA Lampung (OAIL)",
    accentHex: "#A855F7",
    geoHint:
      "Menara putih berkubah setengah bola berputar di atas bukit hijau di sudut tenggara kampus.",
  },
];

export function getZoneById(id: ZoneId): CampusZone {
  return CAMPUS_ZONES.find((z) => z.id === id) ?? CAMPUS_ZONES[0];
}

// ============================================================================
// KONFIGURASI 5 MINI-GAME INTERAKTIF (TERSKALA PETA SUPER BESAR 204 x 154)
// ============================================================================

export interface MiniGameMeta {
  id: Exclude<GameMode, "explore" | "free-roam">;
  title: string;
  tagline: string;
  controlHint: string;
  durationHint: string;
  badge: string;
  accentClass: string;
  /** Hanya terbuka di Mode Full (agar Mode Ringan tetap hemat GPU/memori HP) */
  fullOnly?: boolean;
}

export const MINI_GAMES: MiniGameMeta[] = [
  {
    id: "maba-sprint",
    title: "Maba Telat Kuliah!",
    tagline:
      "Kejar jadwal kuliah dari Asrama TB ke GKU 2, Gedung C, Labtek 2, hingga Kantin RK sambil ambil Speed Boost dan lompati pembatas.",
    controlHint: "Jalan + Lompat (WASD / Analog 360° + Lompat)",
    durationHint: "±1 menit",
    badge: "Sprint & Lompat",
    accentClass: "bg-amber-500/15 text-amber-300 border-amber-500/35",
  },
  {
    id: "energy-night",
    title: "Nyalakan Energi Kampus!",
    tagline:
      "ITERA blackout di malam hari! Aktifkan 5 titik energi (PLTS, GKU 2, Labtek 1, Embung C, OAIL) untuk menerangi seluruh kampus.",
    controlHint: "Jalan + Lompat (Mode Malam Otomatis)",
    durationHint: "±1–2 menit",
    badge: "Misi Sains Malam",
    accentClass: "bg-sky-500/15 text-sky-300 border-sky-500/35",
  },
  {
    id: "scooter-race",
    title: "Skuter Keliling ITERA",
    tagline:
      "Naik skuter listrik 3D menyusuri jalan boulevard kampus yang luas melewati 8 cincin checkpoint emas secepat mungkin!",
    controlHint: "Kemudikan Skuter + Lompat (Time Attack)",
    durationHint: "±50 detik",
    badge: "Balap Ring Race",
    accentClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
  },
  {
    id: "geoguessr",
    title: "GeoGuessr Mini ITERA",
    tagline:
      "5 ronde tebak nama gedung spesifik tanpa label! Putar kamera 3D, amati ciri bangunannya, dan tebak seakurat mungkin.",
    controlHint: "1 Tangan — Putar Kamera & Pilih Jawaban",
    durationHint: "±1 menit",
    badge: "Tebak Gedung",
    accentClass: "bg-indigo-500/15 text-indigo-300 border-indigo-500/35",
  },
  {
    id: "photo-hunt",
    title: "ITERA 3D Photo Hunt",
    tagline:
      "Selesaikan 5 misi fotografer kampus (termasuk Sunset di Embung C & OAIL Malam), jepret langsung dari 3D, dan unduh hasil PNG-nya!",
    controlHint: "1 Tangan — Cari Angle, Atur Waktu & Jepret",
    durationHint: "±1–2 menit",
    badge: "Foto & Unduh PNG",
    accentClass: "bg-rose-500/15 text-rose-300 border-rose-500/35",
  },
  {
    id: "bus-driver",
    title: "Driver Bus ITERA!",
    tagline:
      "Kemudikan langsung Bus Kampus ITERA! Jemput maba di halte Gerbang & Asrama TB lalu antar ke GKU 2, Labtek 2, dan GSG.",
    controlHint: "Setir Bus (WASD / Analog 360°)",
    durationHint: "±1 menit",
    badge: "Mode Full • Bus",
    accentClass: "bg-cyan-500/15 text-cyan-300 border-cyan-500/35",
    fullOnly: true,
  },
  {
    id: "kantin-rush",
    title: "Kantin Rumah Kayu Rush!",
    tagline:
      "Bantu layani antrean mahasiswa lapar jam istirahat di Kantin RK dalam 45 detik! Cocokkan menu makanan & minuman secepat mungkin.",
    controlHint: "1 Tangan — Tap Menu Pesanan Cepat",
    durationHint: "45 detik",
    badge: "Mode Full • Kantin",
    accentClass: "bg-orange-500/15 text-orange-300 border-orange-500/35",
    fullOnly: true,
  },
  {
    id: "archery",
    title: "Arena Panahan UKM ITERA",
    tagline:
      "Uji fokusmu dengan 5 anak panah di stand UKM Panahan dekat Kebun Raya! Bidik 3 papan target bergerak dan incar bullseye kuning.",
    controlHint: "1 Tangan — Bidik & Lepas Panah 3D",
    durationHint: "±45 detik",
    badge: "Mode Full • UKM",
    accentClass: "bg-lime-500/15 text-lime-300 border-lime-500/35",
    fullOnly: true,
  },
];

// GAME 1: MABA TELAT KULIAH! (Semua titik & rintangan di koridor jalan terbuka)
export interface SprintCheckpoint {
  id: string;
  zoneId: ZoneId;
  title: string;
  missionText: string;
  position: [number, number, number];
}

export const MABA_SPRINT_START: [number, number, number] = [44.0, 0, -34.0];

export const MABA_SPRINT_CHECKPOINTS: SprintCheckpoint[] = [
  {
    id: "sprint-1",
    zoneId: "asrama",
    title: "Asrama TB 1",
    missionText: "07:05 — Ambil KTM & jas lab di depan Asrama TB 1!",
    position: [48.5, 0, -26.0],
  },
  {
    id: "sprint-2",
    zoneId: "gku-2",
    title: "GKU 2 (Kelas TPB)",
    missionText: "07:15 — Lari lewat Boulevard ke GKU 2! Absen Kalkulus mau ditutup!",
    position: [6.0, 0, 6.0],
  },
  {
    id: "sprint-3",
    zoneId: "gedung-c",
    title: "Gedung C",
    missionText: "09:30 — Cepat ke Gedung C! Kumpulkan tugas ke ruang prodi!",
    position: [6.0, 0, -29.0],
  },
  {
    id: "sprint-4",
    zoneId: "labtek-2",
    title: "Labtek 2",
    missionText: "13:00 — Kejar praktikum di Labtek 2 sisi barat kampus!",
    position: [-44.0, 0, 24.0],
  },
  {
    id: "sprint-5",
    zoneId: "kantin-rk",
    title: "Kantin Rumah Kayu",
    missionText: "16:30 — Kuliah beres! Lari santai ke Kantin RK & Embung C!",
    position: [-22.5, 0, -12.0],
  },
];

export const SPRINT_BOOST_PADS: [number, number, number][] = [
  [26.0, 0, -34.0],
  [6.0, 0, -18.0],
  [-18.0, 0, -6.0],
  [-44.0, 0, 10.0],
];

export const SPRINT_HURDLES: { pos: [number, number, number]; rotY: number }[] = [
  { pos: [16.0, 0, -34.0], rotY: 1.57 },
  { pos: [6.0, 0, -22.0], rotY: 0 },
  { pos: [-28.0, 0, -6.0], rotY: 1.57 },
  { pos: [-44.0, 0, 16.0], rotY: 0 },
];

// GAME 2: NYALAKAN ENERGI KAMPUS!
export interface EnergyNode {
  id: ZoneId;
  label: string;
  position: [number, number, number];
  factReward: string;
}

export const ENERGY_NIGHT_START: [number, number, number] = [6.0, 0, -44.0];

export const ENERGY_NODES: EnergyNode[] = [
  {
    id: "plts",
    label: "PLTS 1 MWp",
    position: [-41.5, 0, 16.0],
    factReward: "PLTS ITERA 1 MWp menyala! Suplai energi surya aktif.",
  },
  {
    id: "gku-2",
    label: "GKU 1 & 2",
    position: [6.0, 0, 6.0],
    factReward: "Lampu GKU 1 & 2 menyala terang! Kelas & perpustakaan aktif.",
  },
  {
    id: "labtek-1",
    label: "Kompleks Labtek",
    position: [-44.0, 0, -2.0],
    factReward: "Daya Labtek 1–3 & OZT pulih! Laboratorium riset menyala.",
  },
  {
    id: "embung-c",
    label: "Deretan Embung",
    position: [-19.5, 0, -6.0],
    factReward: "Lampu jogging track Embung menyala indah memantul di air.",
  },
  {
    id: "oail",
    label: "Observatorium OAIL",
    position: [44.0, 0, 44.0],
    factReward: "Kubah OAIL aktif! Sinar teleskop menembus langit berbintang.",
  },
];

// GAME 3: SKUTER KELILING ITERA (8 Checkpoint Rings tepat di poros aspal jalan raya!)
export interface ScooterRing {
  id: string;
  label: string;
  position: [number, number, number];
  rotY: number;
}

export const SCOOTER_RACE_START: [number, number, number] = [6.0, 0, -46.0];

export const SCOOTER_RINGS: ScooterRing[] = [
  { id: "r1", label: "Poros Gedung A–B", position: [6.0, 0, -34.0], rotY: 0 },
  { id: "r2", label: "Utara Bundaran", position: [6.0, 0, -15.0], rotY: 0 },
  { id: "r3", label: "Koridor Embung C", position: [-18.0, 0, -6.0], rotY: 1.57 },
  { id: "r4", label: "Koridor Labtek 1", position: [-44.0, 0, 4.0], rotY: 0 },
  { id: "r5", label: "Belokan Labtek 2", position: [-44.0, 0, 26.0], rotY: 0.35 },
  { id: "r6", label: "Poros Gedung F", position: [-4.0, 0, 30.0], rotY: 1.57 },
  { id: "r7", label: "Tikungan GSG & OZT", position: [44.0, 0, 22.0], rotY: 0 },
  { id: "r8", label: "Finish Asrama TB", position: [44.0, 0, -20.0], rotY: 0 },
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
    title: "Senja di Embung C ITERA",
    instruction:
      "Atur suasana ke Senja, lalu arahkan kamera ke Embung C (Jogging Track) dan jepret!",
    targetZoneId: "embung-c",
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
    title: "Cahaya Malam GKU 2",
    instruction:
      "Aktifkan suasana Malam agar jendela gedung menyala hangat, fokus ke GKU 2, lalu jepret!",
    targetZoneId: "gku-2",
    requiredTime: "night",
    requiredTimeLabel: "Malam",
  },
];

// ============================================================================
// HALTE BUS, RUTE BUS KAMPUS ITERA & GAME 6: DRIVER BUS ITERA!
// ============================================================================

export interface BusStopSpec {
  id: string;
  label: string;
  position: [number, number, number];
  rotY: number;
  /** Titik turun penumpang aman di tepi trotoar */
  dropPos: [number, number, number];
}

export const BUS_STOPS: BusStopSpec[] = [
  {
    id: "halte-gerbang",
    label: "Halte Gerbang",
    position: [10.6, 0, -40.2],
    rotY: -Math.PI / 2,
    dropPos: [9.5, 0, -40.2],
  },
  {
    id: "halte-gku2",
    label: "Halte GKU 2",
    position: [10.6, 0, 6.0],
    rotY: -Math.PI / 2,
    dropPos: [9.5, 0, 6.0],
  },
  {
    id: "halte-labtek",
    label: "Halte Labtek",
    position: [-48.2, 0, 4.5],
    rotY: Math.PI / 2,
    dropPos: [-46.8, 0, 4.5],
  },
  {
    id: "halte-asrama",
    label: "Halte Asrama TB",
    position: [48.2, 0, -20.0],
    rotY: -Math.PI / 2,
    dropPos: [46.8, 0, -20.0],
  },
];

/** Jalur putaran resmi Bus Kampus ITERA di atas aspal utama (bebas collider & bundaran) */
export const CAMPUS_BUS_LOOP_POINTS: [number, number][] = [
  [6.0, -48.0],
  [6.0, -11.6],
  [1.4, -8.8],
  [1.4, -6.0],
  [-44.0, -6.0],
  [-44.0, 30.0],
  [44.0, 30.0],
  [44.0, -34.0],
  [6.0, -34.0],
];

export interface BusDriverMission {
  id: string;
  kind: "pickup" | "dropoff";
  title: string;
  missionText: string;
  position: [number, number, number];
}

export const BUS_DRIVER_START: [number, number, number] = [6.0, 0, -44.0];

export const BUS_DRIVER_MISSIONS: BusDriverMission[] = [
  {
    id: "bus-1",
    kind: "pickup",
    title: "Halte Gerbang Utama",
    missionText: "Jemput rombongan maba di Halte Gerbang Utama!",
    position: [6.0, 0, -40.2],
  },
  {
    id: "bus-2",
    kind: "dropoff",
    title: "Halte GKU 2",
    missionText: "Antar penumpang ke Halte GKU 2 untuk kuliah pagi TPB!",
    position: [6.0, 0, 6.0],
  },
  {
    id: "bus-3",
    kind: "pickup",
    title: "Halte Asrama TB",
    missionText: "Jemput mahasiswa penghuni Asrama TB di koridor timur!",
    position: [44.0, 0, -20.0],
  },
  {
    id: "bus-4",
    kind: "dropoff",
    title: "Halte Labtek",
    missionText: "Antar mahasiswa praktikum menuju Halte Labtek sisi barat!",
    position: [-44.0, 0, 4.5],
  },
  {
    id: "bus-5",
    kind: "dropoff",
    title: "GSG ITERA",
    missionText: "Tujuan terakhir! Antar rombongan acara ke depan GSG ITERA!",
    position: [44.0, 0, 24.0],
  },
];

// ============================================================================
// 10 KUCING KAMPUS ITERA (CAT COLLECTOR — MODE FULL)
// ============================================================================

export interface CampusCatSpec {
  id: string;
  name: string;
  locationLabel: string;
  position: [number, number, number];
  rotY: number;
  bodyColor: string;
  accentColor: string;
  reactionText: string;
}

export const CAMPUS_CATS: CampusCatSpec[] = [
  {
    id: "cat-oyen-rk",
    name: "Oyen Kantin RK",
    locationLabel: "Kantin Rumah Kayu",
    position: [-23.8, 0, -16.2],
    rotY: 1.2,
    bodyColor: "#F97316",
    accentColor: "#FED7AA",
    reactionText: "Meong! Oyen Kantin RK senang banget dielus — siap minta gorengan!",
  },
  {
    id: "cat-mochi-gku2",
    name: "Mochi GKU 2",
    locationLabel: "Pelataran GKU 2",
    position: [1.4, 0, 8.2],
    rotY: 0.4,
    bodyColor: "#F8FAFC",
    accentColor: "#FDE68A",
    reactionText: "Mochi GKU 2 mendengkur halus di depan ruang kelas TPB!",
  },
  {
    id: "cat-bintang-oail",
    name: "Bintang OAIL",
    locationLabel: "Kaki Bukit Observatorium OAIL",
    position: [42.2, 0, 46.8],
    rotY: -0.7,
    bodyColor: "#1E293B",
    accentColor: "#F8FAFC",
    reactionText: "Meong! Bintang OAIL hobi ikut begadang mengamati planet.",
  },
  {
    id: "cat-toby-asrama",
    name: "Toby Asrama TB 1",
    locationLabel: "Asrama TB 1",
    position: [50.2, 0, -26.5],
    rotY: -1.4,
    bodyColor: "#94A3B8",
    accentColor: "#F1F5F9",
    reactionText: "Toby penjaga gerbang Asrama TB 1 melompat senang!",
  },
  {
    id: "cat-surya-plts",
    name: "Surya PLTS",
    locationLabel: "Tepi PLTS 1 MWp",
    position: [-39.6, 0, 13.5],
    rotY: -1.2,
    bodyColor: "#EAB308",
    accentColor: "#FEF08A",
    reactionText: "Surya suka berjemur hangat di sebelah panel surya PLTS!",
  },
  {
    id: "cat-rimba-kr",
    name: "Rimba Kebun Raya",
    locationLabel: "Kebun Raya ITERA",
    position: [-43.5, 0.05, 44.5],
    rotY: 0.7,
    bodyColor: "#78350F",
    accentColor: "#FDE68A",
    reactionText: "Meong! Rimba senang bermain di teduhnya pepohonan Kebun Raya.",
  },
  {
    id: "cat-ciko-gedunga",
    name: "Ciko Gedung A",
    locationLabel: "Depan Gedung A",
    position: [-0.2, 0, -42.0],
    rotY: 1.5,
    bodyColor: "#334155",
    accentColor: "#E2E8F0",
    reactionText: "Ciko si kucing sopan Gedung A (Rektorat) menyapamu balik!",
  },
  {
    id: "cat-nori-labtek2",
    name: "Nori Labtek 2",
    locationLabel: "Pelataran Labtek 2",
    position: [-50.2, 0, 24.0],
    rotY: 1.6,
    bodyColor: "#0F172A",
    accentColor: "#FFFFFF",
    reactionText: "Nori Tuxedo Labtek 2 ikut menyemangati praktikum hari ini!",
  },
  {
    id: "cat-kopi-embungc",
    name: "Kopi Embung C",
    locationLabel: "Tepi Embung C",
    position: [-14.0, 0, -1.0],
    rotY: 0.2,
    bodyColor: "#92400E",
    accentColor: "#FED7AA",
    reactionText: "Kopi suka duduk santai menikmati angin senja Embung C!",
  },
  {
    id: "cat-milo-gsg",
    name: "Milo GSG",
    locationLabel: "Depan GSG ITERA",
    position: [53.2, 0, 24.0],
    rotY: -1.5,
    bodyColor: "#D97706",
    accentColor: "#FFFFFF",
    reactionText: "Meong! Milo GSG siap menyambut calon wisudawan ITERA!",
  },
];

// ============================================================================
// 9 FITUR EKSKLUSIF MODE FULL (KOORDINAT BERSIH 0 OVERLAP JALAN & GEDUNG!)
// ============================================================================

/** 1. Panggung Konser Mini UKM di Pelataran Depan Barat GSG */
export const GSG_STAGE_POS: [number, number, number] = [53.5, 0, 14.5];

/** 2. Titik Pemberian Pakan Bebek & Ikan Koi di Tepian Embung C & Embung E */
export const EMBUNG_FEED_SPOTS: {
  id: "embung-c" | "embung-e";
  label: string;
  waterCenter: [number, number, number];
  triggerRadius: number;
}[] = [
  {
    id: "embung-c",
    label: "Embung C",
    waterCenter: [-19.5, 0, 3.0],
    triggerRadius: 10.5,
  },
  {
    id: "embung-e",
    label: "Embung E",
    waterCenter: [8.0, 0, 49.0],
    triggerRadius: 15.5,
  },
];

/** 3. Zona Uji Roket Air UKM (antara Embung E & Bukit OAIL) + 2 Turbin Angin PLTS */
export const WATER_ROCKET_POS: [number, number, number] = [33.0, 0, 45.0];
export const PLTS_TURBINES: [number, number, number][] = [
  [-36.5, 0, 9.5],
  [-26.5, 0, 22.8],
];

/** 4. Arena Latihan Panahan UKM (Mini-Game #8 — Mode Full) */
export const ARCHERY_ARENA = {
  standPos: [-23.5, 0, 39.5] as [number, number, number],
  cameraPos: [-23.5, 3.1, 35.8] as [number, number, number],
  cameraTarget: [-23.5, 2.2, 51.0] as [number, number, number],
  targetZ: 51.0,
} as const;

/** 5. Misi "Forest Campus" — 10 Petak Tanam Pohon Instan 3D */
export interface ForestPlantSpot {
  id: string;
  label: string;
  position: [number, number, number];
}

export const FOREST_PLANT_SPOTS: ForestPlantSpot[] = [
  { id: "tree-1", label: "Gerbang Kebun Raya", position: [-45.5, 0, 36.5] },
  { id: "tree-2", label: "Tepi Labirin Utara", position: [-36.5, 0, 48.0] },
  { id: "tree-3", label: "Sisi Barat Embung E", position: [-10.0, 0, 42.0] },
  { id: "tree-4", label: "Sisi Timur Embung E", position: [25.5, 0, 52.5] },
  { id: "tree-5", label: "Taman Selatan Gedung F", position: [-6.0, 0, 36.5] },
  { id: "tree-6", label: "Sabuk Hijau Embung A", position: [-20.0, 0, -37.0] },
  { id: "tree-7", label: "Taman Dekat Masjid BI", position: [-36.0, 0, -29.0] },
  { id: "tree-8", label: "Bukit Utara OAIL", position: [44.0, 0, 37.5] },
  { id: "tree-9", label: "Taman Timur Bundaran", position: [28.0, 0, -24.5] },
  { id: "tree-10", label: "Hutan Selatan Kebun Raya", position: [-51.5, 0, 48.0] },
];

/** 6. Papan Mading / Pohon Harapan 3D Live (Tersambung Pesan Supabase) */
export const WISHING_BOARD_POS: [number, number, number] = [15.5, 0, -21.0];

/** 7. Science Park ITERA (Miniatur Tata Surya Mengorbit & Pendulum Newton) */
export const SCIENCE_PARK_POS: [number, number, number] = [-18.5, 0, 17.5];

/** 8. Jembatan Kayu Lengkung & Air Mancur Menari di Embung E */
export const EMBUNG_E_BRIDGE = {
  centerX: 8.0,
  centerZ: 49.0,
  halfWidth: 1.75,
  halfLength: 7.4,
  peakHeight: 1.45,
} as const;

export const EMBUNG_E_FOUNTAINS: [number, number, number][] = [
  [0.5, 0.15, 49.0],
  [15.5, 0.15, 49.0],
];

/**
 * Hitung ketinggian permukaan tanah/jembatan pada koordinat (x, z)
 * agar avatar bisa berjalan naik-turun mulus menyeberangi Jembatan Embung E!
 */
export function getEmbungEBridgeHeight(x: number, z: number): number {
  const dx = Math.abs(x - EMBUNG_E_BRIDGE.centerX);
  const dz = Math.abs(z - EMBUNG_E_BRIDGE.centerZ);
  if (dx <= EMBUNG_E_BRIDGE.halfWidth && dz <= EMBUNG_E_BRIDGE.halfLength) {
    const t = dz / EMBUNG_E_BRIDGE.halfLength; // 0 di tengah -> 1 di ujung
    return Math.max(0, EMBUNG_E_BRIDGE.peakHeight * (1 - t * t));
  }
  return 0;
}

/**
 * 12 Titik Kursi & Bangku Taman Interaktif (Khusus Mode Full):
 * Avatar bisa duduk santai & melihat pemandangan 360° di seluruh bangku taman & halte bus.
 */
export interface CampusSeatSpec {
  id: string;
  label: string;
  kind: "bench" | "halte";
  /** Posisi dasar bangku di dunia (untuk render bangku taman) */
  position: [number, number, number];
  /** Posisi tepat dudukan avatar saat duduk */
  seatPos: [number, number, number];
  /** Arah hadap avatar saat duduk (radian Y) */
  rotY: number;
  /** Titik aman saat avatar berdiri kembali */
  standPos: [number, number, number];
}

export const PARK_BENCH_SEATS: CampusSeatSpec[] = [
  {
    id: "bench-boulevard-barat",
    label: "Bangku Boulevard Barat",
    kind: "bench",
    position: [1.7, 0, -21.0],
    seatPos: [1.74, 0.42, -21.0],
    rotY: Math.PI / 2,
    standPos: [2.55, 0, -21.0],
  },
  {
    id: "bench-boulevard-timur",
    label: "Bangku Boulevard Timur",
    kind: "bench",
    position: [10.4, 0, -18.0],
    seatPos: [10.36, 0.42, -18.0],
    rotY: -Math.PI / 2,
    standPos: [9.55, 0, -18.0],
  },
  {
    id: "bench-embung-c",
    label: "Bangku Tepi Embung C",
    kind: "bench",
    position: [-13.2, 0, 3.0],
    seatPos: [-13.24, 0.42, 3.0],
    rotY: -Math.PI / 2,
    standPos: [-12.35, 0, 3.0],
  },
  {
    id: "bench-embung-e",
    label: "Bangku Tepi Embung E",
    kind: "bench",
    position: [12.6, 0, 41.2],
    seatPos: [12.6, 0.42, 41.24],
    rotY: 0,
    standPos: [12.6, 0, 42.15],
  },
  {
    id: "bench-kebun-raya",
    label: "Bangku Gazebo Kebun Raya",
    kind: "bench",
    position: [-40.5, 0, 49.0],
    seatPos: [-40.54, 0.42, 49.04],
    rotY: -0.7,
    standPos: [-41.3, 0, 49.75],
  },
  {
    id: "bench-kebun-raya-utara",
    label: "Bangku Taman Kebun Raya",
    kind: "bench",
    position: [-53.2, 0, 45.6],
    seatPos: [-53.17, 0.42, 45.64],
    rotY: 0.55,
    standPos: [-52.55, 0, 46.5],
  },
  {
    id: "bench-taman-selatan",
    label: "Bangku Taman Selatan",
    kind: "bench",
    position: [36.0, 0, 26.2],
    seatPos: [36.0, 0.42, 26.24],
    rotY: 0,
    standPos: [36.0, 0, 27.1],
  },
  {
    id: "bench-asrama-taman",
    label: "Bangku Taman Asrama TB",
    kind: "bench",
    position: [61.5, 0, -20.0],
    seatPos: [61.54, 0.42, -20.0],
    rotY: Math.PI / 2,
    standPos: [62.4, 0, -20.0],
  },
];

export const CAMPUS_SEATS: CampusSeatSpec[] = [
  ...PARK_BENCH_SEATS,
  ...BUS_STOPS.map((stop) => {
    const sinR = Math.sin(stop.rotY);
    const cosR = Math.cos(stop.rotY);
    return {
      id: `seat-${stop.id}`,
      label: `Kursi ${stop.label}`,
      kind: "halte" as const,
      position: stop.position,
      seatPos: [
        stop.position[0] - sinR * 0.32,
        0.46,
        stop.position[2] - cosR * 0.32,
      ] as [number, number, number],
      rotY: stop.rotY,
      standPos: [
        stop.position[0] + sinR * 1.15,
        0,
        stop.position[2] + cosR * 1.15,
      ] as [number, number, number],
    };
  }),
];
