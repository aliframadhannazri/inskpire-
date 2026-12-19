import { MOCK_ISSUE_ID } from './mockIssue';

// The SIRAT pantang larang articles, shown in Home and Read.
//
// ✏️  Source: the printed SIRAT Edisi 1 (Januari 2027). Titles, writers, culture groups and
//     opening paragraphs follow the magazine, in the magazine's order. Each entry holds the article's
//     opening as an `excerpt`; the full piece is in the print issue.
//     • To show a full article, paste all its paragraphs and remove `excerpt: true`.
//     • `saying` is the pantang larang itself. For Jendela Loka it lists the countries.
//     • `pages` is the article's length in the magazine (1 or 2); it sets the read time
//       shown for excerpts.
//     • To add a story, copy one { ... } block and give it a new id.

export type Category = 'Malay heritage' | 'Chinese heritage' | 'Indian heritage' | 'Jendela Loka';

export const CATEGORIES: Category[] = ['Malay heritage', 'Chinese heritage', 'Indian heritage', 'Jendela Loka'];

export type Story = {
  id: string;
  issueId: string;
  category: Category;
  /** The pantang larang itself, in its original wording. */
  saying: string;
  title: string;
  dek: string;
  author: string;
  pullQuote?: string;
  paragraphs: string[];
  /** Only the opening is in the app; the full article is in print. */
  excerpt?: boolean;
  /** Length in the printed magazine, in pages. */
  pages?: number;
  placeholder?: boolean;
};

