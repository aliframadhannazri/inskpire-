import { SHORTS } from './shorts';
import { STORY_PAGES } from './siratPages';

/** Text as [English, BM], like the rest of the app. */
type Pair = [string, string];

export type Chapter = { page: number; title: Pair };

const segment = (label: string): { heading: Pair; chapters: Chapter[] } => {
  const own = SHORTS.filter((s) => s.label[0] === label && s.storyId && STORY_PAGES[s.storyId]);
  return {
    heading: own[0].label,
    chapters: own.map((s) => ({ page: STORY_PAGES[s.storyId as string].first, title: s.caption })).sort((a, b) => a.page - b.page),
  };
};

/** The reading room's chapter list. `page` is the printed page number. */
export const CHAPTERS: { heading?: Pair; chapters: Chapter[] }[] = [
  {
    chapters: [
      { page: 1, title: ['Front cover', 'Kulit depan'] },
      { page: 3, title: ['Editor’s note', 'Tinta Pengarang'] },
      { page: 4, title: ['Contents', 'Isi kandungan'] },
    ],
  },
  segment('Malay Segment'),
  segment('Chinese Segment'),
  segment('Indian Segment'),
  {
    chapters: [
      { page: 64, title: ['A letter from Grandma', 'Surat daripada nenek'] },
      { page: 69, title: ['Glossary', 'Glosari'] },
      { page: 72, title: ['Back cover', 'Kulit belakang'] },
    ],
  },
];
