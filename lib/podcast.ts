import type { ImageSourcePropType } from 'react-native';

// INKSPIRE PRESENTS: the podcast.
//
// ✏️  HOW TO UPDATE
//   • Paste the real links into `links` (full https:// addresses). Buttons for
//     missing links show as "soon".
//   • The episode video plays inside the app from `video` (an MP4 in assets/podcast/)
//     with `poster` as its still. Without a video, a YouTube link is embedded instead.
//   • Fill in `chapters` with the real timestamps (mm:ss or h:mm:ss) and topics.
//   • Cover art: put an image in assets/podcast/ and set
//     cover: require('../assets/podcast/ep1.jpg'). Without one, a designed cover is drawn.
//   • New episode: copy an entry, bump `number`, set status 'out' when it is released.
//     The newest released episode becomes the hero; 'upcoming' ones fill the queue.

export type Chapter = { time: string; topic: string };

export type Episode = {
  number: number;
  title: string;
  /** Bahasa Melayu title and description, shown when the app is in BM. */
  titleMs?: string;
  status: 'out' | 'upcoming';
  description: string;
  descriptionMs?: string;
  releaseDate?: string; // e.g. '2026-12-20'
  duration?: string; // e.g. '42 min'
  guests?: string;
  cover?: ImageSourcePropType;
  /** Episode video bundled with the app, e.g. require('../assets/podcast/episode-1.mp4'). */
  video?: number;
  /** Still shown before the video starts. */
  poster?: ImageSourcePropType;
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
    video: require('../assets/podcast/episode-1.mp4'),
    poster: require('../assets/podcast/episode-1-poster.jpg'),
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
    title: 'Fear or Protection?',
    titleMs: 'Takut atau Terlindung?',
    status: 'out',
    description:
      'Were taboos created to scare us, or do they actually exist to protect us? We unpack the hidden meaning behind old warnings.',
    descriptionMs:
      'Adakah pantang larang dicipta untuk menakut-nakutkan kita, atau sebenarnya wujud untuk melindungi? Kami kupas sisi tersirat di sebalik larangan lama.',
    guests: 'The Inkspire team',
    video: require('../assets/podcast/episode-2.mp4'),
    poster: require('../assets/podcast/episode-2-poster.jpg'),
    links: {},
    chapters: [],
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

/** Every released episode, newest first. */
export function releasedEpisodes() {
  return EPISODES.filter((e) => e.status === 'out').sort((a, b) => b.number - a.number);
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
