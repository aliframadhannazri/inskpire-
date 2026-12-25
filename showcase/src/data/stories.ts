import type { House, Bilingual } from '../types';

export interface Story {
  id: string;
  house: House;
  title: Bilingual;
  /** The saying itself, always in Malay, as told to the writers. */
  saying: string;
  writer: string;
  /** Page numbers in the printed issue. */
  pages: number[];
}

export const STORIES: Story[] = [
  {
    id: "m-bersiul",
    house: "malay",
    title: {
      ms: "Jangan Bersiul dalam Rumah, Ular Mungkin Menanti…",
      en: "Don’t Whistle Indoors, a Snake May Be Waiting…"
    },
    saying: "“Jangan bersiul dalam rumah, nanti ular masuk!”",
    writer: "Nurul Izzah",
    pages: [
      8,
      9
    ]
  },
  {
    id: "m-bersimpuh",
    house: "malay",
    title: {
      ms: "Bersimpuh atau Bersila: Adat Melayu, Agama atau Sekadar Persepsi?",
      en: "Kneel or Cross-Legged: Malay Custom, Religion or Just Perception?"
    },
    saying: "“Eh, duduk elok-elok sikit! Depan orang tua tu!”",
    writer: "Nur Intan Syafiqah",
    pages: [
      11
    ]
  },
  {
    id: "m-bantal",
    house: "malay",
    title: {
      ms: "Jangan Duduk Atas Bantal! Nanti Tumbuh Bisul!",
      en: "Don’t Sit on the Pillow! You’ll Get a Boil!"
    },
    saying: "“Jangan duduk atas bantal! Nanti tumbuh bisul!”",
    writer: "Qintara Aisyah Muthia Adya",
    pages: [
      13
    ]
  },
  {
    id: "m-langkah-bendul",
    house: "malay",
    title: {
      ms: "Restu yang Terbelah: Membongkar Dilema Langkah Bendul Antara Tekanan Sosial dan Kebebasan Memilih",
      en: "A Divided Blessing: Unpacking the Langkah Bendul Dilemma Between Social Pressure and the Freedom to Choose"
    },
    saying: "“Adik sudah bertemu jodoh, tetapi kakak masih menunggu.”",
    writer: "Nurul Fathia Mumtaz",
    pages: [
      16,
      17
    ]
  },
  {
    id: "m-sapu-malam",
    house: "malay",
    title: {
      ms: "Sapu Sampah di Waktu Malam, Rezeki Lari?",
      en: "Sweeping at Night, Losing Your Fortune?"
    },
    saying: "“Jangan sapu rumah malam-malam, nanti rezeki hilang!”",
    writer: "Norazurin",
    pages: [
      19
    ]
  },
  {
    id: "m-dapur",
    house: "malay",
    title: {
      ms: "Jangan Menyanyi di Dapur, Nanti Bersuami Tua!",
      en: "Don’t Sing in the Kitchen, or You’ll Marry an Old Man!"
    },
    saying: "“Jangan menyanyi di dapur, nanti berkahwin dengan lelaki tua.”",
    writer: "Nur Syahirah",
    pages: [
      20,
      21
    ]
  },
  {
    id: "m-senja",
    house: "malay",
    title: {
      ms: "Dah Senja, Masuk Rumah! Mitos Lama atau Nasihat Penuh Makna?",
      en: "It’s Dusk, Come Inside! Old Myth or Meaningful Advice?"
    },
    saying: "“Dah senja ni, masuk rumah!”",
    writer: "Nurul A’inaa Afifah",
    pages: [
      23
    ]
  },
  {
    id: "m-seks-tabu",
    house: "malay",
    title: {
      ms: "Bila Seks Jadi Tabu, Siapa yang Mengajar Kita",
      en: "When Sex Is Taboo, Who Teaches Us"
    },
    saying: "Nak tanya, tapi malu kalau mak ayah salah faham?",
    writer: "Noralbaina",
    pages: [
      25
    ]
  },
  {
    id: "m-pantang-44",
    house: "malay",
    title: {
      ms: "Pantang 44 Hari: Salah Makan, Luka Lambat Sembuh?",
      en: "The 44-Day Confinement: Eat Wrong, Heal Slow?"
    },
    saying: "“Jangan makan sembarangan, nanti luka lambat sembuh!”",
    writer: "Wan Nur Aleeya",
    pages: [
      26,
      27
    ]
  },
  {
    id: "c-makan-dahulu",
    house: "chinese",
    title: {
      ms: "Mengapa Orang yang Lebih Tua Makan Dahulu dalam Hidangan Keluarga Cina?",
      en: "Why Do Elders Eat First at a Chinese Family Meal?"
    },
    saying: "Selagi penyepit orang tua belum bergerak, yang muda menunggu.",
    writer: "Chen Jiawen",
    pages: [
      30,
      31
    ]
  },
  {
    id: "c-angka-4",
    house: "chinese",
    title: {
      ms: "Angka 4: Mengapa Sebuah Nombor Boleh Membawa Ketakutan?",
      en: "The Number 4: Why Can a Number Bring Fear?"
    },
    saying: "Tingkat 3, terus tingkat 5. Di mana tingkat 4?",
    writer: "Meor Muhammad Wazien",
    pages: [
      33
    ]
  },
  {
    id: "c-tangisan",
    house: "chinese",
    title: {
      ms: "Tangisan Si Kecil di Tahun Baharu Cina, Pembawa Nasib Malang?",
      en: "A Child’s Tears on Chinese New Year: a Sign of Bad Luck?"
    },
    saying: "Setitis air mata pada hari pertama, nasib malang setahun?",
    writer: "Murni Fitriah",
    pages: [
      34,
      35
    ]
  },
  {
    id: "c-kematian",
    house: "chinese",
    title: {
      ms: "Kematian Bukanlah Pengakhiran",
      en: "Death Is Not the End"
    },
    saying: "Di sebalik colok dan bunga putih…",
    writer: "Nurirdina Sufilieya",
    pages: [
      37
    ]
  },
  {
    id: "c-jam-tangan",
    house: "chinese",
    title: {
      ms: "Hadiah atau Petanda Maut? Anatomi di Sebalik Pantang Larang Pemberian Jam Tangan",
      en: "Gift or Omen of Death? Anatomy of the Taboo on Giving a Watch"
    },
    saying: "Terima jam tangan? Bayar RM1 dahulu.",
    writer: "Nureen Balqis",
    pages: [
      38,
      39
    ]
  },
  {
    id: "c-tanpa-mandi",
    house: "chinese",
    title: {
      ms: "Sebulan Tanpa Mandi? Rahsia Ibu Cina Selepas Bersalin",
      en: "A Month Without Bathing? The Chinese Postpartum Secret"
    },
    saying: "“Jangan mandi dahulu! Badan masih lemah. Nanti masuk angin!”",
    writer: "Fazira Aleya",
    pages: [
      42
    ]
  },
  {
    id: "c-cermin",
    house: "chinese",
    title: {
      ms: "Misteri Feng Shui di Sebalik Cermin yang Menghadap Katil",
      en: "The Feng Shui Mystery of the Mirror Facing the Bed"
    },
    saying: "“Jangan letakkan cermin menghadap katil.”",
    writer: "Noor Nasrin",
    pages: [
      43,
      44
    ]
  },
  {
    id: "i-terpijak-kaki",
    house: "indian",
    title: {
      ms: "Terpijak Kaki, Sentuh Kepala: Apa Makna di Sebalik Adab Ini?",
      en: "Step on a Foot, Touch Your Head: What Does This Gesture Mean?"
    },
    saying: "Terpijak kaki? Sentuh kaki, bawa tangan ke mata.",
    writer: "Muhammad Daniel Hawazim",
    pages: [
      47,
      48
    ]
  },
  {
    id: "i-daun-pisang",
    house: "indian",
    title: {
      ms: "Lipat Daun Pisang, Jaga Adab",
      en: "Fold the Banana Leaf, Mind Your Manners"
    },
    saying: "Lipat ke dalam, atau ke luar?",
    writer: "Deffin",
    pages: [
      49
    ]
  },
  {
    id: "i-jathagam",
    house: "indian",
    title: {
      ms: "Cinta Melawan Tradisi? Apabila Jathagam Menentukan Pilihan Hati",
      en: "Love Against Tradition? When the Jathagam Decides"
    },
    saying: "Adakah Jathagam mereka serasi?",
    writer: "Muhammad Alif Ramadan",
    pages: [
      51,
      52
    ]
  },
  {
    id: "i-warisan-tradisi",
    house: "indian",
    title: {
      ms: "Warisan Tradisi, Pengorbanan Generasi",
      en: "Inherited Tradition, a Generation’s Sacrifice"
    },
    saying: "Bila maruah keluarga diutamakan, di mana kebahagiaan individu?",
    writer: "Nur Ezatul Masida",
    pages: [
      54
    ]
  },
  {
    id: "i-benda-jatuh",
    house: "indian",
    title: {
      ms: "Bila Benda Jatuh, Adakah Sesuatu yang Buruk Bakal Berlaku?",
      en: "When Something Falls, Is Something Bad About to Happen?"
    },
    saying: "Bingkai gambar terjatuh. Cermin pecah. Alamat buruk?",
    writer: "Pravin Paul",
    pages: [
      56
    ]
  },
  {
    id: "i-gerhana",
    house: "indian",
    title: {
      ms: "Saat Gerhana Berlaku, Ibu Mengandung Dilarang Keluar. Mengapa?",
      en: "During an Eclipse, Expectant Mothers May Not Go Out. Why?"
    },
    saying: "Langsir ditarik rapat. Pisau disorok jauh ke dalam laci.",
    writer: "Sanjheev",
    pages: [
      57,
      58
    ]
  },
  {
    id: "i-mata-jahat",
    house: "indian",
    title: {
      ms: "Mata Jahat: Bila Pandangan Membawa Padah",
      en: "The Evil Eye: When a Glance Brings Harm"
    },
    saying: "Titik hitam di dahi bayi. Untuk apa?",
    writer: "Aisyah Humaira",
    pages: [
      60
    ]
  },
  {
    id: "i-pantang-bersalin",
    house: "indian",
    title: {
      ms: "Selepas Bersalin, Banyak Pantang Perlu Dijaga. Apa yang Sebenarnya Berlaku dalam Keluarga India?",
      en: "After Childbirth, So Many Rules to Keep. What Really Happens in Indian Families?"
    },
    saying: "Hari ketiga selepas bersalin. Satu soalan kecil: “Kenapa?”",
    writer: "Jeron Raj",
    pages: [
      61,
      62
    ]
  },
  {
    id: "i-potong-kuku",
    house: "indian",
    title: {
      ms: "Makna Tersembunyi di Sebalik Tradisi Tidak Memotong Kuku pada Waktu Malam",
      en: "The Hidden Meaning of Not Cutting Nails at Night"
    },
    saying: "“Jangan potong kuku waktu malam! Nanti bawa nasib malang!”",
    writer: "Zi Ting Ting",
    pages: [
      63
    ]
  }
];

export const storyById = (id: string): Story => {
  const story = STORIES.find((s) => s.id === id);
  if (!story) throw new Error(`Unknown story: ${id}`);
  return story;
};
