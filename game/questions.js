// MISTIK ATAU LOGIK? Kandungan permainan.
//
// ✏️  CARA KEMASKINI
//   • Setiap kad diambil daripada artikel SIRAT (folder "ARTICLE MAGAZINE INKSPIRE").
//   • `jawapan` ialah senarai jawapan yang diterima: 'mistik', 'logik' atau 'adab'.
//     Letak lebih daripada satu jika artikel menyokong kedua-duanya.
//   • `sebalik` ialah penjelasan ringkas yang ditunjuk selepas pemain menjawab.
//   • Tambah kad baharu dengan menyalin satu entri. Permainan memilih kad secara rawak.

window.PANTANG = [
  // ── MELAYU ─────────────────────────────────────────────
  {
    budaya: 'Melayu', kategori: 'Kepercayaan dan Budaya',
    pantang: 'Jangan sapu rumah malam-malam, nanti rezeki lari!',
    jawapan: ['logik'],
    sebalik: 'Dahulu rumah hanya diterangi pelita. Dalam cahaya malap, syiling dan barang berharga mudah tersapu bersama sampah.',
    artikel: 'Sapu Sampah di Waktu Malam, Rezeki Lari?', penulis: 'Norazurin',
  },
  {
    budaya: 'Melayu', kategori: 'Kepercayaan dan Budaya',
    pantang: 'Jangan menyanyi di dapur, nanti dapat suami tua!',
    jawapan: ['logik'],
    sebalik: 'Jodoh tidak ditentukan oleh nyanyian. Tetapi dapur penuh dengan pisau, api dan minyak panas, jadi pesanan ini mengingatkan kita supaya fokus ketika memasak.',
    artikel: 'Jangan Menyanyi di Dapur, Nanti Bersuami Tua!', penulis: 'Nur Syahirah',
  },
  {
    budaya: 'Melayu', kategori: 'Kepercayaan dan Budaya',
    pantang: 'Dah senja, masuk rumah!',
    jawapan: ['logik'],
    sebalik: 'Dahulu tiada lampu jalan. Selepas matahari terbenam, kanak-kanak sukar dilihat oleh pemandu. Pesanan ini tanda kasih sayang demi keselamatan.',
    artikel: 'Dah Senja, Masuk Rumah!', penulis: "Nurul A'inaa Afifah",
  },
  {
    budaya: 'Melayu', kategori: 'Adab dan Tingkah Laku',
    pantang: 'Jangan bersiul dalam rumah, nanti ular masuk!',
    jawapan: ['mistik', 'adab'],
    sebalik: 'Tiada bukti siulan memanggil ular. Ular datang kerana semak, makanan dan tempat berlindung. Pantang ini sebenarnya cara mudah mengajar anak supaya tidak bising dalam rumah.',
    artikel: 'Jangan Bersiul dalam Rumah, Ular Mungkin Menanti', penulis: 'Nurul Izzah',
  },
  {
    budaya: 'Melayu', kategori: 'Adab dan Tingkah Laku',
    pantang: 'Duduk elok-elok! Bersimpuh depan orang tua.',
    jawapan: ['adab'],
    sebalik: 'Surah Luqman ayat 18 dan 19 mengajar rendah hati, bukan cara duduk tertentu. Bersimpuh dan bersila ialah cara budaya Melayu menunjukkan hormat.',
    artikel: 'Bersimpuh atau Bersila: Adat Melayu, Agama atau Sekadar Persepsi?', penulis: 'Nur Intan Syafiqah',
  },
  {
    budaya: 'Melayu', kategori: 'Kesihatan dan Keselamatan',
    pantang: 'Ibu berpantang jangan makan telur, nanti luka gatal.',
    jawapan: ['mistik'],
    sebalik: 'Telur ialah sumber protein yang membantu tubuh membaiki tisu. Panduan KKM menyenaraikan ayam, telur dan ikan sebagai pilihan protein selepas bersalin.',
    artikel: 'Pantang 44 Hari: Salah Makan, Luka Lambat Sembuh?', penulis: 'Wan Nur Aleeya',
  },
  {
    budaya: 'Melayu', kategori: 'Keluarga dan Perhubungan',
    pantang: 'Adik nak kahwin dulu? Kena beri hadiah pelangkah kepada kakak.',
    jawapan: ['adab'],
    sebalik: 'Langkah Bendul ialah adat keluarga. Hadiah pelangkah sepatutnya tanda penghargaan, bukan alat untuk memaksa atau membeli persetujuan.',
    artikel: 'Restu yang Terbelah: Membongkar Dilema Langkah Bendul', penulis: 'Nurul Fathia Mumtaz',
  },

  // ── CINA ───────────────────────────────────────────────
  {
    budaya: 'Cina', kategori: 'Keluarga dan Perhubungan',
    pantang: 'Elakkan nombor 4. Ia membawa maut!',
    jawapan: ['mistik'],
    sebalik: 'Dalam Mandarin, 四 (sì, empat) hampir sama bunyinya dengan 死 (sǐ, mati). Ini homofon. Sebab itu sesetengah bangunan tiada tingkat 4, dan angka 8 pula digemari.',
    artikel: 'Angka 4: Mengapa Sebuah Nombor Boleh Membawa Ketakutan?', penulis: 'Meor Muhammad Wazien',
  },
  {
    budaya: 'Cina', kategori: 'Kepercayaan dan Budaya',
    pantang: 'Jangan hadiahkan jam, itu petanda maut!',
    jawapan: ['mistik'],
    sebalik: '送钟 (beri jam) dan 送终 (penghujung hayat) disebut sama: sòng zhōng. Ada penerima membayar RM1 atau RM2 supaya jam dikira dibeli, bukan hadiah.',
    artikel: 'Hadiah atau Petanda Maut? Anatomi di Sebalik Pantang Larang Pemberian Jam Tangan', penulis: 'Nureen Balqis',
  },
  {
    budaya: 'Cina', kategori: 'Keluarga dan Perhubungan',
    pantang: 'Jangan biar budak menangis pada hari pertama Tahun Baharu Cina, nanti malang setahun.',
    jawapan: ['mistik'],
    sebalik: 'Tangisan ialah cara kanak-kanak memberitahu mereka lapar, mengantuk atau penat dengan suasana bising. Pantang ini simbol harapan agar tahun bermula dengan harmoni.',
    artikel: 'Tangisan Si Kecil di Tahun Baharu Cina, Pembawa Nasib Malang?', penulis: 'Murni Fitriah',
  },
  {
    budaya: 'Cina', kategori: 'Adab dan Tingkah Laku',
    pantang: 'Tunggu orang tua angkat penyepit dulu, baru boleh makan.',
    jawapan: ['adab'],
    sebalik: 'Membiarkan warga tua mula makan dahulu ialah lambang hormat dalam budaya Cina. Yang penting ialah nilai hormat itu, bukan rasa takut ditegur.',
    artikel: 'Mengapa Orang yang Lebih Tua Makan Dahulu dalam Hidangan Keluarga Cina?', penulis: 'Chen Jiawen',
  },
  {
    budaya: 'Cina', kategori: 'Kesihatan dan Keselamatan',
    pantang: 'Jangan letak cermin menghadap katil.',
    jawapan: ['mistik'],
    sebalik: 'Feng shui percaya cermin memantulkan tenaga (qi). Dari sudut sains, cermin hanya memantulkan cahaya, walaupun bayang sendiri dalam gelap boleh membuat kita terkejut.',
    artikel: 'Misteri Feng Shui di Sebalik Cermin yang Menghadap Katil', penulis: 'Noor Nasrin',
  },
  {
    budaya: 'Cina', kategori: 'Kesihatan dan Keselamatan',
    pantang: 'Lepas bersalin, jangan mandi sebulan, nanti masuk angin!',
    jawapan: ['mistik'],
    sebalik: 'Ini sebahagian tradisi Zuo Yue Zi (坐月子). Perubatan moden tidak melarang mandi. Kebersihan diri malah mengurangkan risiko jangkitan pada luka bersalin.',
    artikel: 'Sebulan Tanpa Mandi? Rahsia Ibu Cina Selepas Bersalin', penulis: 'Fazira Aleya',
  },
  {
    budaya: 'Cina', kategori: 'Kepercayaan dan Budaya',
    pantang: 'Ketika Qingming, sekeluarga pergi membersihkan kubur nenek moyang.',
    jawapan: ['adab'],
    sebalik: 'Qingming atau Hari Menyapu Kubur ialah tanda hormat kepada nenek moyang. Kenangan dan kasih sayang terus hidup dalam ingatan keluarga.',
    artikel: 'Kematian Bukanlah Pengakhiran', penulis: 'Nurirdina Sufilieya',
  },

  // ── INDIA ──────────────────────────────────────────────
  {
    budaya: 'India', kategori: 'Adab dan Tingkah Laku',
    pantang: 'Terpijak kaki orang? Sentuh kakinya, kemudian bawa tangan ke mata atau kepala.',
    jawapan: ['adab'],
    sebalik: 'Dalam tradisi Hindu, ini tanda memohon maaf dan rendah hati. Kepala pula dianggap istimewa, jadi menyentuhnya tanpa izin kurang sopan.',
    artikel: 'Terpijak Kaki, Sentuh Kepala: Apa Makna di Sebalik Adab Ini?', penulis: 'Muhammad Daniel Hawazim',
  },
  {
    budaya: 'India', kategori: 'Adab dan Tingkah Laku',
    pantang: 'Habis makan nasi daun pisang, lipat daun ke arah diri sendiri.',
    jawapan: ['adab'],
    sebalik: 'Lipat ke arah diri bermaksud puas hati dan sesuai untuk majlis gembira. Lipat ke luar dikaitkan dengan pengebumian atau tidak berpuas hati.',
    artikel: 'Lipat Daun Pisang, Jaga Adab', penulis: 'Deffin',
  },
  {
    budaya: 'India', kategori: 'Kepercayaan dan Budaya',
    pantang: 'Gambar dewa terjatuh atau cermin pecah? Itu petanda buruk!',
    jawapan: ['mistik'],
    sebalik: 'Konsep Shagun (tuah) dan Ashagun (malang). Tiada bukti barang jatuh meramal nasib. Kita cenderung mengingati kejadian yang menyokong kepercayaan: bias pengesahan.',
    artikel: 'Bila Benda Jatuh, Adakah Sesuatu yang Buruk Bakal Berlaku?', penulis: 'Pravin Paul',
  },
  {
    budaya: 'India', kategori: 'Kepercayaan dan Budaya',
    pantang: 'Masa gerhana, ibu mengandung tak boleh keluar atau pegang pisau.',
    jawapan: ['mistik'],
    sebalik: 'Berasal daripada legenda Rahu dan Ketu. NASA menjelaskan gerhana hanyalah bayang bulan, dan matahari tidak menjadi lebih berbahaya. Bibir sumbing berkait dengan faktor genetik dan persekitaran.',
    artikel: 'Saat Gerhana Berlaku, Ibu Mengandung Dilarang Keluar. Mengapa?', penulis: 'Sanjheev',
  },
  {
    budaya: 'India', kategori: 'Kesihatan dan Keselamatan',
    pantang: 'Jangan potong kuku waktu malam!',
    jawapan: ['logik'],
    sebalik: 'Dahulu hanya ada lilin atau pelita. Dalam cahaya malap, kulit mudah terluka dan serpihan kuku sukar dilihat untuk dibersihkan.',
    artikel: 'Makna Tersembunyi di Sebalik Tradisi Tidak Memotong Kuku pada Waktu Malam', penulis: 'Zi Ting Ting',
  },
  {
    budaya: 'India', kategori: 'Kesihatan dan Keselamatan',
    pantang: 'Calit titik hitam di dahi bayi supaya tak kena mata jahat.',
    jawapan: ['mistik'],
    sebalik: 'Kan Drishti ialah kepercayaan bahawa pandangan iri hati membawa padah. Tiada bukti pandangan boleh menyebabkan sakit, tetapi amalan ini lahir daripada kasih sayang.',
    artikel: 'Mata Jahat: Bila Pandangan Membawa Padah', penulis: 'Aisyah Humaira',
  },
  {
    budaya: 'India', kategori: 'Kesihatan dan Keselamatan',
    pantang: 'Lepas bersalin, ibu mesti berehat. Biar keluarga jaga rumah dan bayi.',
    jawapan: ['logik'],
    sebalik: 'Rehat memberi ibu masa untuk pulih. Yang perlu diubah ialah budaya diam: ibu patut diberi ruang untuk bertanya "kenapa?".',
    artikel: 'Selepas Bersalin, Banyak Pantang Perlu Dijaga. Apa yang Sebenarnya Berlaku dalam Keluarga India?', penulis: 'Jeron Raj',
  },
];

