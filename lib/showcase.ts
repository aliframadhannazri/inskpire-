// ✏️  Words and pictures shared with the SIRAT showcase website (PR 18, showcase/src/data).
//     Pairs are [English, BM]. Keep them in step with the website when either changes.

/** Shadow-screen art for each featured taboo: the website's silhouettes on a lamp-lit screen (Alif's reference video). */
const SHADOW: Record<string, any> = {
  'm-bersiul': require('../assets/showcase/shadow/m-bersiul.jpg'),
  'm-sapu-malam': require('../assets/showcase/shadow/m-sapu-malam.jpg'),
  'm-senja': require('../assets/showcase/shadow/m-senja.jpg'),
  'c-cermin': require('../assets/showcase/shadow/c-cermin.jpg'),
  'c-angka-4': require('../assets/showcase/shadow/c-angka-4.jpg'),
  'c-jam-tangan': require('../assets/showcase/shadow/c-jam-tangan.jpg'),
  'i-mata-jahat': require('../assets/showcase/shadow/i-mata-jahat.jpg'),
  'i-gerhana': require('../assets/showcase/shadow/i-gerhana.jpg'),
  'i-daun-pisang': require('../assets/showcase/shadow/i-daun-pisang.jpg'),
};

export type Beat = {
  /** Short id in lib/shorts.ts; the Watch button opens it in Lensa. */
  story: string;
  title: [string, string];
  saying: [string, string];
  line: [string, string];
  writer: string;
  art: any;
};

export type House = {
  id: 'malay' | 'chinese' | 'indian';
  name: [string, string];
  title: [string, string];
  lead: [string, string];
  /** Colour behind the words: burgundy, crimson, black. */
  color: string;
  beats: Beat[];
};

