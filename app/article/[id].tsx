import { FEATURE_STORY_ID } from '@/lib/showcase';
import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { categoryColor, StoryCard } from '@/components/editorial';
import { ReelPlayer } from '@/components/ReelPlayer';
import { UnlockCard } from '@/components/Unlock';
import { SHORTS } from '@/lib/shorts';
import { AskStory, RateStory, RatingLine, StoryQuiz, VoicePlayer } from '@/components/reading';
import { Empty, Gradient, Kicker, PlaceholderNote, Screen, Tag } from '@/components/ui';
import { colors, fonts, space } from '@/constants/theme';
import { useDemoUnlock } from '@/lib/demoUnlock';
import { useNarrator } from '@/lib/narrator';
import { PAGE_RATIO, storyPages } from '@/lib/siratPages';
import { useCategoryLabel, useLang } from '@/lib/i18n';
import { useRatings } from '@/lib/ratings';
import { extrasFor } from '@/lib/storyExtras';
import { readingMinutes, storiesFor, storyById, type Story } from '@/lib/stories';
import { storyDek, storyTitle } from '@/lib/storiesEn';

/** Text article reader: magazine-style layout with a lead paragraph and pull quote. */
export default function Article() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = storyById(id);
  const { t } = useLang();
  if (!s)
    return (
      <Screen>
        <Empty text={t('Story not found.', 'Kisah tidak ditemui.')} />
      </Screen>
    );
  return <ArticleBody key={s.id} s={s} />;
}

