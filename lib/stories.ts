import { MOCK_ISSUE_ID } from './mockIssue';

// Featured pantang larang stories for SIRAT Issue 1, shown in Home and Read.
//
// ✏️  PLACEHOLDER CONTENT. To put in the real articles, edit the entries below:
//     change the title, dek (one-line intro), author and paragraphs. Reading time
//     is worked out automatically from the length of the text.
//     To add a story, copy one { ... } block and give it a new id.

export type Category = 'Malay heritage' | 'Chinese heritage' | 'Indian heritage' | 'Folklore';

export const CATEGORIES: Category[] = ['Malay heritage', 'Chinese heritage', 'Indian heritage', 'Folklore'];

export type Story = {
  id: string;
  issueId: string;
  category: Category;
  /** The pantang larang itself, in its original wording. */
  saying: string;
  title: string;
  dek: string;
  author: string;
  pullQuote?: string;
  paragraphs: string[];
  placeholder?: boolean;
};

export const STORIES: Story[] = [
  {
    id: 'jangan-duduk-atas-bantal',
    issueId: MOCK_ISSUE_ID,
    category: 'Malay heritage',
    saying: 'Jangan duduk di atas bantal, nanti tumbuh bisul.',
    title: 'The Pillow You Must Not Sit On',
    dek: 'A boil as punishment for sitting on a pillow? We asked our grandmothers what they really meant.',
    author: 'SIRAT editorial team',
    pullQuote: 'The warning was never about the boil. It was about respect for the place we lay our heads.',
    placeholder: true,
    paragraphs: [
      'Almost every Malay household has heard it: do not sit on a pillow, or a boil will grow. As children we took it literally, and checked our skin nervously the morning after breaking the rule.',
      'Ask the older generation and a gentler meaning appears. The pillow is where the head rests, and the head is held in high regard. Sitting on it treats something honoured as something common. The boil was simply a warning sized for a child.',
      'There is a practical side too. Pillows were often handmade, stuffed with kapok and hard to replace. A rule that kept them clean and in shape saved a family money and effort.',
      'This is placeholder text for the draft app. The final feature will include interviews, photographs and the stories readers sent in for this issue.',
    ],
  },
  {
    id: 'sweeping-away-luck',
    issueId: MOCK_ISSUE_ID,
    category: 'Chinese heritage',
    saying: 'Do not sweep the floor on the first day of Chinese New Year.',
    title: 'Sweeping Away the Luck',
    dek: 'Why the broom is hidden on the first morning of the Lunar New Year, and what families do instead.',
    author: 'SIRAT editorial team',
    pullQuote: 'Clean the house before the new year arrives, then let the good fortune settle in.',
    placeholder: true,
    paragraphs: [
      'In many Chinese Malaysian homes the house is scrubbed from top to bottom in the days before the new year. Then, on the first day, the broom is put away.',
      'The belief is simple: good fortune arrives with the new year, and sweeping on that day would push it straight out of the door. Some families even sweep inwards, towards the centre of the room, if they must clean at all.',
      'Behind the rule sits a lovely idea, that a household should pause, rest and welcome guests instead of working on the first day of the year.',
      'This is placeholder text for the draft app. The final feature will include voices from families in Penang, Ipoh and Kuala Lumpur.',
    ],
  },
  {
    id: 'scissors-after-sunset',
    issueId: MOCK_ISSUE_ID,
    category: 'Indian heritage',
    saying: 'Do not cut your nails after sunset.',
    title: 'Why Grandmother Hid the Scissors After Sunset',
    dek: 'A rule shared by Indian and Malay households alike, and the lamp-lit reason behind it.',
    author: 'SIRAT editorial team',
    pullQuote: 'Before electricity, the dark made small tasks dangerous. The rule outlived the reason.',
    placeholder: true,
    paragraphs: [
      'In many Indian Malaysian homes, nail clippers vanish once the sun goes down. Cut your nails at night, the elders say, and you invite bad luck into the house.',
      'Long before electric lights, evening work was done by the glow of an oil lamp. Sharp blades in poor light meant cut fingers, and stray clippings on the floor were hard to find and clean.',
      'Interestingly, a similar rule appears in Malay households too. It is a reminder that many pantang larang cross community lines, shaped by the same climate, homes and daily life.',
      'This is placeholder text for the draft app. The final feature will compare versions of this belief across communities.',
    ],
  },
  {
    id: 'jangan-bersiul-waktu-malam',
    issueId: MOCK_ISSUE_ID,
    category: 'Folklore',
    saying: 'Jangan bersiul waktu malam.',
    title: 'Who Answers When You Whistle at Night?',
    dek: 'Mistik atau logik? The night-time whistle, the spirits it is said to call, and the quiet it protects.',
    author: 'SIRAT editorial team',
    pullQuote: 'Some rules are stories we tell so the night stays quiet enough to hear danger coming.',
    placeholder: true,
    paragraphs: [
      'Whistle after dark in a kampung and someone will hush you quickly. The whistle, they say, calls things that are better left uncalled.',
      'Folklore across the region links night-time whistling with spirits. Yet there is logic underneath: a quiet village at night can hear a stranger, an animal or a call for help.',
      'This is the question at the heart of our first podcast episode, Mistik atau Logik? Listen in the Podcast tab.',
      'This is placeholder text for the draft app.',
    ],
  },
];

const WORDS_PER_MINUTE = 200;

export function readingMinutes(s: Story) {
  const words = s.paragraphs.join(' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function storiesFor(issueId: string) {
  return STORIES.filter((s) => s.issueId === issueId);
}

export function storyById(id: string | undefined) {
  return STORIES.find((s) => s.id === id);
}
