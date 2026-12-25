import type { Bilingual, House, MerchId } from '../types';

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
    image: 'img/diary.webp',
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
      ms: 'Pena logam maroon dengan mata dakwat halus yang meluncur lancar—simbol seni penulisan dan penceritaan di sebalik setiap naskhah terbitan INKSPIRE.',
      en: 'A weighted matte-burgundy metal pen with a fine-flowing nib, honoring the craft of storytelling and editorial inquiry behind every INKSPIRE publication.',
    },
    price: 'RM59.90',
    image: 'img/pen.webp',
  },
  {
    id: 'jacket',
    name: { ms: 'Jaket Zip SIRAT', en: 'The SIRAT Embroidered Zip Jacket' },
    text: {
      ms: 'Jaket potongan santai rona maroon pekat dengan sulaman halus lambang rama-rama SIRAT di dada—selesa dipakai sepanjang hari, penuh karakter apabila melangkah di malam hari.',
      en: 'A relaxed-fit deep burgundy zip jacket finished with intricate antique-gold moth embroidery on the chest—understated enough for everyday wear, unmistakable after dark.',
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

/** Filter tabs over the 25 chronicles. */
export const FILTERS: [House | 'all', Bilingual][] = [
  ['all', { ms: 'Semua', en: 'All' }],
  ['malay', { ms: 'Nukilan Melayu', en: 'Malay' }],
  ['chinese', { ms: 'Nukilan Cina', en: 'Chinese' }],
  ['indian', { ms: 'Nukilan India', en: 'Indian' }],
];

/** The printed magazine, at one price across Malaysia. */
export const PRINT = {
  name: { ms: 'SIRAT Isu 01, edisi bercetak + pin percuma', en: 'SIRAT Issue 01 in print + free pin' },
  price: 'RM19.90',
};

/** The digital issue, which opens the reading room. */
export const ISSUE = {
  name: { ms: 'SIRAT Isu 01, edisi penuh', en: 'SIRAT Issue 01, full issue' },
  price: 'RM13.90',
};
