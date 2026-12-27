/**
 * KATALOG RESMI UKM & LEMBAGA KM ITERA (BERLOGO LOKAL WEBP)
 * Referensi resmi: Direktori Organisasi Mahasiswa KM ITERA (km-itera.com)
 * Semua logo telah diunduh & dikompres lokal (128x128 WebP) di public/images/ormawa/
 */

export type OrmawaCategory =
  | "kelembagaan"
  | "teknologi-media"
  | "olahraga"
  | "seni-budaya"
  | "sosial-alam"
  | "kerohanian"
  | "paguyuban";

export interface OrmawaCategoryMeta {
  id: OrmawaCategory;
  label: string;
  badgeColor: string;
}

export interface OrmawaItem {
  id: string;
  name: string;
  shortName?: string;
  category: OrmawaCategory;
  focus: string;
  description: string;
  logoSrc: string;
}

export const ORMAWA_OFFICIAL_URL =
  "https://www.km-itera.com/ormawa/search-all?search=&category=ukm";

export const ORMAWA_CATEGORIES: OrmawaCategoryMeta[] = [
  {
    id: "kelembagaan",
    label: "Lembaga KM",
    badgeColor:
      "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/50 dark:text-amber-300",
  },
  {
    id: "teknologi-media",
    label: "Teknologi, Bahasa & Media",
    badgeColor:
      "border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-500/40 dark:bg-sky-950/50 dark:text-sky-300",
  },
  {
    id: "olahraga",
    label: "Olahraga & Bela Diri",
    badgeColor:
      "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-950/50 dark:text-emerald-300",
  },
  {
    id: "seni-budaya",
    label: "Seni & Sastra",
    badgeColor:
      "border-fuchsia-300 bg-fuchsia-50 text-fuchsia-900 dark:border-fuchsia-500/40 dark:bg-fuchsia-950/50 dark:text-fuchsia-300",
  },
  {
    id: "sosial-alam",
    label: "Alam, Sosial & Bela Negara",
    badgeColor:
      "border-teal-300 bg-teal-50 text-teal-900 dark:border-teal-500/40 dark:bg-teal-950/50 dark:text-teal-300",
  },
  {
    id: "kerohanian",
    label: "Kerohanian",
    badgeColor:
      "border-indigo-300 bg-indigo-50 text-indigo-900 dark:border-indigo-500/40 dark:bg-indigo-950/50 dark:text-indigo-300",
  },
  {
    id: "paguyuban",
    label: "Paguyuban Daerah",
    badgeColor:
      "border-orange-300 bg-orange-50 text-orange-900 dark:border-orange-500/40 dark:bg-orange-950/50 dark:text-orange-300",
  },
];

