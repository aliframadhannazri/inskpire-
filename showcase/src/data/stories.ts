import type { House, Bilingual } from '../types';

export interface Story {
  id: string;
  house: House;
  title: Bilingual;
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
    writer: "Fazira Aleya",
    pages: [
      41
    ]
  },
  {
    id: "c-cermin",
    house: "chinese",
    title: {
      ms: "Misteri Feng Shui di Sebalik Cermin yang Menghadap Katil",
      en: "The Feng Shui Mystery of the Mirror Facing the Bed"
    },
    writer: "Noor Nasrin",
    pages: [
      42,
      43
    ]
  },
  {
    id: "i-terpijak-kaki",
    house: "indian",
    title: {
      ms: "Terpijak Kaki, Sentuh Kepala: Apa Makna di Sebalik Adab Ini?",
      en: "Step on a Foot, Touch Your Head: What Does This Gesture Mean?"
    },
    writer: "Muhammad Daniel Hawazim",
    pages: [
      46,
      47
    ]
  },
  {
    id: "i-daun-pisang",
    house: "indian",
    title: {
      ms: "Lipat Daun Pisang, Jaga Adab",
      en: "Fold the Banana Leaf, Mind Your Manners"
    },
    writer: "Deffin",
    pages: [
      48
    ]
  },
  {
    id: "i-jathagam",
    house: "indian",
    title: {
      ms: "Cinta Melawan Tradisi? Apabila Jathagam Menentukan Pilihan Hati",
      en: "Love Against Tradition? When the Jathagam Decides"
    },
    writer: "Muhammad Alif Ramadan",
    pages: [
      50,
      51
    ]
  },
  {
    id: "i-warisan-tradisi",
    house: "indian",
    title: {
      ms: "Warisan Tradisi, Pengorbanan Generasi",
      en: "Inherited Tradition, a Generation’s Sacrifice"
    },
    writer: "Nur Ezatul Masida",
    pages: [
      53
    ]
  },
  {
    id: "i-benda-jatuh",
    house: "indian",
    title: {
      ms: "Bila Benda Jatuh, Adakah Sesuatu yang Buruk Bakal Berlaku?",
      en: "When Something Falls, Is Something Bad About to Happen?"
    },
    writer: "Pravin Paul",
    pages: [
      55
    ]
  },
  {
    id: "i-gerhana",
    house: "indian",
    title: {
      ms: "Saat Gerhana Berlaku, Ibu Mengandung Dilarang Keluar. Mengapa?",
      en: "During an Eclipse, Expectant Mothers May Not Go Out. Why?"
    },
    writer: "Sanjheev",
    pages: [
      56,
      57
    ]
  },
  {
    id: "i-mata-jahat",
    house: "indian",
    title: {
      ms: "Mata Jahat: Bila Pandangan Membawa Padah",
      en: "The Evil Eye: When a Glance Brings Harm"
    },
    writer: "Aisyah Humaira",
    pages: [
      59
    ]
  },
  {
    id: "i-pantang-bersalin",
    house: "indian",
    title: {
      ms: "Selepas Bersalin, Banyak Pantang Perlu Dijaga. Apa yang Sebenarnya Berlaku dalam Keluarga India?",
      en: "After Childbirth, So Many Rules to Keep. What Really Happens in Indian Families?"
    },
    writer: "Jeron Raj",
    pages: [
      60,
      61
    ]
  },
  {
    id: "i-potong-kuku",
    house: "indian",
    title: {
      ms: "Makna Tersembunyi di Sebalik Tradisi Tidak Memotong Kuku pada Waktu Malam",
      en: "The Hidden Meaning of Not Cutting Nails at Night"
    },
    writer: "Zi Ting Ting",
    pages: [
      62
    ]
  }
];

export const storyById = (id: string): Story => {
  const story = STORIES.find((s) => s.id === id);
  if (!story) throw new Error(`Unknown story: ${id}`);
  return story;
};