export const HOUSES: House[] = [
  {
    id: 'malay',
    name: ["Malay Segment", "Segmen Melayu"],
    title: ["The Malay House", "Rumah Melayu"],
    lead: ["Once Maghrib falls, this house begins to listen.", "Selepas Maghrib, rumah ini memasang telinga."],
    color: '#4A040E',
    beats: [
      {
        story: 'm-bersiul',
        title: ["Don’t Whistle Indoors, a Snake May Be Waiting…", "Jangan Bersiul dalam Rumah, Ular Mungkin Menanti…"],
        saying: ["“Don’t whistle in the house, you’ll call the snakes in!”", "“Jangan bersiul dalam rumah, nanti ular masuk!”"],
        line: ["Half a tune in, and grandmother is already looking at the door.", "Baru separuh lagu, nenek sudah menjeling ke arah pintu."],
        writer: "Nurul Izzah",
        art: SHADOW['m-bersiul'],
      },
      {
        story: 'm-sapu-malam',
        title: ["Sweeping at Night, Losing Your Fortune?", "Sapu Sampah di Waktu Malam, Rezeki Lari?"],
        saying: ["“Don’t sweep at night, you’ll sweep your luck away!”", "“Jangan sapu rumah malam-malam, nanti rezeki hilang!”"],
        line: ["The broom goes back against the wall. The dust can wait for morning.", "Penyapu disandarkan semula. Habuk boleh tunggu pagi."],
        writer: "Norazurin",
        art: SHADOW['m-sapu-malam'],
      },
      {
        story: 'm-senja',
        title: ["It’s Dusk, Come Inside! Old Myth or Meaningful Advice?", "Dah Senja, Masuk Rumah! Mitos Lama atau Nasihat Penuh Makna?"],
        saying: ["“It’s getting dark. Inside, now!”", "“Dah senja ni, masuk rumah!”"],
        line: ["Before the azan ends, the slippers are lined up on the steps.", "Azan belum habis, selipar sudah berderet di tangga."],
        writer: "Nurul A’inaa Afifah",
        art: SHADOW['m-senja'],
      },
    ],
  },
  {
    id: 'chinese',
    name: ["Chinese Segment", "Segmen Cina"],
    title: ["The Chinese House", "Rumah Cina"],
    lead: ["Here, a single number can go missing from the lift.", "Di sini, satu nombor boleh hilang terus daripada lif."],
    color: '#961418',
    beats: [
      {
        story: 'c-cermin',
        title: ["The Feng Shui Mystery of the Mirror Facing the Bed", "Misteri Feng Shui di Sebalik Cermin yang Menghadap Katil"],
        saying: ["“Never leave a mirror facing the bed.”", "“Jangan letakkan cermin menghadap katil.”"],
        line: ["Three in the morning, and something at the foot of the bed moves when you do.", "Pukul tiga pagi, sesuatu di hujung katil bergerak serentak dengan kita."],
        writer: "Noor Nasrin",
        art: SHADOW['c-cermin'],
      },
      {
        story: 'c-angka-4',
        title: ["The Number 4: Why Can a Number Bring Fear?", "Angka 4: Mengapa Sebuah Nombor Boleh Membawa Ketakutan?"],
        saying: ["Level 3, then straight to level 5. Where did 4 go?", "Tingkat 3, terus tingkat 5. Di mana tingkat 4?"],
        line: ["The lift buttons jump from 3 to 5. Nobody asks why.", "Butang lif melompat dari 3 ke 5. Tiada siapa bertanya."],
        writer: "Meor Muhammad Wazien",
        art: SHADOW['c-angka-4'],
      },
      {
        story: 'c-jam-tangan',
        title: ["Gift or Omen of Death? Anatomy of the Taboo on Giving a Watch", "Hadiah atau Petanda Maut? Anatomi di Sebalik Pantang Larang Pemberian Jam Tangan"],
        saying: ["Been given a watch? Pay RM1 for it first.", "Terima jam tangan? Bayar RM1 dahulu."],
        line: ["The box is beautiful. The person opening it still looks for a one-ringgit coin.", "Kotaknya cantik. Yang menerima tetap mencari syiling seringgit."],
        writer: "Nureen Balqis",
        art: SHADOW['c-jam-tangan'],
      },
    ],
  },
  {
    id: 'indian',
    name: ["Indian Segment", "Segmen India"],
    title: ["The Indian House", "Rumah India"],
    lead: ["The sky goes dark for a moment, and the curtains are drawn.", "Langit gelap seketika, dan langsir ditarik rapat."],
    color: '#09090B',
    beats: [
      {
        story: 'i-mata-jahat',
        title: ["The Evil Eye: When a Glance Brings Harm", "Mata Jahat: Bila Pandangan Membawa Padah"],
        saying: ["A black dot on a baby’s forehead. What is it for?", "Titik hitam di dahi bayi. Untuk apa?"],
        line: ["“What a lovely baby.” The mother smiles, and touches the black dot on the forehead.", "“Comelnya dia.” Ibunya senyum, lalu menyentuh titik hitam di dahi."],
        writer: "Aisyah Humaira",
        art: SHADOW['i-mata-jahat'],
      },
      {
        story: 'i-gerhana',
        title: ["During an Eclipse, Expectant Mothers May Not Go Out. Why?", "Saat Gerhana Berlaku, Ibu Mengandung Dilarang Keluar. Mengapa?"],
        saying: ["Curtains drawn tight. Knives hidden deep in the drawer.", "Langsir ditarik rapat. Pisau disorok jauh ke dalam laci."],
        line: ["Day turns to dusk. The expectant mother is called inside first.", "Siang bertukar senja. Ibu mengandung dipanggil masuk dahulu."],
        writer: "Sanjheev",
        art: SHADOW['i-gerhana'],
      },
      {
        story: 'i-daun-pisang',
        title: ["Fold the Banana Leaf, Mind Your Manners", "Lipat Daun Pisang, Jaga Adab"],
        saying: ["Fold it towards you, or away?", "Lipat ke dalam, atau ke luar?"],
        line: ["The rice is finished. One more fold before you leave the table.", "Nasi sudah habis. Satu lipatan lagi sebelum bangun."],
        writer: "Deffin",
        art: SHADOW['i-daun-pisang'],
      },
    ],
  },
];

