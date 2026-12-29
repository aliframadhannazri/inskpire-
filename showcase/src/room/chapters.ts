import { HOUSES } from '../data/content';
import { STORIES } from '../data/stories';
import type { Bilingual, House } from '../types';

export interface Chapter {
  page: number;
  title: Bilingual;
}

const stories = (house: House): Chapter[] =>
  STORIES.filter((s) => s.house === house)
    .map((s) => ({ page: s.pages[0], title: s.title }))
    .sort((a, b) => a.page - b.page);

/** The chapter drawer. The heading is left out where a group needs none. */
export const CHAPTERS: { heading?: Bilingual; chapters: Chapter[] }[] = [
  {
    chapters: [
      { page: 1, title: { ms: 'Kulit depan', en: 'Front cover' } },
      { page: 3, title: { ms: 'Tinta Pengarang', en: 'Editor’s note' } },
      { page: 4, title: { ms: 'Isi kandungan', en: 'Contents' } },
    ],
  },
  { heading: HOUSES.malay, chapters: stories('malay') },
  { heading: HOUSES.chinese, chapters: stories('chinese') },
  { heading: HOUSES.indian, chapters: stories('indian') },
  {
    chapters: [
      { page: 64, title: { ms: 'Surat daripada nenek', en: 'A letter from Grandma' } },
      { page: 69, title: { ms: 'Glosari', en: 'Glossary' } },
      { page: 72, title: { ms: 'Kulit belakang', en: 'Back cover' } },
    ],
  },
];
