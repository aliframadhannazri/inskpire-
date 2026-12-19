import { storyById } from './stories';

// SHORTS: short vertical videos (9:16 reels), shown in the Shorts tab and on Home.
//
// ✏️  HOW TO ADD OR CHANGE A SHORT
//   1. Put the video file (.mp4, vertical 9:16) in assets/reels/.
//   2. Optional: put a still picture of it (.jpg) next to it in assets/reels/ for the thumbnail.
//      Without one, a plain plum card with the title is shown.
//   3. Copy one { ... } block below, give it a new id, and point `video` (and `poster`)
//      at your files with require('../assets/...').
//   4. `storyId` links the short to its article in the Read tab (leave it out if none).
//   5. Paste the TikTok / Instagram / YouTube links when the reel is posted.
//      Buttons for missing links show as "soon".
//   The list is shown newest first in the order written here.

export type Short = {
  id: string;
  title: string;
  /** Small label above the title, e.g. the community or series. */
  label: string;
  caption: string;
  video: number;
  poster?: number;
  /** Length shown on the thumbnail, e.g. '0:19'. */
  duration?: string;
  storyId?: string;
  links: { tiktok?: string; instagram?: string; youtube?: string };
  placeholder?: boolean;
};

export const SERIES = {
  name: 'SIRAT Shorts',
  tagline: 'Pantang larang in under a minute: the Angka 4 story short, plus four told in shadow play. Mistik ke logik?',
};

export const SHORTS: Short[] = [
  {
    id: 'short-angka-4',
    title: '“Tingkat 3, terus tingkat 5. Di mana tingkat 4?”',
    label: 'Warisan Cina · SIRAT 01',
    caption: 'In Mandarin, four (sì) sounds almost like death (sǐ). The fear of the number 4, in under a minute. Then read the full story.',
    video: require('../assets/reels/short-angka-4.mp4'),
    poster: require('../assets/reels/short-angka-4.jpg'),
    duration: '0:48',
    storyId: 'angka-4',
    links: { tiktok: '', instagram: '', youtube: '' }, // PLACEHOLDER: paste the links once posted
    placeholder: true,
  },
  {
    id: 'reel-01-pillow',
    title: '“Jangan duduk atas bantal, nanti tumbuh bisul.”',
    label: 'Warisan Melayu',
    caption: 'Why were we told a boil would grow if we sat on a pillow? Watch, then read the full story.',
    video: require('../assets/reels/reel-01-pillow-malay.mp4'),
    poster: require('../assets/reels/reel-01-pillow-malay.jpg'),
    duration: '0:19',
    storyId: 'jangan-duduk-atas-bantal',
    links: { tiktok: '', instagram: '', youtube: '' }, // PLACEHOLDER: paste the links once posted
    placeholder: true,
  },
  {
    id: 'reel-02-sweeping',
    title: '“Jangan sapu lantai hari pertama Tahun Baru Cina!”',
    label: 'Warisan Cina',
    caption: 'Sweep on the first day of the new year and the luck goes out the door. Or does it?',
    video: require('../assets/reels/reel-02-sweeping-chinese.mp4'),
    poster: require('../assets/reels/reel-02-sweeping-chinese.jpg'),
    duration: '0:20',
    storyId: 'sapu-malam-rezeki-lari',
    links: { tiktok: '', instagram: '', youtube: '' }, // PLACEHOLDER
    placeholder: true,
  },
  {
    id: 'reel-03-nails',
    title: '“Jangan potong kuku lepas matahari terbenam!”',
    label: 'Warisan India',
    caption: 'Why grandmother hid the scissors after sunset, in 20 seconds of shadow play.',
    video: require('../assets/reels/reel-03-nails-indian.mp4'),
    poster: require('../assets/reels/reel-03-nails-indian.jpg'),
    duration: '0:21',
    storyId: 'potong-kuku-waktu-malam',
    links: { tiktok: '', instagram: '', youtube: '' }, // PLACEHOLDER
    placeholder: true,
  },
  {
    id: 'reel-04-whistle',
    title: '“Siapa yang menyahut kalau kau bersiul waktu malam?”',
    label: 'Cerita Rakyat',
    caption: 'Whistle at night and something might answer. The folklore behind the warning.',
    video: require('../assets/reels/reel-04-whistle-folklore.mp4'),
    poster: require('../assets/reels/reel-04-whistle-folklore.jpg'),
    duration: '0:21',
    storyId: 'jangan-bersiul-dalam-rumah',
    links: { tiktok: '', instagram: '', youtube: '' }, // PLACEHOLDER
    placeholder: true,
  },
];

export function shortById(id: string | undefined) {
  return SHORTS.find((s) => s.id === id);
}

export function storyFor(s: Short) {
  return s.storyId ? storyById(s.storyId) : undefined;
}