export const STORIES: Story[] = [
  {
    id: "jangan-bersiul-dalam-rumah",
    issueId: MOCK_ISSUE_ID,
    category: "Malay heritage",
    pages: 2,
    saying: "Jangan bersiul dalam rumah, nanti ular masuk!",
    title: "Jangan Bersiul dalam Rumah, Ular Mungkin Menanti",
    dek: "Siulan yang biasa-biasa rupanya boleh jadi “jemputan” kepada ular. Betulkah?",
    author: "Nurul Izzah",
    pullQuote: "Ular muncul selepas seseorang bersiul bukan bukti siulan itu puncanya.",
    excerpt: true,
    paragraphs: [
      "“Jangan bersiul dalam rumah, nanti ular masuk!” Pernah kena tegur macam ni? Baru nak bersiul ikut lagu kegemaran, tiba-tiba ibu atau nenek dah menjeling. Siulan yang pada kita biasa-biasa saja rupanya boleh jadi ‘jemputan’ kepada ular, menurut kepercayaan sesetengah keluarga Melayu. Tapi kenapa ular? Kenapa bukan kucing atau cicak yang datang?",
    ],
  },
  {
    id: "bersimpuh-atau-bersila",
    issueId: MOCK_ISSUE_ID,
    category: "Malay heritage",
    pages: 1,
    saying: "Duduk elok-elok sikit! Depan orang tua tu!",
    title: "Bersimpuh atau Bersila: Adat Melayu, Agama atau Sekadar Persepsi?",
    dek: "Sejak bila cara duduk jadi ukuran sama ada seseorang itu tahu adab atau tidak?",
    author: "Nur Intan Syafiqah",
    pullQuote: "Kaki mungkin menunjukkan cara kita duduk, tetapi akhlak menunjukkan siapa diri kita.",
    excerpt: true,
    paragraphs: [
      "“Eh, duduk elok-elok sikit! Depan orang tua tu!” Pernah kena tegur macam ni masa raya atau kenduri? Baru nak duduk selesa, tiba-tiba ada yang pandang semacam sebab kaki tak dilipat seperti yang diharapkan. Tapi sejak bila cara duduk jadi ukuran sama ada seseorang itu tahu adab atau tidak?",
    ],
  },
  {
    id: "jangan-duduk-atas-bantal",
    issueId: MOCK_ISSUE_ID,
    category: "Malay heritage",
    pages: 1,
    saying: "Jangan duduk atas bantal! Nanti tumbuh bisul!",
    title: "Jangan Duduk Atas Bantal! Nanti Tumbuh Bisul!",
    dek: "Di sebalik larangan kecil ini terdapat unsur didikan, kebersihan, kesopanan dan hubungan antara generasi.",
    author: "Qintara Aisyah Muthia Adya",
    excerpt: true,
    paragraphs: [
      "“Jangan duduk atas bantal! Nanti tumbuh bisul!” “Kenapa pula? Bukankah bantal itu lembut dan selesa?”",
      "Ia kedengaran seperti satu amaran biasa yang sering diulang oleh ibu bapa atau nenek pada zaman kanak-kanak. Walaupun tanpa penjelasan terperinci, kepercayaan ini begitu terkenal sehingga masih diingati oleh generasi hari ini. Namun, pernahkah kita berfikir mengapa perbuatan semudah duduk di atas bantal dikaitkan dengan masalah kesihatan?",
    ],
  },
  {
    id: "langkah-bendul",
    issueId: MOCK_ISSUE_ID,
    category: "Malay heritage",
    pages: 2,
    saying: "Adik tak boleh kahwin dulu sebelum kakak.",
    title: "Restu yang Terbelah: Membongkar Dilema Langkah Bendul Antara Tekanan Sosial dan Kebebasan Memilih",
    dek: "Warisan budaya, atau tekanan sosial yang membataskan kebebasan seseorang?",
    author: "Nurul Fathia Mumtaz",
    pullQuote: "Restu seharusnya menjadi jambatan yang menghubungkan kasih sayang, bukannya tembok yang memisahkan kebahagiaan adik-beradik.",
    excerpt: true,
    paragraphs: [
      "“Adik sudah bertemu jodoh, tetapi kakak masih menunggu. Sampai bila kebahagiaan perlu ditangguhkan demi menjaga adat?”",
      "Mengapa urutan perkahwinan begitu sensitif dalam sesetengah keluarga Melayu? Adakah Langkah Bendul sekadar warisan budaya atau sebenarnya menjadi tekanan sosial yang membataskan kebebasan seseorang?",
    ],
  },
  {
    id: "sapu-malam-rezeki-lari",
    issueId: MOCK_ISSUE_ID,
    category: "Malay heritage",
    pages: 1,
    saying: "Jangan sapu rumah malam-malam, nanti rezeki hilang!",
    title: "Sapu Sampah di Waktu Malam, Rezeki Lari?",
    dek: "Sekadar pantang larang atau ada kisah di sebaliknya?",
    author: "Norazurin",
    excerpt: true,
    paragraphs: [
      "“Sreeeek... sreeeek...” Bunyi penyapu memecah kesunyian malam. Tiba-tiba satu teguran kedengaran, “Jangan sapu rumah malam-malam, nanti rezeki hilang!”",
      "Pantang larang ini tidak asing dalam masyarakat Melayu. Namun, benarkah menyapu malam boleh menghilangkan rezeki?",
    ],
  },
  {
    id: "jangan-menyanyi-di-dapur",
    issueId: MOCK_ISSUE_ID,
    category: "Malay heritage",
    pages: 2,
    saying: "Jangan menyanyi di dapur, nanti berkahwin dengan lelaki tua.",
    title: "Jangan Menyanyi di Dapur, Nanti Bersuami Tua!",
    dek: "Mitos lama atau nasihat yang tersembunyi?",
    author: "Nur Syahirah",
    excerpt: true,
    paragraphs: [
      "Pernahkah anda menyanyi di dapur sambil membantu ibu memasak, lalu ditegur, “Jangan menyanyi di dapur, nanti berkahwin dengan lelaki tua”? Ungkapan ini mungkin kedengaran lucu, tetapi tidak asing bagi mereka yang membesar dengan pantang larang tradisional.",
      "Persoalannya, mengapa menyanyi di dapur dikaitkan dengan soal jodoh? Adakah ia sekadar mitos atau sebenarnya menyimpan nasihat orang lama?",
    ],
  },
  {
    id: "dah-senja-masuk-rumah",
    issueId: MOCK_ISSUE_ID,
    category: "Malay heritage",
    pages: 1,
    saying: "Dah senja ni, masuk rumah!",
    title: "Dah Senja, Masuk Rumah! Mitos Lama atau Nasihat Penuh Makna?",
    dek: "Mengapa ibu bapa sering melarang anak-anak keluar ketika senja?",
    author: "Nurul A’inaa Afifah",
    excerpt: true,
    paragraphs: [
      "“Dah senja ni, masuk rumah!” Ungkapan ini pastinya dekat dengan zaman kanak-kanak kita. Namun, mengapa ibu bapa sering melarang anak-anak keluar ketika senja? Adakah ia sekadar mitos atau sebenarnya demi keselamatan?",
    ],
  },
  {
    id: "bila-seks-jadi-tabu",
    issueId: MOCK_ISSUE_ID,
    category: "Malay heritage",
    pages: 1,
    saying: "Benda macam tu tak elok ditanya.",
    title: "Bila Seks Jadi Tabu, Siapa yang Mengajar Kita",
    dek: "Bila anak-anak takut bertanya di rumah, mereka tetap akan mencari jawapan di tempat lain.",
    author: "Noralbaina",
    excerpt: true,
    paragraphs: [
      "Nak tanya tentang seks, tapi malu kalau mak ayah salah faham? Bagi sesetengah remaja, persoalan tentang tubuh badan dan perubahan diri bukan mudah dibawa berbual di rumah. Akhirnya, telefon jadi tempat bertanya. Tapi kalau jawapan di internet tak semuanya betul, siapa sebenarnya patut membimbing mereka?",
    ],
  },
  {
    id: "pantang-44-hari",
    issueId: MOCK_ISSUE_ID,
    category: "Malay heritage",
    pages: 2,
    saying: "Jangan makan sembarangan, nanti luka lambat sembuh!",
    title: "Pantang 44 Hari: Salah Makan, Luka Lambat Sembuh?",
    dek: "Telur, makanan laut, timun: perlukah semuanya dijauhkan selepas bersalin?",
    author: "Wan Nur Aleeya",
    pullQuote: "43 daripada 80 ibu Melayu mengelak makan kicap kerana bimbang luka lambat sembuh.",
    excerpt: true,
    paragraphs: [
      "“Jangan makan sembarangan, nanti luka lambat sembuh!” Pernah dengar pesanan macam ni? Bagi ibu yang baru lepas bersalin, memilih lauk pun kadang-kadang boleh jadi pening kepala. Telur dikatakan buat luka gatal, makanan laut dianggap berbisa, timun pula disebut ‘sejuk’. Ada juga makanan yang dikhuatiri menyebabkan bentan. Tapi betulkah semua makanan ini perlu dijauhkan, atau ada khasiat yang sebenarnya membantu tubuh pulih?",
    ],
  },
  {
    id: "orang-tua-makan-dahulu",
    issueId: MOCK_ISSUE_ID,
    category: "Chinese heritage",
    pages: 2,
    saying: "Tunggu orang tua angkat penyepit dulu.",
    title: "Mengapa Orang yang Lebih Tua Makan Dahulu dalam Hidangan Keluarga Cina?",
    dek: "Satu peraturan meja makan yang kelihatan mudah tetapi jarang diabaikan.",
    author: "Chen Jiawen",
    pullQuote: "Penyepit boleh diambil dan diletakkan, tetapi rasa hormat dan kasih sayang antara ahli keluarga ialah bahagian paling bermakna dalam tradisi ini.",
    excerpt: true,
    paragraphs: [
      "Dalam hidangan makan malam keluarga Cina, ada satu peraturan yang kelihatan mudah tetapi jarang diabaikan: selagi orang yang lebih tua belum menggerakkan penyepit mereka, golongan muda biasanya tidak boleh makan dahulu. Walaupun meja dipenuhi hidangan kegemaran mereka, anak muda sering menunggu dengan sabar sehingga orang yang lebih tua mengambil penyepit dan yang lain mula makan.",
    ],
  },
  {
    id: "angka-4",
    issueId: MOCK_ISSUE_ID,
    category: "Chinese heritage",
    pages: 1,
    saying: "Elakkan nombor 4.",
    title: "Angka 4: Mengapa Sebuah Nombor Boleh Membawa Ketakutan?",
    dek: "Butang tingkat empat yang tidak wujud, dan kisah di sebaliknya.",
    author: "Meor Muhammad Wazien",
    excerpt: true,
    paragraphs: [
      "Bayangkan anda menaiki lif sebuah pangsapuri mewah. Anda menekan butang tingkat empat, tetapi butang itu tidak wujud. Selepas tingkat tiga, terus tertera tingkat lima. Situasi ini bukan disebabkan kesilapan pembinaan, sebaliknya berkait dengan kepercayaan sesetengah masyarakat Cina yang menganggap angka 4 sebagai simbol kematian.",
    ],
  },
  {
    id: "tangisan-tahun-baharu-cina",
    issueId: MOCK_ISSUE_ID,
    category: "Chinese heritage",
    pages: 2,
    saying: "Jangan menangis pada hari pertama Tahun Baharu Cina.",
    title: "Tangisan Si Kecil di Tahun Baharu Cina, Pembawa Nasib Malang?",
    dek: "Mengapa tangisan yang begitu kecil dikaitkan dengan nasib sebuah keluarga?",
    author: "Murni Fitriah",
    excerpt: true,
    paragraphs: [
      "Bagi sesetengah keluarga Cina, tangisan seorang kanak-kanak pada hari pertama Tahun Baharu Cina bukan sekadar luahan emosi. Setitis air mata mampu mengubah nasib malang sepanjang tahun. Namun, mengapakah tangisan yang begitu kecil dikaitkan dengan nasib sebuah keluarga?",
    ],
  },
  {
    id: "kematian-bukan-pengakhiran",
    issueId: MOCK_ISSUE_ID,
    category: "Chinese heritage",
    pages: 1,
    saying: "Jangan bercakap tentang kematian.",
    title: "Kematian Bukanlah Pengakhiran",
    dek: "Pantang larang kematian dan adat berkabung dalam budaya Cina.",
    author: "Nurirdina Sufilieya",
    excerpt: true,
    paragraphs: [
      "Di sebalik colok, bunga putih dan tradisi turun-temurun, terdapat perbualan yang sukar sekali dilakukan oleh orang ramai iaitu kematian, kehilangan dan kepercayaan yang menghubungkan mereka yang masih hidup dengan yang telah meninggal dunia.",
    ],
  },
  {
    id: "hadiah-jam-tangan",
    issueId: MOCK_ISSUE_ID,
    category: "Chinese heritage",
    pages: 2,
    saying: "Jangan hadiahkan jam.",
    title: "Hadiah atau Petanda Maut? Anatomi di Sebalik Pantang Larang Pemberian Jam Tangan",
    dek: "Jam yang melambangkan hubungan antara masa, kehidupan dan kepercayaan terhadap kematian.",
    author: "Nureen Balqis",
    excerpt: true,
    paragraphs: [
      "Pemberian jam tangan dianggap kurang sesuai dalam sesetengah tradisi masyarakat Cina kerana dikaitkan dengan simbol kematian berdasarkan persamaan sebutan dalam bahasa Mandarin. Kepercayaan ini menunjukkan bagaimana bahasa dan budaya mempengaruhi pemilihan serta makna sesuatu hadiah.",
    ],
  },
  {
    id: "sebulan-tanpa-mandi",
    issueId: MOCK_ISSUE_ID,
    category: "Chinese heritage",
    pages: 1,
    saying: "Jangan mandi dahulu! Badan masih lemah. Nanti masuk angin!",
    title: "Sebulan Tanpa Mandi? Rahsia Ibu Cina Selepas Bersalin",
    dek: "Sejauh mana pantang larang ini melindungi kesihatan ibu?",
    author: "Fazira Aleya",
    excerpt: true,
    paragraphs: [
      "“Jangan mandi dahulu! Badan masih lemah. Nanti masuk angin!” Bagi sesetengah keluarga Cina, nasihat ini bukan sekadar pesanan biasa, tetapi sebahagian daripada warisan yang diperturunkan sejak turun-temurun. Amalan ini dikenali sebagai Zuo Yue Zi (坐月子), iaitu tradisi berpantang selepas bersalin yang lazimnya berlangsung selama 30 hari atau lebih.",
    ],
  },
  {
    id: "cermin-menghadap-katil",
    issueId: MOCK_ISSUE_ID,
    category: "Chinese heritage",
    pages: 2,
    saying: "Jangan letak cermin menghadap katil.",
    title: "Misteri Feng Shui di Sebalik Cermin yang Menghadap Katil",
    dek: "Pantang larang yang diwarisi turun-temurun, dan apa kata sains.",
    author: "Noor Nasrin",
    excerpt: true,
    paragraphs: [
      "Pernahkah anda terjaga pada tengah malam lalu terkejut melihat bayangan sendiri di cermin? Situasi ini mungkin kelihatan biasa, tetapi bagi sesetengah masyarakat Cina, meletakkan cermin menghadap katil merupakan pantang larang yang diwarisi turun-temurun.",
    ],
  },
  {
    id: "terpijak-kaki-sentuh-kepala",
    issueId: MOCK_ISSUE_ID,
    category: "Indian heritage",
    pages: 2,
    saying: "Terpijak kaki? Sentuh, kemudian bawa tangan ke mata.",
    title: "Terpijak Kaki, Sentuh Kepala: Apa Makna di Sebalik Adab Ini?",
    dek: "Sesuatu yang kecil bagi satu masyarakat boleh membawa makna besar bagi masyarakat lain.",
    author: "Muhammad Daniel Hawazim",
    excerpt: true,
    paragraphs: [
      "Pernah tak anda duduk bersama rakan anda yang berbangsa India dan tanpa sengaja anda terpijak kaki mereka, dan anda meminta maaf. Namun, pernahkah anda melihat seseorang daripada bangsa India sendiri yang menyentuh kaki sebelum membawa tangannya ke bahagian mata atau kepala apabila terpijak kaki seseorang?",
    ],
  },
  {
    id: "lipat-daun-pisang",
    issueId: MOCK_ISSUE_ID,
    category: "Indian heritage",
    pages: 1,
    saying: "Lipat daun pisang ke arah diri selepas makan.",
    title: "Lipat Daun Pisang, Jaga Adab",
    dek: "Adakah cara yang betul untuk melipat daun pisang sebelum meninggalkan meja?",
    author: "Deffin",
    excerpt: true,
    paragraphs: [
      "Pernahkah anda selesai makan nasi daun pisang dan tertanya-tanya sama ada ada cara yang betul untuk melipat daun pisang sebelum meninggalkan meja? Bagi sesetengah orang, melipat daun mungkin kelihatan seperti tindakan mudah untuk membersihkan ruang makan.",
    ],
  },
  {
    id: "jathagam",
    issueId: MOCK_ISSUE_ID,
    category: "Indian heritage",
    pages: 2,
    saying: "Jathagam mesti serasi sebelum berkahwin.",
    title: "Cinta Melawan Tradisi? Apabila Jathagam Menentukan Pilihan Hati",
    dek: "Apa yang terjadi jika pasangan yang saling mencintai tidak mendapat restu kerana carta kelahiran?",
    author: "Muhammad Alif Ramadan",
    excerpt: true,
    paragraphs: [
      "Bayangkan dua orang yang telah lama menjalin hubungan, saling memahami, berhasrat untuk hidup bersama, membina keluarga serta merancang masa depan sebagai suami isteri. Namun, timbul satu persoalan yang mungkin tidak pernah mereka fikirkan sebelum ini. Adakah Jathagam mereka mempunyai keserasian?",
    ],
  },
  {
    id: "warisan-tradisi",
    issueId: MOCK_ISSUE_ID,
    category: "Indian heritage",
    pages: 1,
    saying: "Ikut pilihan keluarga.",
    title: "Warisan Tradisi, Pengorbanan Generasi",
    dek: "Apabila adat dan maruah keluarga menjadi keutamaan, adakah kebahagiaan individu masih mempunyai tempat?",
    author: "Nur Ezatul Masida",
    excerpt: true,
    paragraphs: [
      "Dalam masyarakat India, tradisi dan adat resam merupakan sebahagian daripada warisan yang membentuk identiti sesebuah keluarga. Daripada cara menyambut kelahiran, memilih pasangan hidup, melangsungkan perkahwinan sehinggalah kepada amalan selepas kematian, setiap peringkat kehidupan mempunyai nilai dan kepercayaan tersendiri.",
    ],
  },
  {
    id: "benda-jatuh-petanda-buruk",
    issueId: MOCK_ISSUE_ID,
    category: "Indian heritage",
    pages: 1,
    saying: "Gambar jatuh, cermin pecah: petanda buruk.",
    title: "Bila Benda Jatuh, Adakah Sesuatu yang Buruk Bakal Berlaku?",
    dek: "Benarkah bingkai gambar yang terjatuh atau cermin yang pecah membawa alamat buruk?",
    author: "Pravin Paul",
    excerpt: true,
    paragraphs: [
      "Benarkah bingkai gambar yang terjatuh atau cermin yang pecah membawa alamat buruk? Bagi sesetengah keluarga India, kejadian kecil ini bukan sekadar kemalangan, tetapi mempunyai makna tersirat yang diwarisi sejak turun-temurun.",
    ],
  },
  {
    id: "gerhana-ibu-mengandung",
    issueId: MOCK_ISSUE_ID,
    category: "Indian heritage",
    pages: 2,
    saying: "Masa gerhana, ibu mengandung jangan keluar rumah.",
    title: "Saat Gerhana Berlaku, Ibu Mengandung Dilarang Keluar. Mengapa?",
    dek: "Legenda Rahu dan Ketu, dan apa kata sains.",
    author: "Sanjheev",
    excerpt: true,
    paragraphs: [
      "Langsir ditarik rapat. Pintu dikunci. Sebilah pisau disorok jauh ke dalam laci. Di luar, langit petang beransur gelap menandakan bulan sedang menutupi matahari. Di dalam rumah, seorang wanita mengandung tujuh bulan hanya duduk diam sambil menggenggam manik doa dan menyebut nama dewa.",
    ],
  },
  {
    id: "mata-jahat",
    issueId: MOCK_ISSUE_ID,
    category: "Indian heritage",
    pages: 1,
    saying: "Calit titik hitam di dahi bayi.",
    title: "Mata Jahat: Bila Pandangan Membawa Padah",
    dek: "Pujian biasanya tanda penghargaan. Kepercayaan Kan Drishti melihatnya dari sudut berbeza.",
    author: "Aisyah Humaira",
    excerpt: true,
    paragraphs: [
      "Anda pasti pernah melihat titik hitam pada dahi orang berbangsa India termasuk bayi? Mungkin anda menganggap itu hanya sebahagian daripada budaya mereka sahaja namun sebenarnya ia mempunyai makna yang lebih mendalam daripada itu. Tanda tersebut sebenarnya bertujuan untuk melindungi seseorang daripada sesuatu yang tidak dapat dilihat dengan mata kasar.",
    ],
  },
  {
    id: "pantang-ibu-lepas-bersalin",
    issueId: MOCK_ISSUE_ID,
    category: "Indian heritage",
    pages: 2,
    saying: "Jangan pijak lantai sejuk, jangan makan buah “sejuk”, jangan keluar rumah.",
    title: "Selepas Bersalin, Banyak Pantang Perlu Dijaga. Apa yang Sebenarnya Berlaku dalam Keluarga India?",
    dek: "Pantang yang diterangkan akan diwarisi; pantang yang hanya diperintah mungkin ditinggalkan.",
    author: "Jeron Raj",
    excerpt: true,
    paragraphs: [
      "Bayangkan seorang ibu pada hari ketiga selepas bersalin. Badannya letih, tubuhnya masih sakit, dan bayinya baru belajar menyusu. Tetapi yang paling kuat bergema dalam kepalanya ialah senarai larangan yang diulang setiap hari: jangan berjalan di atas lantai sejuk, jangan makan buah yang “sejuk”, jangan keluar rumah, dan hanya boleh mandi dengan air suam yang dicampur daun neem.",
    ],
  },
  {
    id: "potong-kuku-waktu-malam",
    issueId: MOCK_ISSUE_ID,
    category: "Indian heritage",
    pages: 1,
    saying: "Jangan potong kuku waktu malam! Nanti bawa nasib malang!",
    title: "Makna Tersembunyi di Sebalik Tradisi Tidak Memotong Kuku pada Waktu Malam",
    dek: "Kadangkala, amaran lama menyembunyikan pengajaran praktikal daripada masa lalu.",
    author: "Zi Ting Ting",
    excerpt: true,
    paragraphs: [
      "Pernahkah ibu bapa anda melarang anda memotong kuku pada waktu malam? Mungkin anda hanya duduk selesa di rumah, bersedia memotong kuku sebelum tidur, apabila tiba-tiba seseorang menjerit, “Jangan potong kuku waktu malam! Nanti bawa nasib malang!” Kedengaran biasa? Bagi sesetengah keluarga India, ini bukan sekadar amaran yang pelik. Ia merupakan kepercayaan tradisional yang diwarisi dari satu generasi ke generasi yang lain.",
    ],
  },
  {
    id: "jendela-nagoro",
    issueId: MOCK_ISSUE_ID,
    category: "Jendela Loka",
    pages: 2,
    saying: "Jepun · China",
    title: "Nagoro: Kampung yang Lebih Banyak Patung dari Manusia",
    dek: "Juga: Tujia, air mata sebelum melangkah ke alam perkahwinan.",
    author: "Aisyah",
    excerpt: true,
    paragraphs: [
      "Bayangkan anda berjalan di sebuah perkampungan yang kelihatan seperti dihuni ramai penduduk. Ada yang sedang menunggu bas, berkebun dan duduk di dalam bilik darjah. Namun, apabila diperhatikan dengan lebih dekat, tiada seorang pun daripada mereka bergerak atau bersuara. Itulah keunikan Nagoro, sebuah perkampungan terpencil yang terletak di Lembah Iya, Pulau Shikoku, Jepun.",
    ],
  },
  {
    id: "jendela-famadihana",
    issueId: MOCK_ISSUE_ID,
    category: "Jendela Loka",
    pages: 2,
    saying: "Madagascar · Jepun",
    title: "Madagascar: Menari Bersama Si Mati – Kisah di Sebalik Famadihana",
    dek: "Juga: Jepun, mengapa kepala tidak boleh menghala ke utara?",
    author: "Jeron Raj",
    excerpt: true,
    paragraphs: [
      "Bagi kebanyakan masyarakat, menyentuh jenazah yang sudah dikebumikan ialah perkara yang tidak terfikir untuk dilakukan. Tetapi di dataran tinggi tengah Madagascar, masyarakat Merina dan Betsileo melakukan sebaliknya melalui satu upacara yang dikenali sebagai famadihana, atau “pusingan tulang”.",
    ],
  },
  {
    id: "jendela-gerewol",
    issueId: MOCK_ISSUE_ID,
    category: "Jendela Loka",
    pages: 2,
    saying: "Niger · Indonesia",
    title: "Niger: Lelaki Berhias, Wanita Memilih — Tradisi Gerewol",
    dek: "Juga: Indonesia, ritual mistik sinden Jawa.",
    author: "Aleeya",
    excerpt: true,
    paragraphs: [
      "Bayangkan sebuah pertandingan kecantikan, tetapi pesertanya bukan wanita, sebaliknya lelaki! Inilah keunikan Festival Gerewol yang diamalkan oleh masyarakat Wodaabe di Niger, Afrika Barat.",
    ],
  },
  {
    id: "jendela-jambatan-akar",
    issueId: MOCK_ISSUE_ID,
    category: "Jendela Loka",
    pages: 2,
    saying: "India · Brazil",
    title: "India: Jambatan yang Tumbuh daripada Akar Pokok",
    dek: "Juga: Brazil, semut peluru dan ujian keberanian.",
    author: "Nasrin",
    excerpt: true,
    paragraphs: [
      "Pernahkah terfikir bahawa akar pokok mampu menjadi sebuah jambatan yang boleh dilalui manusia? Di Meghalaya, India, masyarakat Khasi memiliki keunikan luar biasa yang dikenali sebagai Living Root Bridges.",
    ],
  },
  {
    id: "jendela-12-anggur",
    issueId: MOCK_ISSUE_ID,
    category: "Jendela Loka",
    pages: 2,
    saying: "Sepanyol · Turkiye",
    title: "Rahsia 12 Biji Anggur di Tengah Malam",
    dek: "Juga: Turkiye, mengapa mata biru sentiasa mengawasi?",
    author: "Fazira",
    excerpt: true,
    paragraphs: [
      "Di Sepanyol, detik menjelang tahun baharu bukan sekadar disambut bunga api dan sorakan, malah turut diserikan dengan satu tradisi unik yang dikenali sebagai Las Doce Uvas de la Suerte atau 12 biji anggur bertuah.",
    ],
  },
  {
    id: "jendela-piring-bibir",
    issueId: MOCK_ISSUE_ID,
    category: "Jendela Loka",
    pages: 2,
    saying: "Ethiopia · China",
    title: "Ethiopia: Demi Identiti dan Kecantikan – Kisah di Sebalik Piring Bibir",
    dek: "Juga: Beauty in Chains, derita di sebalik kaki kecil wanita China.",
    author: "Irdina",
    excerpt: true,
    paragraphs: [
      "Di Ethiopia, khususnya dalam komuniti etnik Mursi di Lembah Omo, terdapat satu tradisi unik yang dikenali sebagai lip plate atau piring bibir. Amalan ini menjadi simbol identiti budaya dan kecantikan wanita Mursi.",
    ],
  },
];

const WORDS_PER_MINUTE = 200;

export function readingMinutes(s: Story) {
  if (s.excerpt && s.pages) return s.pages * 2;
  const words = s.paragraphs.join(' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function storiesFor(issueId: string) {
  return STORIES.filter((s) => s.issueId === issueId);
}

export function storyById(id: string | undefined) {
  return STORIES.find((s) => s.id === id);
}
