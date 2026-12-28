// English titles and standfirsts for the SIRAT 01 stories (same wording as the website).
// The article text itself stays in Bahasa Melayu, as printed.

export const STORY_EN: Record<string, { title: string; dek: string }> = {
  "jangan-bersiul-dalam-rumah": {
    "title": "Don’t Whistle Indoors, a Snake May Be Waiting…",
    "dek": "Can a whistle really call a snake? And why a snake, not a cat or a gecko?"
  },
  "bersimpuh-atau-bersila": {
    "title": "Kneel or Cross-Legged: Malay Custom, Religion or Just Perception?",
    "dek": "Since when did the way you sit decide whether you have manners?"
  },
  "jangan-duduk-atas-bantal": {
    "title": "Don’t Sit on the Pillow! You’ll Get a Boil!",
    "dek": "A small taboo with more than one meaning: upbringing, hygiene, good manners and the bond between generations."
  },
  "langkah-bendul": {
    "title": "A Divided Blessing: Unpacking the Langkah Bendul Dilemma Between Social Pressure and the Freedom to Choose",
    "dek": "When a younger sibling marries first: custom, social pressure and the freedom to choose."
  },
  "sapu-malam-rezeki-lari": {
    "title": "Sweeping at Night, Losing Your Fortune?",
    "dek": "By the dim light of an oil lamp, coins were easily swept out with the dust."
  },
  "jangan-menyanyi-di-dapur": {
    "title": "Don’t Sing in the Kitchen, or You’ll Marry an Old Man!",
    "dek": "Why is singing while cooking tied to who you marry? An old myth, or hidden advice?"
  },
  "dah-senja-masuk-rumah": {
    "title": "It’s Dusk, Come Inside! Old Myth or Meaningful Advice?",
    "dek": "Before street lights, coming home before dark was about keeping children safe."
  },
  "bila-seks-jadi-tabu": {
    "title": "When Sex Is Taboo, Who Teaches Us",
    "dek": "Too shy to ask at home, teenagers ask their phones. Who should really guide them?"
  },
  "pantang-44-hari": {
    "title": "The 44-Day Confinement: Eat Wrong, Heal Slow?",
    "dek": "Eggs, seafood, cucumber: which confinement food rules actually help a new mother heal?"
  },
  "orang-tua-makan-dahulu": {
    "title": "Why Do Elders Eat First at a Chinese Family Meal?",
    "dek": "Chopsticks can be picked up and put down; the respect behind the rule is what lasts."
  },
  "angka-4": {
    "title": "The Number 4: Why Can a Number Bring Fear?",
    "dek": "In Mandarin, four (sì) sounds almost like death (sǐ). Meet tetraphobia."
  },
  "tangisan-tahun-baharu-cina": {
    "title": "A Child’s Tears on Chinese New Year: a Sign of Bad Luck?",
    "dek": "Why a crying child on the first morning worries some families, and what science says."
  },
  "kematian-bukan-pengakhiran": {
    "title": "Death Is Not the End",
    "dek": "Chinese mourning customs, Qingming, and the memories that live on in a family."
  },
  "hadiah-jam-tangan": {
    "title": "Gift or Omen of Death? Anatomy of the Taboo on Giving a Watch",
    "dek": "Why some people pay a token ringgit so a watch counts as bought, not given."
  },
  "sebulan-tanpa-mandi": {
    "title": "A Month Without Bathing? The Chinese Postpartum Secret",
    "dek": "Zuo Yue Zi, the 30-day confinement: a tradition worth keeping, but not at the cost of a mother’s health."
  },
  "cermin-menghadap-katil": {
    "title": "The Feng Shui Mystery of the Mirror Facing the Bed",
    "dek": "Waking at midnight to your own reflection, and the belief in qi behind the rule."
  },
  "terpijak-kaki-sentuh-kepala": {
    "title": "Step on a Foot, Touch Your Head: What Does This Gesture Mean?",
    "dek": "Charan Sparsh: a small gesture of apology that carries humility and respect."
  },
  "lipat-daun-pisang": {
    "title": "Fold the Banana Leaf, Mind Your Manners",
    "dek": "Which way you fold the leaf after a meal can say thank you, or something sadder."
  },
  "jathagam": {
    "title": "Love Against Tradition? When the Jathagam Decides",
    "dek": "Hindu Tamil birth charts, the ten poruththam, and families who see them differently."
  },
  "warisan-tradisi": {
    "title": "Inherited Tradition, a Generation’s Sacrifice",
    "dek": "Choosing a partner in some Indian families, between parents’ blessing and personal choice."
  },
  "benda-jatuh-petanda-buruk": {
    "title": "When Something Falls, Is Something Bad About to Happen?",
    "dek": "Shagun and Ashagun: good and bad omens in Indian family belief."
  },
  "gerhana-ibu-mengandung": {
    "title": "During an Eclipse, Expectant Mothers May Not Go Out. Why?",
    "dek": "The legend of Rahu and Ketu, and whether an eclipse can really harm an unborn baby."
  },
  "mata-jahat": {
    "title": "The Evil Eye: When a Glance Brings Harm",
    "dek": "Kan Drishti: the Tamil belief that envious praise can bring misfortune."
  },
  "pantang-ibu-lepas-bersalin": {
    "title": "After Childbirth, So Many Rules to Keep. What Really Happens in Indian Families?",
    "dek": "Rest, warm food and family care are good; the trouble is the silence around the rules."
  },
  "potong-kuku-waktu-malam": {
    "title": "The Hidden Meaning of Not Cutting Nails at Night",
    "dek": "How can a few nail clippings bring bad luck? A belief passed down through generations."
  }
};

type Titled = { id: string; title: string; dek: string };
/** Story headline in the reader's language (BM is the printed one). */
export const storyTitle = (s: Titled, lang: 'ms' | 'en') => (lang === 'en' ? STORY_EN[s.id]?.title ?? s.title : s.title);
/** Story standfirst in the reader's language. */
export const storyDek = (s: Titled, lang: 'ms' | 'en') => (lang === 'en' ? STORY_EN[s.id]?.dek ?? s.dek : s.dek);
