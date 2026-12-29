import type { Bilingual } from '../types';

export interface Idiom {
  /** What to look for in each language. Written for whole words, any case. */
  find: { ms: string; en: string };
  plain: Bilingual;
}

/** Sayings on the site that don't mean what they literally say, explained in plain words. Longest first. */
export const IDIOMS: Idiom[] = [
  {
    find: { ms: 'menutup pintu rezeki|rezeki (?:lari|hilang)', en: 'chase away good fortune|losing your fortune|sweep your luck away|your fortune will be lost' },
    plain: { ms: 'Rezeki ialah pendapatan, makanan dan nasib baik. Maksudnya: dipercayai anda akan kehilangan wang atau nasib baik.', en: 'It means: people believed you would lose money or good luck.' },
  },
  {
    find: { ms: 'memasang telinga', en: 'begins to listen' },
    plain: { ms: 'Maksudnya: mendengar dengan teliti. Di sini, orang di rumah mula berhati-hati apabila hari gelap.', en: 'A house can’t really listen. It means people at home become careful once it is dark.' },
  },
  {
    find: { ms: 'pantang larang', en: 'pantang larang|taboos?|superstitions?' },
    plain: { ms: 'Perkara yang dilarang oleh adat atau orang tua, bukan oleh undang-undang.', en: 'Something that custom or elders tell you not to do. It is not a law.' },
  },
  {
    find: { ms: 'langkah bendul', en: 'langkah bendul' },
    plain: { ms: 'Bendul ialah kayu di ambang pintu. Maksudnya: adik berkahwin sebelum kakak atau abang.', en: 'Literally “stepping over the threshold”. It means a younger sibling marries before an older one.' },
  },
  {
    find: { ms: 'masuk angin', en: 'let the wind in' },
    plain: { ms: 'Bukan angin sebenar. Maksudnya: rasa tidak sihat, sejuk atau kembung.', en: 'Not real wind. It means feeling unwell, cold or bloated.' },
  },
  {
    find: { ms: 'hakikat atau firasat', en: 'truth or intuition' },
    plain: { ms: 'Hakikat ialah perkara yang benar. Firasat ialah perasaan bahawa sesuatu akan berlaku.', en: 'Truth is what is real. Intuition is a feeling that something will happen.' },
  },
  {
    find: { ms: 'dalam bayang', en: 'deep in shadow|under wraps' },
    plain: { ms: 'Maksudnya: masih rahsia, belum ditunjukkan.', en: 'It means: still a secret, not shown yet.' },
  },
  {
    find: { ms: 'menjeling', en: 'gives you a look' },
    plain: { ms: 'Memandang dari tepi mata. Di sini, tanda marah atau amaran tanpa bercakap.', en: 'A side glance. Here it is a warning without words.' },
  },
  {
    find: { ms: 'bertemu jodoh', en: 'met her match' },
    plain: { ms: 'Maksudnya: sudah menemui orang yang akan dikahwini.', en: 'It means: has found the person to marry.' },
  },
  {
    find: { ms: 'banyak makan orang', en: 'taken many lives' },
    plain: { ms: 'Sungai tidak makan. Maksudnya: ramai orang mati lemas di situ.', en: 'It means: many people have drowned there.' },
  },
  {
    find: { ms: 'tetamu yang tidak diundang', en: 'uninvited guest' },
    plain: { ms: 'Bukan orang. Maksudnya: hantu atau makhluk halus.', en: 'Not a person. It means a ghost or a spirit.' },
  },
  {
    find: { ms: 'bunian', en: 'bunian' },
    plain: { ms: 'Makhluk halus dalam cerita rakyat Melayu yang dikatakan hidup di hutan dan tidak dapat dilihat.', en: 'Unseen beings in Malay folklore, said to live in the forest.' },
  },
  {
    find: { ms: 'mata jahat', en: 'evil eye' },
    plain: { ms: 'Bukan sakit mata. Maksudnya: pandangan iri hati yang dipercayai membawa nasib malang.', en: 'Not an illness of the eye. It means a jealous look believed to bring bad luck.' },
  },
  {
    find: { ms: 'menutup satu bab', en: 'close a chapter' },
    plain: { ms: 'Maksudnya: satu bahagian hidup telah berakhir.', en: 'It means: one part of life has ended.' },
  },
];
