import type { Bilingual, House, MerchId } from '../types';

export const HOUSES: Record<House, Bilingual> = {
  malay: { ms: 'Segmen Melayu', en: 'Malay Segment' },
  chinese: { ms: 'Segmen Cina', en: 'Chinese Segment' },
  indian: { ms: 'Segmen India', en: 'Indian Segment' },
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
  /** One line on how to use or wear it. */
  tip: Bilingual;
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
    tip: { ms: 'Tulis sebelum tidur, tandakan halaman dengan reben.', en: 'Write before bed and keep your place with the ribbon.' },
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
    tip: { ms: 'Buka tudung, nyalakan, baca SIRAT dalam cahayanya.', en: 'Lift the lid, light the wick and read SIRAT by its glow.' },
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
    tip: { ms: 'Pegang condong 45 darjah, biar mata pena meluncur.', en: 'Hold it at 45 degrees and let the nib glide.' },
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
    tip: { ms: 'Gayakan atas baju-T dengan Pin Enamel Rama-rama.', en: 'Half-zip it over a tee and add the Moth Enamel Pin.' },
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
    tip: { ms: 'Condongkan perlahan, lihat bayang di kacanya.', en: 'Tilt it slowly and watch the shadows in the glass.' },
    price: 'RM29.90',
    image: 'img/mirror.webp',
  },
];

/** The printed magazine. Sabah and Sarawak pay more than the peninsula. */
export const PRINT = {
  name: { ms: 'SIRAT Isu 01, edisi bercetak + pin percuma', en: 'SIRAT Issue 01 in print + free pin' },
  price: 'RM19.90',
  regions: { west: 'RM19.90', east: 'RM21.90' },
};

/** The digital issue, which opens the reading room. */
export const ISSUE = {
  name: { ms: 'SIRAT Isu 01, edisi penuh', en: 'SIRAT Issue 01, full issue' },
  price: 'RM13.90',
};

/** The one story the public site previews. */
export const LEAD = 'm-sapu-malam';
