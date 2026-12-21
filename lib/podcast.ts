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
  guestsMs?: string;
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
  tagline: 'Conversations on Malaysian culture and the taboos we grew up with.',
  taglineMs: 'Perbualan tentang budaya Malaysia dan pantang larang yang kita dengar sejak kecil.',
};

type T = (en: string, ms: string) => string;
/** Episode title in the reader's language. */
export const epTitle = (ep: Episode, t: T) => t(ep.title, ep.titleMs ?? ep.title);
/** Episode description in the reader's language. */
export const epDescription = (ep: Episode, t: T) => t(ep.description, ep.descriptionMs ?? ep.description);

export const EPISODES: Episode[] = [
  {
    number: 1,
    title: 'Myth or Logic?',
    titleMs: 'Mistik atau Logik?',
    status: 'out',
    description:
      'In our first episode, the Inkspire team sits down to unpack the taboos we grew up hearing, from Malay, Chinese and Indian homes. Are they superstition, or old wisdom in disguise? We share family stories, test a few beliefs against logic, and ask what is worth keeping.',
    duration: '29 min',
    descriptionMs:
      'Dalam episod pertama, pasukan Inkspire duduk bersama untuk merungkai pantang larang yang kita dengar sejak kecil, dari rumah Melayu, Cina dan India. Karut semata-mata, atau kebijaksanaan lama yang tersembunyi? Kami kongsi kisah keluarga, uji beberapa kepercayaan dengan logik, dan tanya apa yang patut dikekalkan.',
    guests: 'The Inkspire team',
    guestsMs: 'Pasukan Inkspire',
    video: require('../assets/podcast/episode-1.mp4'),
    poster: require('../assets/podcast/episode-1-poster.jpg'),
    links: {
      youtube: '', // PLACEHOLDER: paste the YouTube link
      tiktok: '', // PLACEHOLDER: paste the TikTok link
      spotify: '', // PLACEHOLDER: paste the Spotify link
    },
    // Add real timestamps here (mm:ss, as in the edited video); tapping one jumps the player there.
    chapters: [],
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
    guestsMs: 'Pasukan Inkspire',
    duration: '10 min',
    video: require('../assets/podcast/episode-2.mp4'),
    poster: require('../assets/podcast/episode-2-poster.jpg'),
    links: {},
    chapters: [],
  },
  {
    number: 3,
    title: 'Title to be announced',
    titleMs: 'Tajuk akan diumumkan',
    status: 'upcoming',
    description: 'Is there a taboo you want us to discuss? Tell us in the Submit tab.',
    descriptionMs: 'Ada pantang larang yang anda mahu kami bincangkan? Kongsikan di tab Kongsi.',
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
