// Extra reading material for each story: the "Ask about this story" answers and the
// "Mistik atau Logik?" quiz. Keyed by the story id in lib/stories.ts.
//
// ✏️  When the real articles go in, update these answers and questions to match.
//     Each quiz question needs: q (question), options (2–4 choices), answer (the index of
//     the right option, counting from 0) and why (shown after the reader answers).

export type QuizQuestion = { q: string; options: string[]; answer: number; why: string };

export type Prompt = { label: string; answer: string };

export type StoryExtras = {
  /** Suggested questions with ready answers, drawn from the article. */
  prompts: Prompt[];
  quiz: QuizQuestion[];
};

export const EXTRAS: Record<string, StoryExtras> = {
  'jangan-duduk-atas-bantal': {
    prompts: [
      {
        label: 'Summarise the logic behind this pantang larang',
        answer:
          'Logik: the pillow is where we rest our heads, so sitting on it is a lack of adab. It is also about hygiene: a pillow used every day collects dirt and traces from the body, so keeping it off the floor and out from under people keeps it clean. The boil (bisul) was a warning sized for a child, not a real punishment.',
      },
      {
        label: 'Explain the cultural context',
        answer:
          'In Malay culture the head is held in high regard. Things that touch the head, like the pillow, share some of that respect. Elders used short, vivid warnings like “nanti tumbuh bisul” to teach manners to children who were too young for long explanations.',
      },
      {
        label: 'Mistik atau logik?',
        answer:
          'Mostly logik. There is no link between sitting on a pillow and getting a boil, but the rule protects two real things: respect (adab) and hygiene. The mystical part is the packaging, not the point.',
      },
      {
        label: 'Is this still practised today?',
        answer:
          'Many families still say it, often half-jokingly. Even when people no longer believe in the boil, they keep the habit of not sitting on pillows because it simply feels disrespectful.',
      },
    ],
    quiz: [
      {
        q: 'What do elders say will happen if you sit on a pillow?',
        options: ['You will have bad dreams', 'A boil (bisul) will grow', 'You will lose your luck', 'Your hair will turn white'],
        answer: 1,
        why: '“Jangan duduk atas bantal! Nanti tumbuh bisul!” The boil is the classic warning.',
      },
      {
        q: 'Which value sits at the heart of this rule?',
        options: ['Respect for the head and where it rests', 'Saving electricity', 'Keeping the house quiet', 'Welcoming guests'],
        answer: 0,
        why: 'The head is held in high regard, so the pillow it rests on deserves adab too.',
      },
      {
        q: 'What practical reason does the article give?',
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
  'sweeping-away-luck': {
    prompts: [
      {
        label: 'Summarise the logic behind this pantang larang',
        answer:
          'Logik: the house is cleaned thoroughly before the new year, so there is no need to sweep on the first day. Putting the broom away also gives the family a real day of rest to welcome guests.',
      },
      {
        label: 'Explain the cultural context',
        answer:
          'In Chinese tradition, good fortune (tuah and rezeki) is believed to arrive with the new year. Sweeping on the first morning would “sweep out” that luck through the door, so brooms are hidden and some families sweep inwards if they must clean.',
      },
      {
        label: 'Mistik atau logik?',
        answer:
          'A bit of both. The idea of sweeping luck away is symbolic, but the habit it creates is practical: clean early, then rest and celebrate without chores on the most important day.',
      },
      {
        label: 'What do families do instead?',
        answer:
          'They scrub the house in the days before the new year, then put the broom away. If something must be cleaned on the first day, some sweep towards the centre of the room instead of out the door.',
      },
    ],
    quiz: [
      {
        q: 'When should you avoid sweeping the floor?',
        options: ['Every Friday', 'The first day of Chinese New Year', 'After a wedding', 'During the rainy season'],
        answer: 1,
        why: 'The broom is put away on the first day of the Lunar New Year.',
      },
      {
        q: 'Why is sweeping avoided on that day?',
        options: [
          'It wakes the ancestors',
          'It is believed to sweep good fortune out of the house',
          'Brooms are too expensive',
          'Sweeping causes headaches',
        ],
        answer: 1,
        why: 'Good fortune arrives with the new year, and sweeping would push it straight out the door.',
      },
      {
        q: 'If a family must clean on that day, what do some of them do?',
        options: ['Sweep inwards, towards the centre', 'Sweep only at midnight', 'Use a red broom', 'Ask a neighbour to sweep'],
        answer: 0,
        why: 'Sweeping inwards keeps the luck inside the home.',
      },
    ],
  },
  'scissors-after-sunset': {
    prompts: [
      {
        label: 'Summarise the logic behind this pantang larang',
        answer:
          'Logik: before electricity, evening work was done by oil lamp. Cutting nails in poor light risked cutting fingers, and small clippings on the floor were hard to find and clean.',
      },
      {
        label: 'Explain the cultural context',
        answer:
          'The rule is common in Indian Malaysian homes, where cutting nails at night is said to invite bad luck. A similar rule exists in Malay households, which shows how pantang larang cross community lines when people share the same homes, climate and daily life.',
      },
      {
        label: 'Mistik atau logik?',
        answer:
          'Mostly logik. The “bad luck” is the story, the safety in the dark is the reason. The rule simply outlived the oil lamp.',
      },
      {
        label: 'Which communities share this belief?',
        answer: 'The article highlights Indian and Malay households. Both say not to cut your nails after sunset.',
      },
    ],
    quiz: [
      {
        q: 'When do elders say you should not cut your nails?',
        options: ['Before school', 'After sunset', 'On your birthday', 'During Ramadan only'],
        answer: 1,
        why: 'The rule is about cutting nails after the sun goes down.',
      },
      {
        q: 'What is the practical logic behind it?',
        options: [
          'Nails grow faster at night',
          'Poor lamp light made cutting risky and clippings hard to clean',
          'Scissors rust at night',
          'It disturbs the neighbours',
        ],
        answer: 1,
        why: 'Before electricity, sharp blades in dim light meant cut fingers and lost clippings.',
      },
      {
        q: 'Which communities share this pantang larang?',
        options: ['Indian and Malay', 'Only Chinese', 'Only Iban', 'None, it is new'],
        answer: 0,
        why: 'The article notes it appears in both Indian and Malay households.',
      },
    ],
  },
  'jangan-bersiul-waktu-malam': {
    prompts: [
      {
        label: 'Summarise the logic behind this pantang larang',
        answer:
          'Logik: a quiet village at night can hear a stranger, an animal or a call for help. Whistling breaks that quiet and can draw attention, including from wild animals.',
      },
      {
        label: 'Explain the cultural context',
        answer:
          'Folklore across the region links whistling after maghrib with calling spirits (“benda halus”). Elders hush children quickly, because the whistle is said to call things better left uncalled.',
      },
      {
        label: 'Mistik atau logik?',
        answer:
          'This one sits right in the middle, which is why it is the question of our first podcast episode, Mistik atau Logik? The spirit story is mistik; keeping the night quiet and safe is logik.',
      },
      {
        label: 'Where can I hear more?',
        answer: 'Listen to Episod 1, “Mistik atau Logik?”, in the Podcast tab.',
      },
    ],
    quiz: [
      {
        q: 'What are you told not to do at night?',
        options: ['Sing loudly', 'Whistle', 'Open windows', 'Cook rice'],
        answer: 1,
        why: '“Jangan bersiul waktu malam.” Whistling after dark is the pantang larang.',
      },
      {
        q: 'What does folklore say a night-time whistle might call?',
        options: ['Rain', 'Spirits (benda halus)', 'Good fortune', 'Lost pets'],
        answer: 1,
        why: 'The whistle is said to call spirits that are better left uncalled.',
      },
      {
        q: 'What is the practical side of keeping quiet at night?',
        options: [
          'Saving your voice',
          'A quiet village can hear danger, strangers or calls for help',
          'Whistling is rude to guests',
          'It keeps mosquitoes away',
        ],
        answer: 1,
        why: 'Quiet nights let people hear a stranger, an animal or someone calling for help.',
      },
    ],
  },
};

export function extrasFor(id: string): StoryExtras {
  return EXTRAS[id] ?? { prompts: [], quiz: [] };
}
