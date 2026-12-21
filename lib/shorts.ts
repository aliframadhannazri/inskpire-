import { storyById } from './stories';

// SHORTS: short vertical videos (9:16 reels), shown in the Shorts tab and on Home.
//
// ✏️  HOW TO ADD OR CHANGE A SHORT
//   The 25 SIRAT 01 shorts (wayang kulit shadow play, captions in BM, music on).
//   Files: assets/shorts/<id>.mp4 + <id>.jpg, the same 540x960 encodes the website uses
//   (concept-site/shorts/). Source renders: /mnt/project-files/inkspire-app/shorts/wayang/.
//   To add one: drop the .mp4/.jpg in assets/shorts/, copy a { ... } block below, give it the id.
//   `storyId` links the short to its article. Paste TikTok / Instagram / YouTube links once posted.
//   The first one is the Home hero; the rest follow the magazine's order.

export type Short = {
  id: string;
  /** The pantang larang itself, as said in the short (BM). */
  title: string;
  /** Group label [English, BM], e.g. ['Malay Chronicles', 'Nukilan Melayu']. */
  label: [string, string];
  /** The story's headline [English, BM]. */
  caption: [string, string];
  video: number;
  poster?: number;
  /** Length shown on the thumbnail, e.g. '0:58'. */
  duration?: string;
  storyId?: string;
  links: { tiktok?: string; instagram?: string; youtube?: string };
  placeholder?: boolean;
};

export const SERIES = {
  name: 'SIRAT Shorts',
  tagline: 'Every taboo, a shadow. Sound on.',
};

