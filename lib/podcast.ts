import type { ImageSourcePropType } from 'react-native';

// INKSPIRE PRESENTS: the podcast.
//
// ✏️  HOW TO UPDATE
//   • Paste the real links into `links` (full https:// addresses). Buttons for
//     missing links show as "soon".
//   • For the player to play the video inside the app (web), add the YouTube link;
//     the video id is read from it automatically.
//   • Fill in `chapters` with the real timestamps (mm:ss or h:mm:ss) and topics.
//   • Cover art: put an image in assets/podcast/ and set
//     cover: require('../assets/podcast/ep1.jpg'). Without one, a designed cover is drawn.
//   • New episode: copy an entry, bump `number`, set status 'out' when it is released.
//     The newest released episode becomes the hero; 'upcoming' ones fill the queue.

export type Chapter = { time: string; topic: string };

export type Episode = {
  number: number;
  title: string;
  status: 'out' | 'upcoming';
  description: string;
  releaseDate?: string; // e.g. '2026-12-20'
  duration?: string; // e.g. '42 min'
  guests?: string;
  cover?: ImageSourcePropType;
  links: { youtube?: string; tiktok?: string; spotify?: string };
  chapters: Chapter[];
  placeholder?: boolean;
};

export const SHOW = {
  name: 'INKSPIRE PRESENTS',
  tagline: 'Conversations on Malaysian culture and the pantang larang we grew up with.',
};

export const EPISODES: Episode[] = [
  {
    number: 1,
    title: 'Mistik atau Logik?',
    status: 'out',
    description:
      'In our first episode, the Inkspire team sits down to unpack the pantang larang we grew up hearing, from Malay, Chinese and Indian homes. Are they superstition, or old wisdom in disguise? We share family stories, test a few beliefs against logic, and ask what is worth keeping.',
    duration: undefined, // PLACEHOLDER: e.g. '42 min'
    guests: 'The Inkspire team', // PLACEHOLDER
    links: {
      youtube: '', // PLACEHOLDER: paste the YouTube link
      tiktok: '', // PLACEHOLDER: paste the TikTok link
      spotify: '', // PLACEHOLDER: paste the Spotify link
    },
    chapters: [
      // PLACEHOLDER timestamps: replace with the real ones
      { time: '00:00', topic: 'Welcome to INKSPIRE PRESENTS' },
      { time: '02:30', topic: 'What counts as pantang larang?' },
      { time: '08:00', topic: 'Jangan duduk atas bantal: Malay household rules' },
      { time: '15:00', topic: 'No sweeping on Chinese New Year' },
      { time: '22:00', topic: 'Nails, scissors and sunset in Indian homes' },
      { time: '30:00', topic: 'Whistling at night: mistik atau logik?' },
      { time: '38:00', topic: 'Your stories, and what we keep' },
    ],
    placeholder: true,
  },
  {
    number: 2,
    title: 'Title to be announced',
    status: 'upcoming',
    description: 'The next conversation in the series. Details coming soon.',
    links: {},
    chapters: [],
    placeholder: true,
  },
  {
    number: 3,
    title: 'Title to be announced',
    status: 'upcoming',
    description: 'Have a pantang larang you want us to discuss? Tell us in the Submit tab.',
    links: {},
    chapters: [],
    placeholder: true,
  },
];

export function latestEpisode() {
  const out = EPISODES.filter((e) => e.status === 'out');
  return out.sort((a, b) => b.number - a.number)[0] ?? EPISODES[0];
}

export function upcomingEpisodes() {
  return EPISODES.filter((e) => e.status === 'upcoming').sort((a, b) => a.number - b.number);
}

export function pastEpisodes() {
  const hero = latestEpisode();
  return EPISODES.filter((e) => e.status === 'out' && e !== hero).sort((a, b) => b.number - a.number);
}

export function youtubeId(url?: string) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

/** "1:02:30" or "02:30" → seconds */
export function toSeconds(time: string) {
  return time.split(':').reduce((acc, part) => acc * 60 + Number(part || 0), 0);
}
