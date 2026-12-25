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

export interface Hotspot {
  /** Position in the model's own units, and which side it is read from. */
  at: [number, number, number];
  side: 'front' | 'back';
  title: Bilingual;
  text: Bilingual;
}

export interface Merch {
  id: MerchId;
  name: Bilingual;
  text: Bilingual;
  /** Ringgit. Null while the price is still being decided. */
  price: string | null;
  image: string;
  hotspots?: Hotspot[];
}

export const MERCH: Merch[] = [
  {
    id: 'pin',
    name: { ms: 'Pin Rama-rama SIRAT', en: 'SIRAT Moth Pin' },
    text: {
      ms: 'Rama-rama malam dalam enamel gelap, disempadani logam emas.',
      en: 'A night moth in dark enamel, held in by lines of gold.',
    },
    price: null,
    image: 'img/pin.webp',
    hotspots: [
      {
        at: [-0.75, 0.3, 0.07],
        side: 'front',
        title: { ms: 'Sayap enamel', en: 'Enamel wings' },
        text: { ms: 'Gelap dan krim, dipisahkan garisan logam timbul.', en: 'Dark and cream, kept apart by raised metal lines.' },
      },
      {
        at: [0.39, -0.21, 0.07],
        side: 'front',
        title: { ms: 'Bulan sabit', en: 'Crescent moon' },
        text: { ms: 'Satu pada setiap sayap bawah.', en: 'One on each lower wing.' },
      },
      {
        at: [0.31, 0.58, 0.07],
        side: 'front',
        title: { ms: 'Sesungut', en: 'Antennae' },
        text: { ms: 'Berukir seperti sepasang daun.', en: 'Engraved like a pair of leaves.' },
      },
    ],
  },
  {
    id: 'jacket',
    name: { ms: 'Jaket SIRAT', en: 'SIRAT Jacket' },
    text: {
      ms: 'Jaket zip maroon. Lambang INKSPIRE di dada, rama-rama SIRAT di belakang.',
      en: 'A maroon zip jacket. The INKSPIRE emblem on the chest, the SIRAT moth across the back.',
    },
    price: 'RM89.90',
    image: 'img/jacket.webp',
    hotspots: [
      {
        at: [0.42, 0.5, 0.34],
        side: 'front',
        title: { ms: 'Lambang di dada', en: 'Chest emblem' },
        text: { ms: 'Logo INKSPIRE dalam benang emas.', en: 'The INKSPIRE mark in gold thread.' },
      },
      {
        at: [-0.02, 0.72, 0.36],
        side: 'front',
        title: { ms: 'Zip penuh', en: 'Full zip' },
        text: { ms: 'Gigi logam dari hem ke kolar.', en: 'Metal teeth from hem to collar.' },
      },
      {
        at: [0.34, 0.14, -0.36],
        side: 'back',
        title: { ms: 'Rama-rama SIRAT', en: 'The SIRAT moth' },
        text: { ms: 'Rama-rama yang sama dicop pada kulit majalah ini.', en: 'The same moth stamped on the magazine above.' },
      },
    ],
  },
  {
    id: 'mirror',
    name: { ms: 'Cermin Tangan SIRAT', en: 'SIRAT Hand Mirror' },
    text: {
      ms: 'Tembaga antik dengan bingkai mawar dan daun. Elok disimpan jauh dari hujung katil.',
      en: 'Antique brass in a frame of roses and leaves. Best kept away from the foot of the bed.',
    },
    price: 'RM29.90',
    image: 'img/mirror.webp',
    hotspots: [
      {
        at: [0.05, 1.25, 0.09],
        side: 'front',
        title: { ms: 'Rama-rama di puncak', en: 'Moth at the crown' },
        text: { ms: 'Hinggap di atas kaca.', en: 'Resting at the top of the glass.' },
      },
      {
        at: [-0.59, 0.86, 0.07],
        side: 'front',
        title: { ms: 'Bingkai mawar', en: 'Rose frame' },
        text: { ms: 'Empat kuntum di antara daun yang melilit.', en: 'Four blooms between winding leaves.' },
      },
      {
        at: [0, -0.43, 0.09],
        side: 'front',
        title: { ms: 'Batu pada tangkai', en: 'Stone in the handle' },
        text: { ms: 'Pucat, dengan kilau ungu yang halus.', en: 'Pale, with a faint violet sheen.' },
      },
    ],
  },
  {
    id: 'diary',
    name: { ms: 'Diari SIRAT', en: 'SIRAT Diary' },
    text: {
      ms: 'Untuk mencatat pantang larang keluarga anda sebelum tiada siapa lagi yang ingat.',
      en: 'For writing down your family’s taboos before nobody remembers them.',
    },
    price: 'RM39.90',
    image: 'img/journal.webp',
  },
  {
    id: 'candle',
    name: { ms: 'Lilin Aromaterapi SIRAT', en: 'SIRAT Aromatherapy Candle' },
    text: {
      ms: 'Amber dalam gelas merah pekat, berpenutup emas.',
      en: 'Amber in deep red glass, with a gold lid.',
    },
    price: 'RM14.90',
    image: 'img/candle.webp',
  },
  {
    id: 'pen',
    name: { ms: 'INKSPIRE Pen', en: 'INKSPIRE Pen' },
    text: {
      ms: 'Pen maroon dan emas, dalam kotak berbentuk keranda.',
      en: 'A maroon and gold pen, in a coffin-shaped case.',
    },
    price: 'RM59.90',
    image: 'img/pen.webp',
  },
];

export const merchById = (id: MerchId): Merch => {
  const item = MERCH.find((m) => m.id === id);
  if (!item) throw new Error(`Unknown item: ${id}`);
  return item;
};