export const ORMAWA_LIST: OrmawaItem[] = [
  // 1. Lembaga KM ITERA (Memakai Logo Resmi KM ITERA)
  {
    id: "kabinet-km-itera",
    name: "Kabinet Keluarga Mahasiswa ITERA",
    shortName: "Kabinet KM ITERA",
    category: "kelembagaan",
    focus: "Eksekutif Mahasiswa",
    description:
      "Lembaga eksekutif tertinggi mahasiswa ITERA yang menggerakkan program kaderisasi, advokasi kampus, pengabdian masyarakat, dan kolaborasi nasional.",
    logoSrc: "/images/ormawa/km-itera.webp",
  },
  {
    id: "senat-km-itera",
    name: "Senat Mahasiswa KM ITERA",
    shortName: "Senat KM",
    category: "kelembagaan",
    focus: "Legislatif & Pengawasan",
    description:
      "Badan legislatif mahasiswa yang menampung aspirasi, menyusun aturan organisasi kemahasiswaan, serta mengawasi jalannya program KM ITERA.",
    logoSrc: "/images/ormawa/km-itera.webp",
  },

  // 2. Teknologi, Bahasa & Media
  {
    id: "unit-robotika-itera",
    name: "Unit Robotika ITERA",
    shortName: "UROTERA",
    category: "teknologi-media",
    focus: "Robotika & Riset",
    description:
      "Wadah pengembangan robot otonom, drone, dan sistem kendali yang aktif mewakili ITERA di Kontes Robot Indonesia (KRI) dan kompetisi teknologi nasional.",
    logoSrc: "/images/ormawa/unit-robotika-itera.webp",
  },
  {
    id: "lembaga-pers-itera",
    name: "Lembaga Pers ITERA",
    shortName: "LPI",
    category: "teknologi-media",
    focus: "Jurnalistik & Fotografi",
    description:
      "UKM pers mahasiswa yang mengelola liputan berita kampus, penulisan kreatif, majalah, fotografi jurnalistik, hingga pameran karya visual.",
    logoSrc: "/images/ormawa/lembaga-pers-itera.webp",
  },
  {
    id: "tera-e-sports",
    name: "Tera E-Sports ITERA",
    shortName: "Tera E-Sports",
    category: "teknologi-media",
    focus: "Kompetisi E-Sports",
    description:
      "UKM resmi olahraga elektronik mahasiswa ITERA yang membina tim kompetitif, menyelenggarakan turnamen kampus, serta manajemen event gaming.",
    logoSrc: "/images/ormawa/tera-e-sports.webp",
  },
  {
    id: "english-unit-for-itera",
    name: "English Unit for ITERA",
    shortName: "EU ITERA",
    category: "teknologi-media",
    focus: "Bahasa Inggris & NUDC",
    description:
      "Komunitas pengembangan kemampuan bahasa Inggris melalui debat parlemen (NUDC), speech, storytelling, serta persiapan beasiswa luar negeri.",
    logoSrc: "/images/ormawa/english-unit-for-itera.webp",
  },
  {
    id: "debat-itera",
    name: "Debat ITERA",
    shortName: "UKM Debat",
    category: "teknologi-media",
    focus: "Debat Ilmiah & KDMI",
    description:
      "Unit kegiatan yang melatih berpikir kritis, penyusunan argumen terstruktur, dan pengiriman delegasi ke Kompetisi Debat Mahasiswa Indonesia (KDMI).",
    logoSrc: "/images/ormawa/debat-itera.webp",
  },
  {
    id: "the-speak-up-society-itera",
    name: "The Speak-up Society ITERA",
    shortName: "Speak-up Society",
    category: "teknologi-media",
    focus: "Public Speaking",
    description:
      "Komunitas pengembangan kemampuan komunikasi, MC, moderator, presentasi profesional, dan kepercayaan diri berbicara di depan publik.",
    logoSrc: "/images/ormawa/the-speak-up-society-itera.webp",
  },

  // 3. Olahraga & Bela Diri
  {
    id: "persatuan-sepakbola-itera",
    name: "Persatuan Sepakbola ITERA",
    shortName: "PERSITERA",
    category: "olahraga",
    focus: "Sepak Bola & Futsal",
    description:
      "Mewadahi latihan rutin, sparing, liga internal, serta kompetisi antarkampus untuk cabang olahraga sepak bola dan futsal.",
    logoSrc: "/images/ormawa/persatuan-sepakbola-itera.webp",
  },
  {
    id: "itera-basketball-team",
    name: "ITERA Basketball Team",
    shortName: "Basket ITERA",
    category: "olahraga",
    focus: "Bola Basket",
    description:
      "Unit kegiatan bola basket putra dan putri dengan agenda latihan rutin serta keikutsertaan di kejuaraan mahasiswa tingkat provinsi hingga nasional.",
    logoSrc: "/images/ormawa/itera-basketball-team.webp",
  },
  {
    id: "itera-badminton-club",
    name: "ITERA Badminton Club",
    shortName: "IBC",
    category: "olahraga",
    focus: "Bulu Tangkis",
    description:
      "Komunitas olahraga bulu tangkis yang aktif menggelar latihan bersama, turnamen terbuka, dan pembinaan atlet mahasiswa ITERA.",
    logoSrc: "/images/ormawa/itera-badminton-club.webp",
  },
  {
    id: "kraken-softball-itera",
    name: "KRAKEN Softball ITERA",
    shortName: "KRAKEN",
    category: "olahraga",
    focus: "Softball & Baseball",
    description:
      "UKM softball dan baseball khas kampus ITERA yang terbuka bagi pemula maupun atlet untuk berlatih kerja sama tim dan bertanding.",
    logoSrc: "/images/ormawa/kraken-softball-itera.webp",
  },
  {
    id: "itera-archery",
    name: "ITERA Archery",
    shortName: "Panahan ITERA",
    category: "olahraga",
    focus: "Panahan",
    description:
      "Melatih konsentrasi, postur, dan akurasi panahan di area lapangan kampus sekaligus aktif berlaga di kejuaraan panahan mahasiswa.",
    logoSrc: "/images/ormawa/itera-archery.webp",
  },
  {
    id: "itera-chess-club",
    name: "ITERA Chess Club",
    shortName: "Catur ITERA",
    category: "olahraga",
    focus: "Catur",
    description:
      "Ruang latih tanding strategi catur rutin, turnamen cepat maupun klasik, serta pengiriman delegasi catur mahasiswa ITERA.",
    logoSrc: "/images/ormawa/itera-chess-club.webp",
  },
  {
    id: "petanque-itera",
    name: "Petanque ITERA",
    shortName: "Petanque",
    category: "olahraga",
    focus: "Olahraga Petanque",
    description:
      "UKM olahraga ketepatan lempar bola besi (petanque) yang melatih fokus, strategi tim, dan prestasi di kejuaraan olahraga mahasiswa.",
    logoSrc: "/images/ormawa/petanque-itera.webp",
  },
  {
    id: "unit-selam-itera",
    name: "Unit Selam ITERA",
    shortName: "Selam ITERA",
    category: "olahraga",
    focus: "Selam & Bahari",
    description:
      "Wadah pelatihan renang selam, pengenalan ekosistem bawah laut perairan Lampung, keselamatan air, serta sertifikasi penyelam mahasiswa.",
    logoSrc: "/images/ormawa/unit-selam-itera.webp",
  },
  {
    id: "unit-renang-itera",
    name: "Unit Renang ITERA",
    shortName: "Renang ITERA",
    category: "olahraga",
    focus: "Renang",
    description:
      "Komunitas pembinaan teknik dan kebugaran olahraga renang mahasiswa untuk latihan rutin maupun perlombaan renang antarkampus.",
    logoSrc: "/images/ormawa/unit-renang-itera.webp",
  },
  {
    id: "karate-itera",
    name: "Karate ITERA",
    shortName: "Karate",
    category: "olahraga",
    focus: "Bela Diri Karate",
    description:
      "Pembinaan bela diri karate kategori kata dan kumite untuk kebugaran, kedisiplinan, serta prestasi kejuaraan daerah dan nasional.",
    logoSrc: "/images/ormawa/karate-itera.webp",
  },
  {
    id: "ikatan-taekwondo-mahasiswa-itera",
    name: "Ikatan Taekwondo Mahasiswa ITERA",
    shortName: "Taekwondo ITERA",
    category: "olahraga",
    focus: "Bela Diri Taekwondo",
    description:
      "UKM seni bela diri Taekwondo yang membina kategori kyorugi dan poomsae serta rutin meraih medali di kejuaraan mahasiswa.",
    logoSrc: "/images/ormawa/ikatan-taekwondo-mahasiswa-itera.webp",
  },
  {
    id: "ikatan-pencak-silat-itera",
    name: "Ikatan Pencak Silat ITERA",
    shortName: "IPSI ITERA",
    category: "olahraga",
    focus: "Bela Diri Pencak Silat",
    description:
      "Wadah pelestarian dan pembinaan prestasi seni bela diri Pencak Silat bagi mahasiswa ITERA dari berbagai perguruan.",
    logoSrc: "/images/ormawa/ikatan-pencak-silat-itera.webp",
  },
  {
    id: "ikatan-hapkido-itera",
    name: "Ikatan Hapkido ITERA",
    shortName: "Hapkido ITERA",
    category: "olahraga",
    focus: "Bela Diri Hapkido",
    description:
      "UKM bela diri Hapkido yang melatih teknik kuncian, bantingan, pertahanan diri, dan persiapan atlet menuju kejuaraan nasional.",
    logoSrc: "/images/ormawa/ikatan-hapkido-itera.webp",
  },
  {
    id: "punchline-boxing-club-itera",
    name: "Punchline Boxing Club ITERA",
    shortName: "Boxing ITERA",
    category: "olahraga",
    focus: "Tinju & Kebugaran",
    description:
      "Komunitas olahraga tinju amatir dan kebugaran kardio yang melatih teknik dasar pukulan, footwork, stamina, dan sportivitas.",
    logoSrc: "/images/ormawa/punchline-boxing-club-itera.webp",
  },

  // 4. Seni & Sastra
  {
    id: "unit-kegiatan-mahasiswa-bidang-seni-musik-itera",
    name: "UKM Bidang Seni Musik ITERA",
    shortName: "BSM ITERA",
    category: "seni-budaya",
    focus: "Band & Musik",
    description:
      "Tempat berkumpulnya musisi kampus untuk bermusik, manggung di festival ITERA, menggarap aransemen, hingga produksi karya audio.",
    logoSrc: "/images/ormawa/unit-kegiatan-mahasiswa-bidang-seni-musik-itera.webp",
  },
  {
    id: "paduan-suara-mahasiswa-lipphu-ghesa-itera",
    name: "Paduan Suara Mahasiswa Lipphu Ghesa",
    shortName: "PSM ITERA",
    category: "seni-budaya",
    focus: "Vokal & Paduan Suara",
    description:
      "Paduan suara resmi ITERA yang rutin tampil pada upacara wisuda, dies natalis, konser tahunan, serta kompetisi paduan suara tingkat nasional.",
    logoSrc: "/images/ormawa/paduan-suara-mahasiswa-lipphu-ghesa-itera.webp",
  },
  {
    id: "atarashii-sekai-itera",
    name: "Atarashii Sekai ITERA",
    shortName: "Budaya Jepang",
    category: "seni-budaya",
    focus: "Jepang & Pop Culture",
    description:
      "UKM pecinta bahasa, budaya tradisional, musik, ilustrasi, dan pop culture Jepang yang rutin mengadakan kelas bahasa serta festival jejepangan.",
    logoSrc: "/images/ormawa/atarashii-sekai-itera.webp",
  },
  {
    id: "aspirasi-kepeminatan-sastra-itera",
    name: "Aspirasi Kepeminatan Sastra ITERA",
    shortName: "Sastra ITERA",
    category: "seni-budaya",
    focus: "Sastra & Literasi",
    description:
      "Ruang kreatif bagi mahasiswa yang gemar menulis puisi, cerpen, esai sastra, teater kata, dan diskusi literasi di lingkungan kampus teknik.",
    logoSrc: "/images/ormawa/aspirasi-kepeminatan-sastra-itera.webp",
  },
  {
    id: "seni-religi-itera",
    name: "Seni Religi ITERA",
    shortName: "Seni Religi",
    category: "seni-budaya",
    focus: "Musik & Seni Islami",
    description:
      "UKM pengembangan bakat seni bernuansa Islami seperti tilawah, nasyid, hadroh, kaligrafi, dan penampilan seni pada agenda kampus.",
    logoSrc: "/images/ormawa/seni-religi-itera.webp",
  },

  // 5. Alam, Sosial & Bela Negara
  {
    id: "keluarga-mahasiswa-pecinta-alam-itera",
    name: "Keluarga Mahasiswa Pecinta Alam ITERA",
    shortName: "KMPA ITERA",
    category: "sosial-alam",
    focus: "Alam & Konservasi",
    description:
      "UKM pecinta alam yang aktif di bidang gunung hutan, panjat tebing, penelusuran gua (caving), konservasi lingkungan, dan tanggap bencana.",
    logoSrc: "/images/ormawa/keluarga-mahasiswa-pecinta-alam-itera.webp",
  },
  {
    id: "korps-sukarela-palang-merah-indonesia-unit-itera",
    name: "KSR PMI Unit ITERA",
    shortName: "KSR PMI",
    category: "sosial-alam",
    focus: "Kemanusiaan & Medis",
    description:
      "Relawan kepalangmerahan yang siaga pertolongan pertama di event kampus, donor darah rutin, serta aksi kemanusiaan di Lampung.",
    logoSrc: "/images/ormawa/korps-sukarela-palang-merah-indonesia-unit-itera.webp",
  },
  {
    id: "pramuka-itera",
    name: "Pramuka ITERA",
    shortName: "Racana ITERA",
    category: "sosial-alam",
    focus: "Kepramukaan",
    description:
      "Unit kepanduan perguruan tinggi yang melatih kepemimpinan, keterampilan lapangan, pengabdian desa, dan kegiatan perkemahan nasional.",
    logoSrc: "/images/ormawa/pramuka-itera.webp",
  },
  {
    id: "resimen-mahasiswa-itera",
    name: "Resimen Mahasiswa ITERA",
    shortName: "Menwa",
    category: "sosial-alam",
    focus: "Bela Negara",
    description:
      "Wadah pembinaan kedisiplinan, wawasan kebangsaan, ketangguhan fisik, serta dukungan pengamanan protokoler kegiatan besar kampus.",
    logoSrc: "/images/ormawa/resimen-mahasiswa-itera.webp",
  },
  {
    id: "pusat-informasi-dan-konseling-remaja-sejahtera-itera",
    name: "PIK-R Sejahtera ITERA",
    shortName: "PIK-R Sejahtera",
    category: "sosial-alam",
    focus: "Konseling & Edukasi",
    description:
      "Pusat Informasi dan Konseling Remaja yang menjadi ruang edukasi kesehatan mental, konseling sebaya, dan pengembangan karakter mahasiswa.",
    logoSrc: "/images/ormawa/pusat-informasi-dan-konseling-remaja-sejahtera-itera.webp",
  },

  // 6. Kerohanian
  {
    id: "mahasiswa-peradaban-islam-itera",
    name: "Mahasiswa Peradaban Islam ITERA",
    shortName: "MPI / Madani",
    category: "kerohanian",
    focus: "Kerohanian Islam",
    description:
      "Lembaga dakwah kampus yang aktif mengadakan kajian keislaman, mentoring mahasiswa baru, serta syiar sosial di Masjid kampus ITERA.",
    logoSrc: "/images/ormawa/mahasiswa-peradaban-islam-itera.webp",
  },
  {
    id: "persekutuan-mahasiswa-kristen-itera",
    name: "Persekutuan Mahasiswa Kristen ITERA",
    shortName: "PMK ITERA",
    category: "kerohanian",
    focus: "Kerohanian Kristen",
    description:
      "Wadah persekutuan doa, pembinaan iman, pelayanan sosial, serta kebersamaan mahasiswa Kristen lintas fakultas di ITERA.",
    logoSrc: "/images/ormawa/persekutuan-mahasiswa-kristen-itera.webp",
  },
  {
    id: "keluarga-mahasiswa-katolik-st-thomas-aquinas-itera",
    name: "Keluarga Mahasiswa Katolik St. Thomas Aquinas",
    shortName: "KMK ITERA",
    category: "kerohanian",
    focus: "Kerohanian Katolik",
    description:
      "Komunitas mahasiswa Katolik yang aktif mengadakan misa kampus, pendalaman iman, bakti sosial, dan penyambutan maba.",
    logoSrc: "/images/ormawa/keluarga-mahasiswa-katolik-st-thomas-aquinas-itera.webp",
  },
  {
    id: "keluarga-mahasiswa-hindu-itera",
    name: "Keluarga Mahasiswa Hindu ITERA",
    shortName: "GAMAHIRA / KMH",
    category: "kerohanian",
    focus: "Kerohanian Hindu",
    description:
      "Ruang kebersamaan, diskusi dharma, perayaan hari besar keagamaan, dan pelestarian nilai budaya bagi mahasiswa Hindu ITERA.",
    logoSrc: "/images/ormawa/keluarga-mahasiswa-hindu-itera.webp",
  },

  // 7. Paguyuban & Kebudayaan Daerah
  {
    id: "perhimpunan-mahasiswa-lampung-raya",
    name: "Perhimpunan Mahasiswa Lampung Raya",
    shortName: "Lampung Raya",
    category: "paguyuban",
    focus: "Budaya Lampung",
    description:
      "Paguyuban mahasiswa asal Lampung yang melestarikan seni dan budaya Sai Bumi Ruwa Jurai sekaligus mempererat jejaring lintas daerah.",
    logoSrc: "/images/ormawa/perhimpunan-mahasiswa-lampung-raya.webp",
  },
  {
    id: "ikatan-keluarga-minangkabau-itera",
    name: "Ikatan Keluarga Minangkabau ITERA",
    shortName: "IKM ITERA",
    category: "paguyuban",
    focus: "Budaya Minangkabau",
    description:
      "Keluarga mahasiswa perantau Sumatera Barat dan pecinta seni budaya Minangkabau dengan kegiatan tari tradisi, kuliner, serta silaturahmi.",
    logoSrc: "/images/ormawa/ikatan-keluarga-minangkabau-itera.webp",
  },
  {
    id: "sriwijaya-itera",
    name: "Sriwijaya ITERA",
    shortName: "Sriwijaya",
    category: "paguyuban",
    focus: "Budaya Sumatera Selatan",
    description:
      "Wadah kekeluargaan mahasiswa Sumatera Selatan di ITERA yang aktif menggelar kegiatan sosial, promosi kampus ke daerah, dan seni budaya.",
    logoSrc: "/images/ormawa/sriwijaya-itera.webp",
  },
  {
    id: "unit-mahasiswa-pencinta-budaya-sumatera-utara",
    name: "Unit Mahasiswa Pencinta Budaya Sumatera Utara",
    shortName: "UMPBSU ITERA",
    category: "paguyuban",
    focus: "Budaya Sumatera Utara",
    description:
      "Unit kebudayaan yang memperkenalkan kekayaan tradisi, musik, dan tarian Sumatera Utara sekaligus rumah kebersamaan mahasiswa perantau.",
    logoSrc: "/images/ormawa/unit-mahasiswa-pencinta-budaya-sumatera-utara.webp",
  },
  {
    id: "lancang-kuning-itera",
    name: "Lancang Kuning ITERA",
    shortName: "Lancang Kuning",
    category: "paguyuban",
    focus: "Budaya Melayu Riau",
    description:
      "Paguyuban mahasiswa Riau yang melestarikan budaya Melayu Lancang Kuning serta saling mendukung adaptasi mahasiswa baru dari Riau.",
    logoSrc: "/images/ormawa/lancang-kuning-itera.webp",
  },
  {
    id: "angso-duo-itera",
    name: "Angso Duo ITERA",
    shortName: "Angso Duo",
    category: "paguyuban",
    focus: "Budaya Jambi",
    description:
      "Ikatan kekeluargaan mahasiswa asal Jambi di ITERA untuk melestarikan budaya daerah, kegiatan sosial, dan jejaring antarangkatan.",
    logoSrc: "/images/ormawa/angso-duo-itera.webp",
  },
  {
    id: "batavia-itera",
    name: "Batavia ITERA",
    shortName: "Batavia",
    category: "paguyuban",
    focus: "Jabodetabek & Betawi",
    description:
      "Komunitas mahasiswa asal Jabodetabek dan pecinta budaya Betawi yang aktif berkegiatan seni, kebersamaan rantau, serta sosialisasi ITERA.",
    logoSrc: "/images/ormawa/batavia-itera.webp",
  },
  {
    id: "panorama-dwimarta",
    name: "Panorama Dwimarta ITERA",
    shortName: "Panorama Dwimarta",
    category: "paguyuban",
    focus: "Budaya Jawa",
    description:
      "Unit kebudayaan mahasiswa yang mewadahi pelestarian seni tradisi dan kebersamaan keluarga perantau dari Pulau Jawa di ITERA.",
    logoSrc: "/images/ormawa/panorama-dwimarta.webp",
  },
];