/** Article id (lib/stories.ts) of the one story anyone can read before buying. */
export const FEATURE_STORY_ID = 'sapu-malam-rezeki-lari';

/** The one story the public side previews (the website's featured article). */
export const FEATURE = {
  story: 'm-sapu-malam',
  image: require('../assets/showcase/sapu.jpg'),
  title: ['Sweeping at Night, Losing Your Fortune?', 'Sapu Sampah di Waktu Malam, Rezeki Lari?'] as [string, string],
  subtitle: ['Uncovering the Practical Logic Behind an Everyday Taboo', 'Membongkar Logik & Adab di Sebalik Pantang Orang Lama'] as [string, string],
  body: [
    'Almost every Malaysian household grew up with this warning. Does sweeping after dusk truly chase away good fortune, or was it practical ancestral wisdom for dimly lit homes?',
    'Hampir setiap rumah di Malaysia pernah mendengar larangan ini. Adakah ia benar-benar menutup pintu rezeki, atau sekadar kebijaksanaan orang terdahulu menjaga keselamatan dan kebersihan di rumah yang gelap?',
  ] as [string, string],
  byline: ['By Norazurin, page 19', 'Oleh Norazurin, halaman 19'] as [string, string],
};

export const HERO = {
  kicker: ['SIRAT, Issue 01', 'SIRAT, Isu 01'] as [string, string],
  headline: ['Truth or intuition?', 'Hakikat atau firasat?'] as [string, string],
  tag: [
    'Don’t whistle after dark. Don’t sweep at dusk. Never gift a watch. For generations, we obeyed first and asked questions later.',
    'Jangan bersiul di malam hari. Jangan menyapu selepas Maghrib. Jangan hadiahkan jam tangan. Kita patuh dahulu, bertanya kemudian.',
  ] as [string, string],
};

/** Hardcopy price by delivery region. Same prices as the website. */
export const PRINT_REGIONS = [
  { id: 'peninsular', name: ['Peninsular Malaysia', 'Semenanjung'] as [string, string], price: 'RM19.90', cents: 1990 },
  { id: 'east', name: ['Sabah & Sarawak', 'Sabah & Sarawak'] as [string, string], price: 'RM21.90', cents: 2190 },
] as const;

/** Digital edition, one price everywhere. */
export const DIGITAL_PRICE = 'RM13.90';

export const PIN = {
  image: require('../assets/showcase/pin.jpg'),
  title: ['First 100 Readers Exclusive', 'Edisi Terhad 100 Pembeli Terawal'] as [string, string],
  body: [
    'Every purchase of the SIRAT hardcover print edition comes with a complimentary SIRAT Moth Enamel Pin, a collector’s emblem reserved strictly for our first 100 readers.',
    'Dengan setiap pembelian buku hardcopy SIRAT, anda akan menerima Pin Enamel Rama-rama SIRAT secara percuma, lambang warisan eksklusif buat 100 pemilik pertama sahaja.',
  ] as [string, string],
};

export const NEXT_ISSUES = [
  {
    n: '02',
    image: require('../assets/showcase/next.jpg'),
    body: ['We’re keeping the theme to ourselves for now. Wait for the cover to open.', 'Temanya masih kami simpan. Tunggu sehingga kulitnya dibuka.'] as [string, string],
  },
  {
    n: '03',
    image: require('../assets/showcase/later.jpg'),
    body: ['Still deep in shadow. Only the emblem has shown itself so far.', 'Masih jauh dalam bayang. Hanya lambangnya yang sudah kelihatan.'] as [string, string],
  },
];