function ArticleBody({ s }: { s: Story }) {
  const reel = SHORTS.find((sh) => sh.storyId === s.id);
  // What the voice reads: headline + intro, the saying, then the body paragraphs.
  const spoken = useMemo(() => [`${s.title}. ${s.dek}`, `Pantang larang: ${s.saying}`, ...s.paragraphs], [s]);
  const narrator = useNarrator(spoken);
  const reading = narrator.currentPara - 2; // index into s.paragraphs, or negative
  const extras = extrasFor(s.id);
  const { summaries, mine } = useRatings();
  const { t, lang } = useLang();
  const catLabel = useCategoryLabel();
  const { unlocked } = useDemoUnlock();
  const printed = storyPages(s.id);
  // Like the website: before buying, only the featured story (Sapu Sampah) can be read. Others show the reel and the unlock card.
  const locked = !unlocked && s.id !== FEATURE_STORY_ID;

  const [lead, ...rest] = s.paragraphs;
  const mid = Math.ceil(rest.length / 2);
  // Keep an opening quote mark with the drop cap letter.
  const capLen = /^[“"‘']/.test(lead) ? 2 : 1;
  const siblings = storiesFor(s.issueId).filter((x) => x.id !== s.id);
  const next = siblings[0];

  return (
    <Screen style={{ maxWidth: 680 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.lg }}>
        <Tag label={catLabel(s.category)} color={categoryColor(s.category)} solid />
        <Text style={{ fontFamily: fonts.sansMedium, fontSize: 12, color: colors.muted }}>{readingMinutes(s)} {t('min read', 'min baca')}</Text>
        <View style={{ marginLeft: 'auto' }}>
          <RatingLine s={summaries[s.id]} />
        </View>
      </View>
      <Text style={{ fontFamily: fonts.display, fontSize: 38, lineHeight: 44, color: colors.ink }}>{storyTitle(s, lang)}</Text>
      <Text style={{ fontFamily: fonts.displayItalic, fontSize: 19, lineHeight: 28, color: colors.muted, marginTop: space.md }}>{storyDek(s, lang)}</Text>
      <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line, paddingVertical: space.md, marginTop: space.xl }}>
        <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1.6, color: colors.ink, textTransform: 'uppercase' }}>
          {t('Words by', 'Tulisan')} {s.author}
        </Text>
      </View>
      {s.placeholder && <PlaceholderNote text="Placeholder article. Replace the text in lib/stories.ts." />}

      {reel?.poster != null && <ReelPlayer reel={{ video: reel.video, poster: reel.poster }} title={t(reel.caption[0], reel.caption[1])} />}
      {!locked && <VoicePlayer narrator={narrator} />}
      {!locked && <AskStory prompts={extras.prompts} paragraphs={s.paragraphs} />}

      <Gradient style={{ padding: space.xl, marginTop: space.xl, borderRadius: 16 }}>
        <Kicker color={colors.gold}>{t('The taboo · as said in Malay', 'Pantang larang')}</Kicker>
        <Text style={{ fontFamily: fonts.displayItalic, fontSize: 22, lineHeight: 30, color: colors.parchment }}>
          {`“${s.saying}”`}
        </Text>
      </Gradient>

      {locked ? (
        <>
          <Text style={{ fontFamily: fonts.sansMedium, fontSize: 15, lineHeight: 23, color: colors.muted, marginTop: space.xl }}>
            {t('This story is in the full issue. Unlock SIRAT 01 to read it.', 'Kisah ini ada dalam edisi penuh. Buka SIRAT 01 untuk membacanya.')}
          </Text>
          <UnlockCard />
        </>
      ) : (
      <>
      {lang === 'en' && (
        <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1.4, color: colors.muted, textTransform: 'uppercase', marginTop: space.xl }}>
          The story · in Bahasa Melayu, as printed in SIRAT 01
        </Text>
      )}
      <Text style={[{ fontFamily: fonts.sans, fontSize: 18, lineHeight: 30, color: colors.ink, marginTop: lang === 'en' ? space.sm : space.xl }, reading === 0 && hl]}>
        <Text style={{ fontFamily: fonts.display, fontSize: 44, lineHeight: 30, color: colors.plum }}>{lead.slice(0, capLen)}</Text>
        {lead.slice(capLen)}
      </Text>
      {rest.slice(0, mid).map((p, i) => (
        <Para key={`a${i}`} text={p} on={reading === i + 1} />
      ))}
      {s.pullQuote && (
        <View style={{ borderTopWidth: 2, borderBottomWidth: 2, borderColor: colors.gold, paddingVertical: space.xl, marginVertical: space.xl }}>
          <Text style={{ fontFamily: fonts.displayItalic, fontSize: 24, lineHeight: 33, color: colors.plum, textAlign: 'center' }}>
            “{s.pullQuote}”
          </Text>
        </View>
      )}
      {rest.slice(mid).map((p, i) => (
        <Para key={`b${i}`} text={p} on={reading === mid + i + 1} />
      ))}

      {unlocked && printed.length > 0 ? (
        <PrintedPages pages={printed} title={t('The full story, as printed in SIRAT 01', 'Kisah penuh, seperti dalam cetakan SIRAT 01')} />
      ) : (
        <>
          {s.excerpt && (
            <Text style={{ fontFamily: fonts.sansMedium, fontSize: 14, color: colors.muted, marginTop: space.xl }}>
              {t('This is the opening of the story. Unlock SIRAT 01 to read it in full.', 'Ini permulaan kisah. Buka SIRAT 01 untuk membacanya sepenuhnya.')}
            </Text>
          )}
          <UnlockCard />
        </>
      )}
      <StoryQuiz storyId={s.id} questions={extras.quiz} />
      <RateStory key={mine[s.id] ? 'rated' : 'new'} storyId={s.id} summary={summaries[s.id]} mine={mine[s.id]} />
      </>
      )}


      {next && !locked && (
        <View style={{ marginTop: space.xxl }}>
          <Kicker>{t('Read next', 'Baca seterusnya')}</Kicker>
          <StoryCard s={next} />
        </View>
      )}
    </Screen>
  );
}

/** Soft gold wash on the paragraph the voice is reading. */
const hl = { backgroundColor: colors.goldSoft };

function Para({ text, on }: { text: string; on?: boolean }) {
  return (
    <Text style={[{ fontFamily: fonts.sans, fontSize: 17, lineHeight: 29, color: colors.ink, marginTop: space.lg }, on && hl]}>{text}</Text>
  );
}

/** The story's own pages from the printed magazine, shown once SIRAT 01 is unlocked. */
function PrintedPages({ pages, title }: { pages: ReturnType<typeof storyPages>; title: string }) {
  const [w, setW] = useState(0);
  const { t } = useLang();
  return (
    <View style={{ marginTop: space.xl }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      <Kicker>{title}</Kicker>
      {w > 0 &&
        pages.map((p) => (
          <Image
            key={p.page}
            source={p.source}
            accessibilityLabel={`SIRAT 01, ${t('page', 'halaman')} ${p.page}`}
            style={{ width: w, height: w / PAGE_RATIO, marginTop: space.md, borderRadius: 4, backgroundColor: colors.line }}
            resizeMode="contain"
          />
        ))}
    </View>
  );
}
