import type { Bilingual, House } from '../types';

export interface Beat {
  /** Story id. Also names the shadow texture and the reel. */
  story: string;
  saying: Bilingual;
  line: Bilingual;
}

export interface Chamber {
  house: House;
  beats: [Beat, Beat, Beat];
}

/** Three picks from each culture, the strongest first. */
export const CHAMBERS: [Chamber, Chamber, Chamber] = [
  {
    house: 'malay',
    beats: [
      {
        story: 'm-bersiul',
        saying: {
          ms: '“Jangan bersiul dalam rumah, nanti ular masuk!”',
          en: '“Don’t whistle in the house, you’ll call the snakes in!”',
        },
        line: {
          ms: 'Baru separuh lagu, nenek sudah menjeling ke arah pintu.',
          en: 'Half a tune in, and grandmother is already looking at the door.',
        },
      },
      {
        story: 'm-sapu-malam',
        saying: {
          ms: '“Jangan sapu rumah malam-malam, nanti rezeki hilang!”',
          en: '“Don’t sweep at night, you’ll sweep your luck away!”',
        },
        line: {
          ms: 'Penyapu disandarkan semula. Habuk boleh tunggu pagi.',
          en: 'The broom goes back against the wall. The dust can wait for morning.',
        },
      },
      {
        story: 'm-senja',
        saying: {
          ms: '“Dah senja ni, masuk rumah!”',
          en: '“It’s getting dark. Inside, now!”',
        },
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
        story: 'c-cermin',
        saying: {
          ms: '“Jangan letakkan cermin menghadap katil.”',
          en: '“Never leave a mirror facing the bed.”',
        },
        line: {
          ms: 'Pukul tiga pagi, sesuatu di hujung katil bergerak serentak dengan kita.',
          en: 'Three in the morning, and something at the foot of the bed moves when you do.',
        },
      },
      {
        story: 'c-angka-4',
        saying: {
          ms: 'Tingkat 3, terus tingkat 5. Di mana tingkat 4?',
          en: 'Level 3, then straight to level 5. Where did 4 go?',
        },
        line: {
          ms: 'Butang lif melompat dari 3 ke 5. Tiada siapa bertanya.',
          en: 'The lift buttons jump from 3 to 5. Nobody asks why.',
        },
      },
      {
        story: 'c-jam-tangan',
        saying: {
          ms: 'Terima jam tangan? Bayar RM1 dahulu.',
          en: 'Been given a watch? Pay RM1 for it first.',
        },
        line: {
          ms: 'Kotaknya cantik. Yang menerima tetap mencari syiling seringgit.',
          en: 'The box is beautiful. The person opening it still looks for a one-ringgit coin.',
        },
      },
    ],
  },
  {
    house: 'indian',
    beats: [
      {
        story: 'i-mata-jahat',
        saying: {
          ms: 'Titik hitam di dahi bayi. Untuk apa?',
          en: 'A black dot on a baby’s forehead. What is it for?',
        },
        line: {
          ms: '“Comelnya dia.” Ibunya senyum, lalu menyentuh titik hitam di dahi.',
          en: '“What a lovely baby.” The mother smiles, and touches the black dot on the forehead.',
        },
      },
      {
        story: 'i-gerhana',
        saying: {
          ms: 'Langsir ditarik rapat. Pisau disorok jauh ke dalam laci.',
          en: 'Curtains drawn tight. Knives hidden deep in the drawer.',
        },
        line: {
          ms: 'Siang bertukar senja. Ibu mengandung dipanggil masuk dahulu.',
          en: 'Day turns to dusk. The expectant mother is called inside first.',
        },
      },
      {
        story: 'i-daun-pisang',
        saying: {
          ms: 'Lipat ke dalam, atau ke luar?',
          en: 'Fold it towards you, or away?',
        },
        line: {
          ms: 'Nasi sudah habis. Satu lipatan lagi sebelum bangun.',
          en: 'The rice is finished. One more fold before you leave the table.',
        },
      },
    ],
  },
];
