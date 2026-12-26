import { PRODI_LIST, type ProdiItem } from "./prodi";

/**
 * DATA KUIS INTERAKTIF: "COCOK MASUK PRODI ITERA MANA?"
 * ----------------------------------------------------------------------
 * Berisi 6 pertanyaan santai yang memetakan minat, mapel favorit,
 * gaya belajar, dan preferensi karier ke 15 prodi lintas FTI, FTIK, dan FS.
 */

export interface QuizOption {
  id: string;
  label: string;
  sublabel: string;
  emoji: string;
  /** Bobot skor ke ID prodi yang ada di src/data/prodi.ts */
  scores: Record<string, number>;
  /** Tag sifat untuk menyusun kalimat alasan personal di halaman hasil */
  trait: string;
}

export interface QuizQuestion {
  id: string;
  stepLabel: string;
  question: string;
  helperText: string;
  options: QuizOption[];
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1-mapel",
    stepLabel: "Mapel & Topik Favorit",
    question: "Pas lagi di kelas, bahasan apa yang paling bikin kamu melek & semangat?",
    helperText: "Pilih yang paling mendekati minatmu — nggak harus nilai tertinggi kok!",
    options: [
      {
        id: "q1-a",
        label: "Matematika, logika, & pola angka",
        sublabel: "Suka mikir sistematis, hitung peluang, atau pecahin teka-teki logika",
        emoji: "🧮",
        trait: "punya logika analitis yang tajam",
        scores: {
          "teknik-informatika": 3,
          "sains-data": 3,
          "sains-aktuaria": 3,
          "teknik-industri": 2,
        },
      },
      {
        id: "q1-b",
        label: "Fisika, mesin, listrik, & cara kerja bangunan",
        sublabel: "Kepo gimana jembatan kokoh, robot jalan, atau mesin bertenaga",
        emoji: "⚡",
        trait: "tertarik pada fisika terapan dan rekayasa teknis",
        scores: {
          "teknik-elektro": 3,
          "teknik-mesin": 3,
          "teknik-sipil": 3,
          "teknik-pertambangan": 2,
        },
      },
      {
        id: "q1-c",
        label: "Biologi, Kimia, kesehatan, & ekosistem alam",
        sublabel: "Seru banget bahas tubuh manusia, obat, reaksi kimia, atau lingkungan",
        emoji: "🧪",
        trait: "suka sains hayati, kimia, dan isu kesehatan/alam",
        scores: {
          farmasi: 3,
          biologi: 3,
          "teknik-lingkungan": 3,
        },
      },
      {
        id: "q1-d",
        label: "Seni, desain visual, sketsa, & estetika ruang",
        sublabel: "Suka bikin tampilan keren, gambar, editing, atau ngerancang ruang",
        emoji: "🎨",
        trait: "punya kepekaan visual dan kreativitas tinggi",
        scores: {
          dkv: 3,
          arsitektur: 3,
          pwk: 1,
        },
      },
      {
        id: "q1-e",
        label: "Geografi, bumi, cuaca, antariksa, & tata kota",
        sublabel: "Kagum sama langit/bintang, peta wilayah, hingga dinamika kota",
        emoji: "🌍",
        trait: "kepo sama fenomena bumi, langit, dan tata wilayah",
        scores: {
          sap: 3,
          pwk: 3,
          "teknik-pertambangan": 2,
          "teknik-lingkungan": 1,
        },
      },
    ],
  },
  {
    id: "q2-hobi",
    stepLabel: "Aktivitas di Waktu Luang",
    question: "Kalau lagi gabut di akhir pekan, kegiatan mana yang paling bikin kamu betah berjam-jam?",
    helperText: "Bayangin aktivitas yang kamu lakuin karena emang enjoy.",
    options: [
      {
        id: "q2-a",
        label: "Ngulik gadget, bikin web/game, atau mainin AI & data",
        sublabel: "Betah di depan layar buat eksplor teknologi terbaru",
        emoji: "💻",
        trait: "akrab dengan dunia digital dan teknologi",
        scores: {
          "teknik-informatika": 3,
          "sains-data": 3,
          "teknik-elektro": 2,
        },
      },
      {
        id: "q2-b",
        label: "Bikin desain poster, video, foto, atau lihat inspirasi rumah estetik",
        sublabel: "Feed Instagram/Pinterest penuh referensi visual & arsitektur",
        emoji: "✨",
        trait: "hobi berkarya secara visual dan estetik",
        scores: {
          dkv: 3,
          arsitektur: 3,
          pwk: 1,
        },
      },
      {
        id: "q2-c",
        label: "Bongkar pasang alat, otomotif, atau eksplor aktivitas outdoor",
        sublabel: "Lebih seru praktik langsung daripada duduk diam terus",
        emoji: "🔧",
        trait: "suka praktik langsung dan tantangan lapangan",
        scores: {
          "teknik-mesin": 3,
          "teknik-pertambangan": 3,
          "teknik-sipil": 2,
          "teknik-elektro": 2,
        },
      },
      {
        id: "q2-d",
        label: "Kepo kandungan skincare/obat, nonton dokumenter alam atau luar angkasa",
        sublabel: "Suka cari tahu fakta ilmiah di balik hal sehari-hari",
        emoji: "🔭",
        trait: "punya rasa ingin tahu ilmiah yang tinggi",
        scores: {
          farmasi: 3,
          biologi: 3,
          sap: 3,
          "teknik-lingkungan": 2,
        },
      },
      {
        id: "q2-e",
        label: "Nge-handle kepanitiaan, hitung budget, & mikirin ide bisnis",
        sublabel: "Suka ngatur sistem biar rapi, untung, dan jalan mulus",
        emoji: "📈",
        trait: "jago mengelola strategi, rencana, dan hitungan bisnis",
        scores: {
          "teknik-industri": 3,
          "sains-aktuaria": 3,
          pwk: 2,
          "sains-data": 1,
        },
      },
    ],
  },
  {
    id: "q3-gaya-belajar",
    stepLabel: "Peran di Tugas Kelompok",
    question: "Pas dapat proyek kelompok gede di sekolah, kamu biasanya otomatis ambil peran apa?",
    helperText: "Peran alami kamu biasanya cerminan kekuatan terbaikmu!",
    options: [
      {
        id: "q3-a",
        label: "Si Analis & Problem Solver",
        sublabel: "Ngerjain bagian logika, olah data, atau ngitung biar akurat",
        emoji: "🧠",
        trait: "kuat di analisis data dan pemecahan masalah",
        scores: {
          "sains-data": 3,
          "sains-aktuaria": 3,
          "teknik-informatika": 3,
        },
      },
      {
        id: "q3-b",
        label: "Si Kreator Visual & Konsep",
        sublabel: "Bikin slide kece, desain poster, video, atau maket yang standout",
        emoji: "🖌️",
        trait: "unggul menerjemahkan ide jadi karya visual",
        scores: {
          dkv: 3,
          arsitektur: 3,
        },
      },
      {
        id: "q3-c",
        label: "Si Koordinator & Ahli Strategi",
        sublabel: "Bagi tugas, atur timeline, dan pastiin semua bagian nyambung",
        emoji: "🧭",
        trait: "cocok mengatur sistem dan perencanaan strategis",
        scores: {
          "teknik-industri": 3,
          pwk: 3,
          "teknik-sipil": 2,
        },
      },
      {
        id: "q3-d",
        label: "Si Peneliti Teliti & Anak Lab",
        sublabel: "Cek literatur, uji sampel, dan mastiin semua sesuai fakta sains",
        emoji: "🔬",
        trait: "teliti dalam riset dan eksperimen ilmiah",
        scores: {
          farmasi: 3,
          biologi: 3,
          sap: 2,
          "teknik-lingkungan": 2,
        },
      },
      {
        id: "q3-e",
        label: "Si Eksekutor Teknis di Lapangan",
        sublabel: "Langsung rakit alat, ukur lokasi, dan bikin proyeknya beneran jadi",
        emoji: "🏗️",
        trait: "tangguh mengeksekusi proyek teknis di dunia nyata",
        scores: {
          "teknik-sipil": 3,
          "teknik-mesin": 3,
          "teknik-elektro": 3,
          "teknik-pertambangan": 3,
        },
      },
    ],
  },
  {
    id: "q4-lingkungan-kerja",
    stepLabel: "Suasana Kerja Impian",
    question: "Coba bayangin 5 tahun lagi udah lulus kuliah — vibe kerja mana yang paling kamu idamkan?",
    helperText: "Boleh pilih yang paling bikin kamu semangat berangkat kerja!",
    options: [
      {
        id: "q4-a",
        label: "Startup tech, fintech, atau kerja remote fleksibel depan laptop",
        sublabel: "Dinamis, serba digital, dekat sama inovasi teknologi & keuangan",
        emoji: "🚀",
        trait: "mengincar karier fleksibel di industri tech dan finansial",
        scores: {
          "teknik-informatika": 3,
          "sains-data": 3,
          "sains-aktuaria": 3,
        },
      },
      {
        id: "q4-b",
        label: "Studio kreatif, agensi desain, atau firma arsitektur modern",
        sublabel: "Lingkungan ekspresif yang menghargai ide unik & portofolio",
        emoji: "🏛️",
        trait: "nyaman berkarya di ekosistem kreatif dan desain",
        scores: {
          dkv: 3,
          arsitektur: 3,
        },
      },
      {
        id: "q4-c",
        label: "Proyek lapangan keren — infrastruktur, energi, manufaktur, atau tambang",
        sublabel: "Pake helm proyek, ketemu tim besar, lihat hasil pembangunan nyata",
        emoji: "⛑️",
        trait: "siap terjun ke industri proyek, energi, dan manufaktur",
        scores: {
          "teknik-sipil": 3,
          "teknik-pertambangan": 3,
          "teknik-mesin": 3,
          "teknik-elektro": 2,
        },
      },
      {
        id: "q4-d",
        label: "Lab modern, industri kesehatan/skincare, atau pusat riset iklim & antariksa",
        sublabel: "Fokus pada penemuan ilmiah, obat, konservasi, atau observasi langit",
        emoji: "🧬",
        trait: "cocok di lingkungan riset, laboratorium, dan sains terapan",
        scores: {
          farmasi: 3,
          biologi: 3,
          sap: 3,
          "teknik-lingkungan": 2,
        },
      },
      {
        id: "q4-e",
        label: "Perusahaan multinasional / BUMN / pemerintahan ngurus sistem & kota",
        sublabel: "Ngambil keputusan strategis yang berdampak luas bagi masyarakat",
        emoji: "🏙️",
        trait: "tertarik peran strategis di korporasi maupun pembangunan wilayah",
        scores: {
          "teknik-industri": 3,
          pwk: 3,
          "teknik-lingkungan": 3,
          "sains-aktuaria": 1,
        },
      },
    ],
  },
  {
    id: "q5-dampak",
    stepLabel: "Misi & Dampak Sosial",
    question: "Kalau kamu dikasih kesempatan bikin satu kontribusi besar buat Indonesia, pilih yang mana?",
    helperText: "Misi ini sering jadi bahan bakar semangat selama kuliah nanti.",
    options: [
      {
        id: "q5-a",
        label: "Bikin aplikasi, AI, atau sistem pintar yang mempermudah hidup jutaan orang",
        sublabel: "Inovasi digital dan otomatisasi masa depan",
        emoji: "🤖",
        trait: "ingin menghadirkan inovasi digital dan kecerdasan buatan",
        scores: {
          "teknik-informatika": 3,
          "sains-data": 3,
          "teknik-elektro": 2,
        },
      },
      {
        id: "q5-b",
        label: "Ngerancang kota nyaman, gedung ikonik, & komunikasi visual yang berkesan",
        sublabel: "Bikin lingkungan sekitar lebih rapi, indah, dan layak huni",
        emoji: "🌇",
        trait: "peduli desain ruang, estetika, dan kualitas kota",
        scores: {
          arsitektur: 3,
          pwk: 3,
          dkv: 2,
          "teknik-sipil": 2,
        },
      },
      {
        id: "q5-c",
        label: "Ngembangin obat/produk kesehatan, air bersih, & kelestarian alam",
        sublabel: "Jaga kesehatan masyarakat sekaligus selamatkan ekosistem bumi",
        emoji: "🌿",
        trait: "punya kepedulian besar pada kesehatan dan keberlanjutan alam",
        scores: {
          farmasi: 3,
          "teknik-lingkungan": 3,
          biologi: 3,
        },
      },
      {
        id: "q5-d",
        label: "Ngoptimalin bisnis, industri, & kelola risiko ekonomi biar makin kuat",
        sublabel: "Bikin perusahaan dan finansial makin efisien serta tahan krisis",
        emoji: "💼",
        trait: "berorientasi pada efisiensi bisnis dan manajemen risiko",
        scores: {
          "teknik-industri": 3,
          "sains-aktuaria": 3,
          "sains-data": 1,
        },
      },
      {
        id: "q5-e",
        label: "Eksplorasi energi & sumber daya bumi, mesin canggih, atau riset cuaca-antariksa",
        sublabel: "Menjawab tantangan teknologi berat dan rahasia alam semesta",
        emoji: "🛰️",
        trait: "tertantang pada teknologi energi, mesin, dan eksplorasi alam semesta",
        scores: {
          "teknik-mesin": 3,
          "teknik-pertambangan": 3,
          sap: 3,
          "teknik-elektro": 2,
        },
      },
    ],
  },
  {
    id: "q6-karya",
    stepLabel: "Karya Impian Saat Lulus",
    question: "Terakhir! Karya tugas akhir mana yang paling bikin kamu bangga buat dipamerin?",
    helperText: "Pilih yang paling bikin kamu mikir: 'Wah, keren banget kalau aku bisa bikin ini!'",
    options: [
      {
        id: "q6-a",
        label: "Aplikasi cerdas atau model AI prediksi tren yang beneran dipakai orang",
        sublabel: "Karya berbasis kode, data, dan algoritma",
        emoji: "📱",
        trait: "bersemangat membangun produk software dan data",
        scores: {
          "teknik-informatika": 3,
          "sains-data": 3,
        },
      },
      {
        id: "q6-b",
        label: "Robot otomatis, sistem energi surya, atau prototipe mesin kendaraan",
        sublabel: "Karya fisik berteknologi tinggi yang bergerak dan bekerja",
        emoji: "⚙️",
        trait: "suka merancang prototipe mesin dan perangkat elektronik",
        scores: {
          "teknik-elektro": 3,
          "teknik-mesin": 3,
        },
      },
      {
        id: "q6-c",
        label: "Branding/animasi keren, rancangan gedung ikonik, atau masterplan smart city",
        sublabel: "Karya visual, ruang, dan infrastruktur yang mengubah wajah kota",
        emoji: "📐",
        trait: "senang menghasilkan karya desain, ruang, dan infrastruktur",
        scores: {
          dkv: 3,
          arsitektur: 3,
          pwk: 2,
          "teknik-sipil": 2,
        },
      },
      {
        id: "q6-d",
        label: "Formulasi obat/skincare herbal, riset genetika, atau pemetaan iklim/bintang",
        sublabel: "Karya ilmiah dari laboratorium maupun observatorium",
        emoji: "🌟",
        trait: "bangga menghasilkan temuan riset sains dan kesehatan",
        scores: {
          farmasi: 3,
          biologi: 3,
          sap: 3,
          "teknik-lingkungan": 2,
        },
      },
      {
        id: "q6-e",
        label: "Sistem operasional hemat biaya, model finansial, atau rencana tambang hijau",
        sublabel: "Karya analitis untuk efisiensi industri, keuangan, dan sumber daya",
        emoji: "📊",
        trait: "terampil merancang model operasional, finansial, dan sumber daya",
        scores: {
          "teknik-industri": 3,
          "sains-aktuaria": 3,
          "teknik-pertambangan": 3,
          "teknik-lingkungan": 1,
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
 * Menghitung rekomendasi 3 prodi ITERA teratas berdasarkan pilihan user.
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
        if (points >= 2 && matchedTraitsByProdi[prodiId].length < 2) {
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
    // Skala persentase ramah (rentang ~78% - 97%) berdasarkan skor relatif
    const rawRatio = item.score / Math.max(highestScore, 12);
    const basePercent = Math.round(74 + Math.min(rawRatio, 1) * 23);
    const matchPercent = Math.max(
      76,
      Math.min(97 - idx * 3, basePercent - idx * 2)
    );

    const traitSentence =
      item.traits.length >= 2
        ? `Jawabanmu nunjukin kamu ${item.traits[0]} sekaligus ${item.traits[1]}.`
        : item.traits.length === 1
          ? `Jawabanmu nunjukin kamu ${item.traits[0]}.`
          : "";

    const reason = traitSentence
      ? `${traitSentence} ${item.prodi.cocokUntuk}`
      : item.prodi.cocokUntuk;

    return {
      prodi: item.prodi,
      score: item.score,
      matchPercent,
      reason,
    };
  });
}
