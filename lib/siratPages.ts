import type { ImageSourcePropType } from 'react-native';

// The printed SIRAT 01 (Edisi 1, Januari 2027), page by page, as bundled images.
// Made from the newest Canva design (26 Dec 2026, 72 pages): the same pictures the website's reading room uses.
// The twelve Jendela Loka pages (14, 18, 22, 29, 32, 36, 40, 45, 49, 52, 58, 63) are left out, because the app
// doesn't carry that section. `page` is always the printed page number. lib/narration.json has the words of the same pages.
// Shown only once SIRAT 01 is unlocked: in the full-issue reader and under each story.

export const SIRAT01_PAGES: { page: number; source: ImageSourcePropType }[] = [
  { page: 1, source: require('../assets/issue1/pages/p-01.webp') },
  { page: 2, source: require('../assets/issue1/pages/p-02.webp') },
  { page: 3, source: require('../assets/issue1/pages/p-03.webp') },
  { page: 4, source: require('../assets/issue1/pages/p-04.webp') },
  { page: 5, source: require('../assets/issue1/pages/p-05.webp') },
  { page: 6, source: require('../assets/issue1/pages/p-06.webp') },
  { page: 7, source: require('../assets/issue1/pages/p-07.webp') },
  { page: 8, source: require('../assets/issue1/pages/p-08.webp') },
  { page: 9, source: require('../assets/issue1/pages/p-09.webp') },
  { page: 10, source: require('../assets/issue1/pages/p-10.webp') },
  { page: 11, source: require('../assets/issue1/pages/p-11.webp') },
  { page: 12, source: require('../assets/issue1/pages/p-12.webp') },
  { page: 13, source: require('../assets/issue1/pages/p-13.webp') },
  { page: 15, source: require('../assets/issue1/pages/p-15.webp') },
  { page: 16, source: require('../assets/issue1/pages/p-16.webp') },
  { page: 17, source: require('../assets/issue1/pages/p-17.webp') },
  { page: 19, source: require('../assets/issue1/pages/p-19.webp') },
  { page: 20, source: require('../assets/issue1/pages/p-20.webp') },
  { page: 21, source: require('../assets/issue1/pages/p-21.webp') },
  { page: 23, source: require('../assets/issue1/pages/p-23.webp') },
  { page: 24, source: require('../assets/issue1/pages/p-24.webp') },
  { page: 25, source: require('../assets/issue1/pages/p-25.webp') },
  { page: 26, source: require('../assets/issue1/pages/p-26.webp') },
  { page: 27, source: require('../assets/issue1/pages/p-27.webp') },
  { page: 28, source: require('../assets/issue1/pages/p-28.webp') },
  { page: 30, source: require('../assets/issue1/pages/p-30.webp') },
  { page: 31, source: require('../assets/issue1/pages/p-31.webp') },
  { page: 33, source: require('../assets/issue1/pages/p-33.webp') },
  { page: 34, source: require('../assets/issue1/pages/p-34.webp') },
  { page: 35, source: require('../assets/issue1/pages/p-35.webp') },
  { page: 37, source: require('../assets/issue1/pages/p-37.webp') },
  { page: 38, source: require('../assets/issue1/pages/p-38.webp') },
  { page: 39, source: require('../assets/issue1/pages/p-39.webp') },
  { page: 41, source: require('../assets/issue1/pages/p-41.webp') },
  { page: 42, source: require('../assets/issue1/pages/p-42.webp') },
  { page: 43, source: require('../assets/issue1/pages/p-43.webp') },
  { page: 44, source: require('../assets/issue1/pages/p-44.webp') },
  { page: 46, source: require('../assets/issue1/pages/p-46.webp') },
  { page: 47, source: require('../assets/issue1/pages/p-47.webp') },
  { page: 48, source: require('../assets/issue1/pages/p-48.webp') },
  { page: 50, source: require('../assets/issue1/pages/p-50.webp') },
  { page: 51, source: require('../assets/issue1/pages/p-51.webp') },
  { page: 53, source: require('../assets/issue1/pages/p-53.webp') },
  { page: 54, source: require('../assets/issue1/pages/p-54.webp') },
  { page: 55, source: require('../assets/issue1/pages/p-55.webp') },
  { page: 56, source: require('../assets/issue1/pages/p-56.webp') },
  { page: 57, source: require('../assets/issue1/pages/p-57.webp') },
  { page: 59, source: require('../assets/issue1/pages/p-59.webp') },
  { page: 60, source: require('../assets/issue1/pages/p-60.webp') },
  { page: 61, source: require('../assets/issue1/pages/p-61.webp') },
  { page: 62, source: require('../assets/issue1/pages/p-62.webp') },
  { page: 64, source: require('../assets/issue1/pages/p-64.webp') },
  { page: 65, source: require('../assets/issue1/pages/p-65.webp') },
  { page: 66, source: require('../assets/issue1/pages/p-66.webp') },
  { page: 67, source: require('../assets/issue1/pages/p-67.webp') },
  { page: 68, source: require('../assets/issue1/pages/p-68.webp') },
  { page: 69, source: require('../assets/issue1/pages/p-69.webp') },
  { page: 70, source: require('../assets/issue1/pages/p-70.webp') },
  { page: 71, source: require('../assets/issue1/pages/p-71.webp') },
  { page: 72, source: require('../assets/issue1/pages/p-72.webp') },
];

/** Page size of the bundled scans (width / height). */
export const PAGE_RATIO = 1240 / 1754;

/** Where each story sits in the printed issue: its first page and its length. */
export const STORY_PAGES: Record<string, { first: number; count: number }> = {
  'jangan-bersiul-dalam-rumah': { first: 8, count: 2 },
  'bersimpuh-atau-bersila': { first: 11, count: 1 },
  'jangan-duduk-atas-bantal': { first: 13, count: 1 },
  'langkah-bendul': { first: 16, count: 2 },
  'sapu-malam-rezeki-lari': { first: 19, count: 1 },
  'jangan-menyanyi-di-dapur': { first: 20, count: 2 },
  'dah-senja-masuk-rumah': { first: 23, count: 1 },
  'bila-seks-jadi-tabu': { first: 25, count: 1 },
  'pantang-44-hari': { first: 26, count: 2 },
  'orang-tua-makan-dahulu': { first: 30, count: 2 },
  'angka-4': { first: 33, count: 1 },
  'tangisan-tahun-baharu-cina': { first: 34, count: 2 },
  'kematian-bukan-pengakhiran': { first: 37, count: 1 },
  'hadiah-jam-tangan': { first: 38, count: 2 },
  'sebulan-tanpa-mandi': { first: 41, count: 1 },
  'cermin-menghadap-katil': { first: 42, count: 2 },
  'terpijak-kaki-sentuh-kepala': { first: 46, count: 2 },
  'lipat-daun-pisang': { first: 48, count: 1 },
  'jathagam': { first: 50, count: 2 },
  'warisan-tradisi': { first: 53, count: 1 },
  'benda-jatuh-petanda-buruk': { first: 55, count: 1 },
  'gerhana-ibu-mengandung': { first: 56, count: 2 },
  'mata-jahat': { first: 59, count: 1 },
  'pantang-ibu-lepas-bersalin': { first: 60, count: 2 },
  'potong-kuku-waktu-malam': { first: 62, count: 1 },
};

/** The printed pages of one story, or none if it isn't mapped. */
export function storyPages(id: string) {
  const at = STORY_PAGES[id];
  if (!at) return [];
  return SIRAT01_PAGES.filter((p) => p.page >= at.first && p.page < at.first + at.count);
}