export const SHORTS: Short[] = [
  {
    id: 'm-bantal',
    title: "“Jangan duduk atas bantal! Nanti tumbuh bisul!”",
    label: ["Malay Chronicles", "Nukilan Melayu"],
    caption: ["Don’t Sit on the Pillow! You’ll Get a Boil!", "Jangan Duduk Atas Bantal! Nanti Tumbuh Bisul!"],
    video: require('../assets/shorts/m-bantal.mp4'),
    poster: require('../assets/shorts/m-bantal.jpg'),
    duration: '0:58',
    storyId: 'jangan-duduk-atas-bantal',
    links: {},
  },
  {
    id: 'm-bersiul',
    title: "“Jangan bersiul dalam rumah, nanti ular masuk!”",
    label: ["Malay Chronicles", "Nukilan Melayu"],
    caption: ["Don’t Whistle Indoors, a Snake May Be Waiting…", "Jangan Bersiul dalam Rumah, Ular Mungkin Menanti…"],
    video: require('../assets/shorts/m-bersiul.mp4'),
    poster: require('../assets/shorts/m-bersiul.jpg'),
    duration: '1:02',
    storyId: 'jangan-bersiul-dalam-rumah',
    links: {},
  },
  {
    id: 'm-bersimpuh',
    title: "“Eh, duduk elok-elok sikit! Depan orang tua tu!”",
    label: ["Malay Chronicles", "Nukilan Melayu"],
    caption: ["Kneel or Cross-Legged: Malay Custom, Religion or Just Perception?", "Bersimpuh atau Bersila: Adat Melayu, Agama atau Sekadar Persepsi?"],
    video: require('../assets/shorts/m-bersimpuh.mp4'),
    poster: require('../assets/shorts/m-bersimpuh.jpg'),
    duration: '1:07',
    storyId: 'bersimpuh-atau-bersila',
    links: {},
  },
  {
    id: 'm-langkah-bendul',
    title: "“Adik sudah bertemu jodoh, tetapi kakak masih menunggu.”",
    label: ["Malay Chronicles", "Nukilan Melayu"],
    caption: ["A Divided Blessing: Unpacking the Langkah Bendul Dilemma Between Social Pressure and the Freedom to Choose", "Restu yang Terbelah: Membongkar Dilema Langkah Bendul Antara Tekanan Sosial dan Kebebasan Memilih"],
    video: require('../assets/shorts/m-langkah-bendul.mp4'),
    poster: require('../assets/shorts/m-langkah-bendul.jpg'),
    duration: '0:56',
    storyId: 'langkah-bendul',
    links: {},
  },
  {
    id: 'm-sapu-malam',
    title: "“Jangan sapu rumah malam-malam, nanti rezeki hilang!”",
    label: ["Malay Chronicles", "Nukilan Melayu"],
    caption: ["Sweeping at Night, Losing Your Fortune?", "Sapu Sampah di Waktu Malam, Rezeki Lari?"],
    video: require('../assets/shorts/m-sapu-malam.mp4'),
    poster: require('../assets/shorts/m-sapu-malam.jpg'),
    duration: '0:56',
    storyId: 'sapu-malam-rezeki-lari',
    links: {},
  },
  {
    id: 'm-dapur',
    title: "“Jangan menyanyi di dapur, nanti berkahwin dengan lelaki tua.”",
    label: ["Malay Chronicles", "Nukilan Melayu"],
    caption: ["Don’t Sing in the Kitchen, or You’ll Marry an Old Man!", "Jangan Menyanyi di Dapur, Nanti Bersuami Tua!"],
    video: require('../assets/shorts/m-dapur.mp4'),
    poster: require('../assets/shorts/m-dapur.jpg'),
    duration: '1:00',
    storyId: 'jangan-menyanyi-di-dapur',
    links: {},
  },
  {
    id: 'm-senja',
    title: "“Dah senja ni, masuk rumah!”",
    label: ["Malay Chronicles", "Nukilan Melayu"],
    caption: ["It’s Dusk, Come Inside! Old Myth or Meaningful Advice?", "Dah Senja, Masuk Rumah! Mitos Lama atau Nasihat Penuh Makna?"],
    video: require('../assets/shorts/m-senja.mp4'),
    poster: require('../assets/shorts/m-senja.jpg'),
    duration: '0:52',
    storyId: 'dah-senja-masuk-rumah',
    links: {},
  },
  {
    id: 'm-seks-tabu',
    title: "Nak tanya, tapi malu kalau mak ayah salah faham?",
    label: ["Malay Chronicles", "Nukilan Melayu"],
    caption: ["When Sex Is Taboo, Who Teaches Us", "Bila Seks Jadi Tabu, Siapa yang Mengajar Kita"],
    video: require('../assets/shorts/m-seks-tabu.mp4'),
    poster: require('../assets/shorts/m-seks-tabu.jpg'),
    duration: '0:57',
    storyId: 'bila-seks-jadi-tabu',
    links: {},
  },
  {
    id: 'm-pantang-44',
    title: "“Jangan makan sembarangan, nanti luka lambat sembuh!”",
    label: ["Malay Chronicles", "Nukilan Melayu"],
    caption: ["The 44-Day Confinement: Eat Wrong, Heal Slow?", "Pantang 44 Hari: Salah Makan, Luka Lambat Sembuh?"],
    video: require('../assets/shorts/m-pantang-44.mp4'),
    poster: require('../assets/shorts/m-pantang-44.jpg'),
    duration: '1:05',
    storyId: 'pantang-44-hari',
    links: {},
  },
  {
    id: 'c-makan-dahulu',
    title: "Selagi penyepit orang tua belum bergerak, yang muda menunggu.",
    label: ["Chinese Chronicles", "Nukilan Cina"],
    caption: ["Why Do Elders Eat First at a Chinese Family Meal?", "Mengapa Orang yang Lebih Tua Makan Dahulu dalam Hidangan Keluarga Cina?"],
    video: require('../assets/shorts/c-makan-dahulu.mp4'),
    poster: require('../assets/shorts/c-makan-dahulu.jpg'),
    duration: '0:54',
    storyId: 'orang-tua-makan-dahulu',
    links: {},
  },
  {
    id: 'c-angka-4',
    title: "Tingkat 3, terus tingkat 5. Di mana tingkat 4?",
    label: ["Chinese Chronicles", "Nukilan Cina"],
    caption: ["The Number 4: Why Can a Number Bring Fear?", "Angka 4: Mengapa Sebuah Nombor Boleh Membawa Ketakutan?"],
    video: require('../assets/shorts/c-angka-4.mp4'),
    poster: require('../assets/shorts/c-angka-4.jpg'),
    duration: '1:02',
    storyId: 'angka-4',
    links: {},
  },
  {
    id: 'c-tangisan',
    title: "Setitis air mata pada hari pertama, nasib malang setahun?",
    label: ["Chinese Chronicles", "Nukilan Cina"],
    caption: ["A Child’s Tears on Chinese New Year: a Sign of Bad Luck?", "Tangisan Si Kecil di Tahun Baharu Cina, Pembawa Nasib Malang?"],
    video: require('../assets/shorts/c-tangisan.mp4'),
    poster: require('../assets/shorts/c-tangisan.jpg'),
    duration: '0:52',
    storyId: 'tangisan-tahun-baharu-cina',
    links: {},
  },
  {
    id: 'c-kematian',
    title: "Di sebalik colok dan bunga putih…",
    label: ["Chinese Chronicles", "Nukilan Cina"],
    caption: ["Death Is Not the End", "Kematian Bukanlah Pengakhiran"],
    video: require('../assets/shorts/c-kematian.mp4'),
    poster: require('../assets/shorts/c-kematian.jpg'),
    duration: '0:50',
    storyId: 'kematian-bukan-pengakhiran',
    links: {},
  },
  {
    id: 'c-jam-tangan',
    title: "Terima jam tangan? Bayar RM1 dahulu.",
    label: ["Chinese Chronicles", "Nukilan Cina"],
    caption: ["Gift or Omen of Death? Anatomy of the Taboo on Giving a Watch", "Hadiah atau Petanda Maut? Anatomi di Sebalik Pantang Larang Pemberian Jam Tangan"],
    video: require('../assets/shorts/c-jam-tangan.mp4'),
    poster: require('../assets/shorts/c-jam-tangan.jpg'),
    duration: '0:54',
    storyId: 'hadiah-jam-tangan',
    links: {},
  },
  {
    id: 'c-tanpa-mandi',
    title: "“Jangan mandi dahulu! Badan masih lemah. Nanti masuk angin!”",
    label: ["Chinese Chronicles", "Nukilan Cina"],
    caption: ["A Month Without Bathing? The Chinese Postpartum Secret", "Sebulan Tanpa Mandi? Rahsia Ibu Cina Selepas Bersalin"],
    video: require('../assets/shorts/c-tanpa-mandi.mp4'),
    poster: require('../assets/shorts/c-tanpa-mandi.jpg'),
    duration: '0:50',
    storyId: 'sebulan-tanpa-mandi',
    links: {},
  },
  {
    id: 'c-cermin',
    title: "“Jangan letakkan cermin menghadap katil.”",
    label: ["Chinese Chronicles", "Nukilan Cina"],
    caption: ["The Feng Shui Mystery of the Mirror Facing the Bed", "Misteri Feng Shui di Sebalik Cermin yang Menghadap Katil"],
    video: require('../assets/shorts/c-cermin.mp4'),
    poster: require('../assets/shorts/c-cermin.jpg'),
    duration: '0:54',
    storyId: 'cermin-menghadap-katil',
    links: {},
  },
  {
    id: 'i-terpijak-kaki',
    title: "Terpijak kaki? Sentuh kaki, bawa tangan ke mata.",
    label: ["Indian Chronicles", "Nukilan India"],
    caption: ["Step on a Foot, Touch Your Head: What Does This Gesture Mean?", "Terpijak Kaki, Sentuh Kepala: Apa Makna di Sebalik Adab Ini?"],
    video: require('../assets/shorts/i-terpijak-kaki.mp4'),
    poster: require('../assets/shorts/i-terpijak-kaki.jpg'),
    duration: '0:55',
    storyId: 'terpijak-kaki-sentuh-kepala',
    links: {},
  },
  {
    id: 'i-daun-pisang',
    title: "Lipat ke dalam, atau ke luar?",
    label: ["Indian Chronicles", "Nukilan India"],
    caption: ["Fold the Banana Leaf, Mind Your Manners", "Lipat Daun Pisang, Jaga Adab"],
    video: require('../assets/shorts/i-daun-pisang.mp4'),
    poster: require('../assets/shorts/i-daun-pisang.jpg'),
    duration: '0:55',
    storyId: 'lipat-daun-pisang',
    links: {},
  },
  {
    id: 'i-jathagam',
    title: "Adakah Jathagam mereka serasi?",
    label: ["Indian Chronicles", "Nukilan India"],
    caption: ["Love Against Tradition? When the Jathagam Decides", "Cinta Melawan Tradisi? Apabila Jathagam Menentukan Pilihan Hati"],
    video: require('../assets/shorts/i-jathagam.mp4'),
    poster: require('../assets/shorts/i-jathagam.jpg'),
    duration: '0:58',
    storyId: 'jathagam',
    links: {},
  },
  {
    id: 'i-warisan-tradisi',
    title: "Bila maruah keluarga diutamakan, di mana kebahagiaan individu?",
    label: ["Indian Chronicles", "Nukilan India"],
    caption: ["Inherited Tradition, a Generation’s Sacrifice", "Warisan Tradisi, Pengorbanan Generasi"],
    video: require('../assets/shorts/i-warisan-tradisi.mp4'),
    poster: require('../assets/shorts/i-warisan-tradisi.jpg'),
    duration: '0:53',
    storyId: 'warisan-tradisi',
    links: {},
  },
  {
    id: 'i-benda-jatuh',
    title: "Bingkai gambar terjatuh. Cermin pecah. Alamat buruk?",
    label: ["Indian Chronicles", "Nukilan India"],
    caption: ["When Something Falls, Is Something Bad About to Happen?", "Bila Benda Jatuh, Adakah Sesuatu yang Buruk Bakal Berlaku?"],
    video: require('../assets/shorts/i-benda-jatuh.mp4'),
    poster: require('../assets/shorts/i-benda-jatuh.jpg'),
    duration: '0:50',
    storyId: 'benda-jatuh-petanda-buruk',
    links: {},
  },
  {
    id: 'i-gerhana',
    title: "Langsir ditarik rapat. Pisau disorok jauh ke dalam laci.",
    label: ["Indian Chronicles", "Nukilan India"],
    caption: ["During an Eclipse, Expectant Mothers May Not Go Out. Why?", "Saat Gerhana Berlaku, Ibu Mengandung Dilarang Keluar. Mengapa?"],
    video: require('../assets/shorts/i-gerhana.mp4'),
    poster: require('../assets/shorts/i-gerhana.jpg'),
    duration: '0:59',
    storyId: 'gerhana-ibu-mengandung',
    links: {},
  },
  {
    id: 'i-mata-jahat',
    title: "Titik hitam di dahi bayi. Untuk apa?",
    label: ["Indian Chronicles", "Nukilan India"],
    caption: ["The Evil Eye: When a Glance Brings Harm", "Mata Jahat: Bila Pandangan Membawa Padah"],
    video: require('../assets/shorts/i-mata-jahat.mp4'),
    poster: require('../assets/shorts/i-mata-jahat.jpg'),
    duration: '0:56',
    storyId: 'mata-jahat',
    links: {},
  },
  {
    id: 'i-pantang-bersalin',
    title: "Hari ketiga selepas bersalin. Satu soalan kecil: “Kenapa?”",
    label: ["Indian Chronicles", "Nukilan India"],
    caption: ["After Childbirth, So Many Rules to Keep. What Really Happens in Indian Families?", "Selepas Bersalin, Banyak Pantang Perlu Dijaga. Apa yang Sebenarnya Berlaku dalam Keluarga India?"],
    video: require('../assets/shorts/i-pantang-bersalin.mp4'),
    poster: require('../assets/shorts/i-pantang-bersalin.jpg'),
    duration: '0:54',
    storyId: 'pantang-ibu-lepas-bersalin',
    links: {},
  },
  {
    id: 'i-potong-kuku',
    title: "“Jangan potong kuku waktu malam! Nanti bawa nasib malang!”",
    label: ["Indian Chronicles", "Nukilan India"],
    caption: ["The Hidden Meaning of Not Cutting Nails at Night", "Makna Tersembunyi di Sebalik Tradisi Tidak Memotong Kuku pada Waktu Malam"],
    video: require('../assets/shorts/i-potong-kuku.mp4'),
    poster: require('../assets/shorts/i-potong-kuku.jpg'),
    duration: '0:47',
    storyId: 'potong-kuku-waktu-malam',
    links: {},
  },
];

export function shortById(id: string | undefined) {
  return SHORTS.find((s) => s.id === id);
}

export function storyFor(s: Short) {
  return s.storyId ? storyById(s.storyId) : undefined;
}