// Pusingan 2: JENDELA LOKA. Teka dari negara mana tradisi ini berasal.
window.JENDELA = [
  { tradisi: 'Sebuah kampung dengan lebih 350 patung bersaiz manusia, tetapi hanya 26 penduduk.', negara: 'Jepun', nota: 'Nagoro, Pulau Shikoku. Ayano Tsukimi mula membuat patung menyerupai bapanya untuk menghalau burung.', penulis: 'Aisyah' },
  { tradisi: 'Bakal pengantin perempuan menangis bersama ibu dan neneknya sehingga sebulan sebelum hari perkahwinan.', negara: 'China', nota: 'Tradisi Kujia masyarakat Tujia. Dahulu anak perempuan belajar seni tangisan ini sejak umur 12 tahun.', penulis: 'Aisyah' },
  { tradisi: 'Wanita Mursi memakai piring tanah liat atau kayu pada bibir bawah sebagai lambang identiti dan kecantikan.', negara: 'Ethiopia', nota: 'Komuniti Mursi di Lembah Omo.', penulis: 'Irdina' },
  { tradisi: 'Setiap 5 hingga 7 tahun, keluarga membuka makam, membalut jasad nenek moyang dengan sutera baharu dan menari bersamanya.', negara: 'Madagascar', nota: 'Famadihana atau "pusingan tulang" masyarakat Merina dan Betsileo.', penulis: 'Jeron' },
  { tradisi: 'Jangan tidur dengan kepala menghala ke utara, kerana itu kedudukan jenazah.', negara: 'Jepun', nota: 'Kita-makura atau "bantal utara", berkait dengan adat pengebumian Buddha.', penulis: 'Jeron' },
  { tradisi: 'Lelaki bersolek dan menari dalam pertandingan kecantikan, manakala wanita menjadi juri.', negara: 'Niger', nota: 'Festival Gerewol masyarakat Wodaabe.', penulis: 'Aleeya' },
  { tradisi: 'Seorang penyanyi sinden diminta menari di hadapan makam selama 30 minit sebelum persembahan.', negara: 'Indonesia', nota: 'Pengalaman Niken Salindry di Pujon, Malang, diiringi gamelan.', penulis: 'Aleeya' },
  { tradisi: 'Makan 12 biji anggur, satu pada setiap dentangan jam tengah malam tahun baharu.', negara: 'Sepanyol', nota: 'Las Doce Uvas de la Suerte. Setiap biji melambangkan satu bulan.', penulis: 'Fazira' },
  { tradisi: 'Azimat mata biru digantung di pintu dan kenderaan untuk menangkis pandangan dengki.', negara: 'Turkiye', nota: 'Nazar Boncugu.', penulis: 'Fazira' },
  { tradisi: 'Jambatan hidup yang terbentuk daripada akar pokok, dibimbing selama 15 hingga 25 tahun.', negara: 'India', nota: 'Living Root Bridges masyarakat Khasi di Meghalaya.', penulis: 'Nasrin' },
  { tradisi: 'Pemuda menyarungkan tangan ke dalam sarung daun palma yang penuh semut peluru sebagai ujian kedewasaan.', negara: 'Brazil', nota: 'Ritual Tucandeira masyarakat Sateré-Mawé di Amazon. Sakitnya boleh berlarutan 24 jam.', penulis: 'Nasrin' },
];
