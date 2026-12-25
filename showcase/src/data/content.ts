import type { Bilingual, House, MerchId } from '../types';

export interface Beat {
  /** Story id. Also names the shadow texture and the short. */
  story: string;
  line: Bilingual;
}

export interface Chamber {
  house: House;
  beats: [Beat, Beat, Beat];
}

export const CHAMBERS: [Chamber, Chamber, Chamber] = [
  {
    house: 'malay',
    beats: [
      {
        story: 'm-bersiul',
        line: {
          ms: 'Baru separuh lagu, nenek sudah menjeling ke arah pintu.',
          en: 'Half a tune in, and grandmother is already looking at the door.',
        },
      },
      {
        story: 'm-sapu-malam',
        line: {
          ms: 'Penyapu disandarkan semula. Habuk boleh tunggu pagi.',
          en: 'The broom goes back against the wall. The dust can wait for morning.',
        },
      },
      {
        story: 'm-senja',
        line: {
          ms: 'Azan belum habis, selipar sudah berderet di tangga.',
          en: 'Before the azan ends, the slippers are lined up on the steps.',
        },
      },
    ],
  },
  {
    house: 'chinese',
    beats: [
      {
        story: 'c-angka-4',
        line: {
          ms: 'Butang lif melompat dari 3 ke 5. Tiada siapa bertanya.',
          en: 'The lift buttons jump from 3 to 5. Nobody asks why.',
        },
      },
      {
        story: 'c-jam-tangan',
        line: {
          ms: 'Kotaknya cantik. Yang menerima tetap mencari syiling seringgit.',
          en: 'The box is beautiful. The person opening it still looks for a one-ringgit coin.',
        },
      },
      {
        story: 'c-cermin',
        line: {
          ms: 'Pukul tiga pagi, sesuatu di hujung katil bergerak serentak dengan kita.',
          en: 'Three in the morning, and something at the foot of the bed moves when you do.',
        },
      },
    ],
  },
  {
    house: 'indian',
    beats: [
      {
        story: 'i-gerhana',
        line: {
          ms: 'Siang bertukar senja. Ibu mengandung dipanggil masuk dahulu.',
          en: 'Day turns to dusk. The expectant mother is called inside first.',
        },
      },
      {
        story: 'i-daun-pisang',
        line: {
          ms: 'Nasi sudah habis. Satu lipatan lagi sebelum bangun.',
          en: 'The rice is finished. One more fold before you leave the table.',
        },
      },
      {
        story: 'i-mata-jahat',
        line: {
          ms: '“Comelnya dia.” Ibunya senyum, lalu menyentuh titik hitam di dahi.',
          en: '“What a lovely baby.” The mother smiles, and touches the black dot on the forehead.',
        },
      },
    ],
  },
];

export const HOUSES: Record<House, Bilingual> = {
  malay: { ms: 'Nukilan Melayu', en: 'Malay Chronicles' },
  chinese: { ms: 'Nukilan Cina', en: 'Chinese Chronicles' },
  indian: { ms: 'Nukilan India', en: 'Indian Chronicles' },
};

/** Spreads bound into the 3D magazine, as printed page numbers and the story they open. */
export const SPREADS: { pages: [number, number]; story: string }[] = [
  { pages: [8, 9], story: 'm-bersiul' },
  { pages: [16, 17], story: 'm-langkah-bendul' },
  { pages: [30, 31], story: 'c-makan-dahulu' },
  { pages: [38, 39], story: 'c-jam-tangan' },
  { pages: [56, 57], story: 'i-gerhana' },
];

export interface Merch {
  id: MerchId;
  name: Bilingual;
  text: Bilingual;
  price: string;
  image: string;
}

export const MERCH: Merch[] = [
  {
    id: 'diary',
    name: { ms: 'Diari SIRAT', en: 'The SIRAT Journal' },
    text: {
      ms: 'Catatan peribadi berkulit keras dengan kemasan kerajang emas rama-rama. Dicipta untuk menyimpan rahsia, mimpi, dan pantang larang yang hanya berani anda luahkan di atas kertas.',
      en: 'A clothbound hardcover journal stamped with our antique gold moth emblem—crafted to hold the quiet confessions, midnight thoughts, and unspoken superstitions you only dare trust to paper.',
    },
    price: 'RM39.90',
    image: 'img/journal.webp',
  },
  {
    id: 'candle',
    name: { ms: 'Lilin Aromaterapi SIRAT', en: 'The SIRAT Scented Candle' },
    text: {
      ms: 'Aroma hangat kayu cendana, kemenyan halus, dan rempah malam yang membangkitkan suasana rumah lama—menemani saat anda menyelak setiap halaman SIRAT dalam cahaya temaram.',
      en: 'A warm, grounding blend of sandalwood, subtle incense, and midnight spice designed to evoke the quiet stillness of an ancestral home as you read by candlelight.',
    },
    price: 'RM14.90',
    image: 'img/candle.webp',
  },
  {
    id: 'pen',
    name: { ms: 'Pena Dakwat INKSPIRE', en: 'The INKSPIRE Signature Pen' },
    text: {
      ms: 'Pena logam hitam kusam dengan mata dakwat halus yang meluncur lancar—simbol seni penulisan dan penceritaan di sebalik setiap naskhah terbitan INKSPIRE.',
      en: 'A weighted matte-obsidian metal pen with a fine-flowing nib, honoring the craft of storytelling and editorial inquiry behind every INKSPIRE publication.',
    },
    price: 'RM59.90',
    image: 'img/pen.webp',
  },
  {
    id: 'jacket',
    name: { ms: 'Jaket Zip SIRAT', en: 'The SIRAT Embroidered Zip Jacket' },
    text: {
      ms: 'Jaket potongan santai rona hitam pekat dengan sulaman halus lambang rama-rama SIRAT di dada—selesa dipakai sepanjang hari, penuh karakter apabila melangkah di malam hari.',
      en: 'A relaxed-fit matte black zip jacket finished with intricate antique-gold moth embroidery on the chest—understated enough for everyday wear, unmistakable after dark.',
    },
    price: 'RM89.90',
    image: 'img/jacket.webp',
  },
  {
    id: 'mirror',
    name: { ms: 'Cermin Tangan SIRAT', en: 'The SIRAT Keepsake Hand Mirror' },
    text: {
      ms: 'Cermin tangan berbingkai klasik yang mengimbau kepercayaan lama tentang pantang larang cermin di waktu malam—objek koleksi penuh simbolik buat peminat seni dan warisan.',
      en: 'A vintage-inspired pocket hand mirror echoing old-world superstitions surrounding reflections after dusk—a tactile collector’s piece blending folklore with everyday ritual.',
    },
    price: 'RM29.90',
    image: 'img/mirror.webp',
  },
];

/** The printed magazine, at the prices on its own back cover. */
export const PRINT = {
  name: { ms: 'SIRAT Isu 01, edisi bercetak + pin percuma', en: 'SIRAT Issue 01 in print + free pin' },
  price: 'RM19.90',
};
