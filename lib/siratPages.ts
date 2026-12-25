import type { ImageSourcePropType } from 'react-native';

// The printed SIRAT 01 (Edisi 1, Januari 2027), page by page, as bundled images.
// Made from the updated Canva design (new cover, 22 Dec 2026, 72 pages) at 110 dpi. The Jendela Loka pages
// (14, 18, 22, 29, 32, 36, 41, 46, 50, 53, 59, 65) are left out, because the app no longer carries that section,
// and so are page 40 (an unfinished template page) and page 72 (blank back).
// Shown only once SIRAT 01 is unlocked: in the full-issue reader and under each story.

export const SIRAT01_PAGES: { page: number; source: ImageSourcePropType }[] = [
  { page: 1, source: require('../assets/issue1/pages/p-01.jpg') },
  { page: 2, source: require('../assets/issue1/pages/p-02.jpg') },
  { page: 3, source: require('../assets/issue1/pages/p-03.jpg') },
  { page: 4, source: require('../assets/issue1/pages/p-04.jpg') },
  { page: 5, source: require('../assets/issue1/pages/p-05.jpg') },
  { page: 6, source: require('../assets/issue1/pages/p-06.jpg') },
  { page: 7, source: require('../assets/issue1/pages/p-07.jpg') },
  { page: 8, source: require('../assets/issue1/pages/p-08.jpg') },
  { page: 9, source: require('../assets/issue1/pages/p-09.jpg') },
  { page: 10, source: require('../assets/issue1/pages/p-10.jpg') },
  { page: 11, source: require('../assets/issue1/pages/p-11.jpg') },
  { page: 12, source: require('../assets/issue1/pages/p-12.jpg') },
  { page: 13, source: require('../assets/issue1/pages/p-13.jpg') },
  { page: 15, source: require('../assets/issue1/pages/p-15.jpg') },
  { page: 16, source: require('../assets/issue1/pages/p-16.jpg') },
  { page: 17, source: require('../assets/issue1/pages/p-17.jpg') },
  { page: 19, source: require('../assets/issue1/pages/p-19.jpg') },
  { page: 20, source: require('../assets/issue1/pages/p-20.jpg') },
  { page: 21, source: require('../assets/issue1/pages/p-21.jpg') },
  { page: 23, source: require('../assets/issue1/pages/p-23.jpg') },
  { page: 24, source: require('../assets/issue1/pages/p-24.jpg') },
  { page: 25, source: require('../assets/issue1/pages/p-25.jpg') },
  { page: 26, source: require('../assets/issue1/pages/p-26.jpg') },
  { page: 27, source: require('../assets/issue1/pages/p-27.jpg') },
  { page: 28, source: require('../assets/issue1/pages/p-28.jpg') },
  { page: 30, source: require('../assets/issue1/pages/p-30.jpg') },
  { page: 31, source: require('../assets/issue1/pages/p-31.jpg') },
  { page: 33, source: require('../assets/issue1/pages/p-33.jpg') },
  { page: 34, source: require('../assets/issue1/pages/p-34.jpg') },
  { page: 35, source: require('../assets/issue1/pages/p-35.jpg') },
  { page: 37, source: require('../assets/issue1/pages/p-37.jpg') },
  { page: 38, source: require('../assets/issue1/pages/p-38.jpg') },
  { page: 39, source: require('../assets/issue1/pages/p-39.jpg') },
  { page: 42, source: require('../assets/issue1/pages/p-42.jpg') },
  { page: 43, source: require('../assets/issue1/pages/p-43.jpg') },
  { page: 44, source: require('../assets/issue1/pages/p-44.jpg') },
  { page: 45, source: require('../assets/issue1/pages/p-45.jpg') },
  { page: 47, source: require('../assets/issue1/pages/p-47.jpg') },
  { page: 48, source: require('../assets/issue1/pages/p-48.jpg') },
  { page: 49, source: require('../assets/issue1/pages/p-49.jpg') },
  { page: 51, source: require('../assets/issue1/pages/p-51.jpg') },
  { page: 52, source: require('../assets/issue1/pages/p-52.jpg') },
  { page: 54, source: require('../assets/issue1/pages/p-54.jpg') },
  { page: 55, source: require('../assets/issue1/pages/p-55.jpg') },
  { page: 56, source: require('../assets/issue1/pages/p-56.jpg') },
  { page: 57, source: require('../assets/issue1/pages/p-57.jpg') },
  { page: 58, source: require('../assets/issue1/pages/p-58.jpg') },
  { page: 60, source: require('../assets/issue1/pages/p-60.jpg') },
  { page: 61, source: require('../assets/issue1/pages/p-61.jpg') },
  { page: 62, source: require('../assets/issue1/pages/p-62.jpg') },
  { page: 63, source: require('../assets/issue1/pages/p-63.jpg') },
  { page: 64, source: require('../assets/issue1/pages/p-64.jpg') },
  { page: 66, source: require('../assets/issue1/pages/p-66.jpg') },
  { page: 67, source: require('../assets/issue1/pages/p-67.jpg') },
  { page: 68, source: require('../assets/issue1/pages/p-68.jpg') },
  { page: 69, source: require('../assets/issue1/pages/p-69.jpg') },
  { page: 70, source: require('../assets/issue1/pages/p-70.jpg') },
  { page: 71, source: require('../assets/issue1/pages/p-71.jpg') },
];

/** Page size of the bundled scans (width / height). */
export const PAGE_RATIO = 910 / 1287;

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
  'sebulan-tanpa-mandi': { first: 42, count: 1 },
  'cermin-menghadap-katil': { first: 43, count: 2 },
  'terpijak-kaki-sentuh-kepala': { first: 47, count: 2 },
  'lipat-daun-pisang': { first: 49, count: 1 },
  'jathagam': { first: 51, count: 2 },
  'warisan-tradisi': { first: 54, count: 1 },
  'benda-jatuh-petanda-buruk': { first: 56, count: 1 },
  'gerhana-ibu-mengandung': { first: 57, count: 2 },
  'mata-jahat': { first: 60, count: 1 },
  'pantang-ibu-lepas-bersalin': { first: 61, count: 2 },
  'potong-kuku-waktu-malam': { first: 63, count: 1 },
};

/** The printed pages of one story, or none if it isn't mapped. */
export function storyPages(id: string) {
  const at = STORY_PAGES[id];
  if (!at) return [];
  return SIRAT01_PAGES.filter((p) => p.page >= at.first && p.page < at.first + at.count);
}
