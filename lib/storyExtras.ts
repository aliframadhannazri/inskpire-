// Extra reading material for each story: the "Ask about this story" answers and the
// "Mistik atau Logik?" quiz. Keyed by the story id in lib/stories.ts.
//
// ✏️  When the real articles go in, update these answers and questions to match.
//     Each quiz question needs: q (question), options (2–4 choices), answer (the index of
//     the right option, counting from 0) and why (shown after the reader answers).

/** The `…Ms` fields hold the Bahasa Melayu version, shown when the app is in BM. */
export type QuizQuestion = { q: string; options: string[]; answer: number; why: string; qMs?: string; optionsMs?: string[]; whyMs?: string };

export type Prompt = { label: string; answer: string; labelMs?: string; answerMs?: string };

export type StoryExtras = {
  /** Suggested questions with ready answers, drawn from the article. */
  prompts: Prompt[];
  quiz: QuizQuestion[];
};

export const EXTRAS: Record<string, StoryExtras> = {
  'jangan-duduk-atas-bantal': {
    prompts: [
      {
        label: 'Summarise the logic behind this taboo',
        labelMs: 'Ringkaskan logik di sebalik pantang larang ini',
        answerMs:
          'Logik: bantal ialah tempat kita meletakkan kepala, jadi duduk di atasnya dianggap kurang adab. Ia juga soal kebersihan: bantal yang digunakan setiap hari mengumpul kotoran dan kesan dari badan, jadi menjauhkannya dari lantai dan punggung menjaga kebersihannya. Bisul itu amaran yang sesuai untuk kanak-kanak, bukan hukuman sebenar.',
        answer:
          'Logic: the pillow is where we rest our heads, so sitting on it is bad manners. It is also about hygiene: a pillow used every day collects dirt and traces from the body, so keeping it off the floor and out from under people keeps it clean. The boil was a warning sized for a child, not a real punishment.',
      },
      {
        label: 'Explain the cultural context',
        labelMs: 'Terangkan konteks budayanya',
        answerMs:
          'Dalam budaya Melayu, kepala sangat dihormati. Benda yang menyentuh kepala, seperti bantal, turut dihormati. Orang tua menggunakan amaran ringkas dan jelas seperti “nanti tumbuh bisul” untuk mengajar adab kepada kanak-kanak yang masih terlalu kecil untuk penjelasan panjang.',
        answer:
          'In Malay culture the head is held in high regard. Things that touch the head, like the pillow, share some of that respect. Elders used short, vivid warnings like “you’ll get a boil” to teach manners to children who were too young for long explanations.',
      },
      {
        label: 'Myth or logic?',
        labelMs: 'Mistik atau logik?',
        answerMs:
          'Kebanyakannya logik. Tiada kaitan antara duduk atas bantal dengan bisul, tetapi larangan ini melindungi dua perkara sebenar: adab dan kebersihan. Unsur mistik hanyalah bungkusannya, bukan intipatinya.',
        answer:
          'Mostly logic. There is no link between sitting on a pillow and getting a boil, but the rule protects two real things: respect and good manners, and hygiene. The mystical part is the packaging, not the point.',
      },
      {
        label: 'Is this still practised today?',
        labelMs: 'Adakah ia masih diamalkan hari ini?',
        answerMs:
          'Ramai keluarga masih menyebutnya, kadang-kadang separuh bergurau. Walaupun tidak lagi percaya pada bisul, mereka kekal tidak duduk atas bantal kerana ia terasa kurang sopan.',
        answer:
          'Many families still say it, often half-jokingly. Even when people no longer believe in the boil, they keep the habit of not sitting on pillows because it simply feels disrespectful.',
      },
    ],
    quiz: [
      {
        q: 'What do elders say will happen if you sit on a pillow?',
        qMs: 'Menurut orang tua, apa akan berlaku jika anda duduk atas bantal?',
        optionsMs: ['Mimpi buruk', 'Tumbuh bisul', 'Hilang tuah', 'Rambut beruban'],
        whyMs: '“Jangan duduk atas bantal! Nanti tumbuh bisul!” Bisul ialah amaran yang paling terkenal.',
        options: ['You will have bad dreams', 'A boil will grow', 'You will lose your luck', 'Your hair will turn white'],
        answer: 1,
        why: '“Don’t sit on the pillow, or you’ll get a boil!” The boil is the classic warning.',
      },
      {
        q: 'Which value sits at the heart of this rule?',
        qMs: 'Nilai apakah yang menjadi teras larangan ini?',
        optionsMs: ['Hormat kepada kepala dan tempat ia beralas', 'Menjimatkan elektrik', 'Menjaga rumah supaya senyap', 'Menyambut tetamu'],
        whyMs: 'Kepala sangat dihormati, jadi bantal tempat ia beralas juga perlu dijaga adabnya.',
        options: ['Respect for the head and where it rests', 'Saving electricity', 'Keeping the house quiet', 'Welcoming guests'],
        answer: 0,
        why: 'The head is held in high regard, so the pillow it rests on deserves respect too.',
      },
      {
        q: 'What practical reason does the article give?',
        qMs: 'Apakah sebab praktikal yang diberikan dalam artikel?',
        optionsMs: [
          'Bantal menarik ular',
          'Bantal yang digunakan setiap hari mengumpul kotoran, jadi barang peribadi perlu dijaga kebersihannya',
          'Duduk atas bantal menyebabkan sakit belakang',
          'Bantal pernah digunakan sebagai sejadah',
        ],
        whyMs: 'Artikel ini mengajak kita membayangkan bantal yang sarungnya tidak pernah ditukar: lama-kelamaan kotoran dan kesan badan berkumpul. Kebersihan barang peribadi itu penting.',
        options: [
          'Pillows attract snakes',
          'A pillow used every day collects dirt, so personal items need to be kept clean',
          'Sitting on pillows causes back pain',
          'Pillows were used as prayer mats',
        ],
        answer: 1,
        why: 'The article asks you to picture a pillow whose case is never changed: over time dirt and traces from the body build up on it. Keeping personal items clean matters.',
      },
    ],
  },
};

export function extrasFor(id: string): StoryExtras {
  return EXTRAS[id] ?? { prompts: [], quiz: [] };
}
