import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { Text, View } from 'react-native';
import { categoryColor, StoryCard } from '@/components/editorial';
import { ReelPlayer } from '@/components/ReelPlayer';
import { SHORTS } from '@/lib/shorts';
import { AskStory, RateStory, RatingLine, StoryQuiz, VoicePlayer } from '@/components/reading';
import { Button, Empty, Gradient, Kicker, PlaceholderNote, Rule, Screen, Tag } from '@/components/ui';
import { colors, fonts, space } from '@/constants/theme';
import { useNarrator } from '@/lib/narrator';
import { useCategoryLabel, useLang } from '@/lib/i18n';
import { useRatings } from '@/lib/ratings';
import { extrasFor } from '@/lib/storyExtras';
import { readingMinutes, storiesFor, storyById, type Story } from '@/lib/stories';

/** Text article reader: magazine-style layout with a lead paragraph and pull quote. */
export default function Article() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = storyById(id);
  if (!s)
    return (
      <Screen>
        <Empty text="Story not found." />
      </Screen>
    );
  return <ArticleBody key={s.id} s={s} />;
}

function ArticleBody({ s }: { s: Story }) {
  const reel = SHORTS.find((sh) => sh.storyId === s.id);
  // What the voice reads: headline + intro, the saying, then the body paragraphs.
  const spoken = useMemo(() => [`${s.title}. ${s.dek}`, `The pantang larang: ${s.saying}`, ...s.paragraphs], [s]);
  const narrator = useNarrator(spoken);
  const reading = narrator.currentPara - 2; // index into s.paragraphs, or negative
  const extras = extrasFor(s.id);
  const { summaries, mine } = useRatings();
  const { t } = useLang();
  const catLabel = useCategoryLabel();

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
      <Text style={{ fontFamily: fonts.display, fontSize: 38, lineHeight: 44, color: colors.ink }}>{s.title}</Text>
      <Text style={{ fontFamily: fonts.displayItalic, fontSize: 19, lineHeight: 28, color: colors.muted, marginTop: space.md }}>{s.dek}</Text>
      <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line, paddingVertical: space.md, marginTop: space.xl }}>
        <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1.6, color: colors.ink, textTransform: 'uppercase' }}>
          {t('Words by', 'Tulisan')} {s.author}
        </Text>
      </View>
      {s.placeholder && <PlaceholderNote text="Placeholder article. Replace the text in lib/stories.ts." />}

      {reel?.poster != null && <ReelPlayer reel={{ video: reel.video, poster: reel.poster }} title={reel.title} />}
      <VoicePlayer narrator={narrator} />
      <AskStory prompts={extras.prompts} paragraphs={s.paragraphs} />

      <Gradient style={{ padding: space.xl, marginTop: space.xl, borderRadius: 16 }}>
        <Kicker color={colors.gold}>{s.category === 'Jendela Loka' ? t('Around the world', 'Di serata dunia') : t('The pantang larang', 'Pantang larang')}</Kicker>
        <Text style={{ fontFamily: fonts.displayItalic, fontSize: 22, lineHeight: 30, color: colors.parchment }}>
          {s.category === 'Jendela Loka' ? s.saying : `“${s.saying}”`}
        </Text>
      </Gradient>

      <Text style={[{ fontFamily: fonts.sans, fontSize: 18, lineHeight: 30, color: colors.ink, marginTop: space.xl }, reading === 0 && hl]}>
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

      {s.excerpt && (
        <Text style={{ fontFamily: fonts.sansMedium, fontSize: 14, color: colors.muted, marginTop: space.xl }}>
          {t('This is the opening of the article. The full piece is in the SIRAT print issue.', 'Ini permulaan artikel. Artikel penuh ada dalam naskhah cetak SIRAT.')}
        </Text>
      )}
      <StoryQuiz storyId={s.id} questions={extras.quiz} />
      <RateStory key={mine[s.id] ? 'rated' : 'new'} storyId={s.id} summary={summaries[s.id]} mine={mine[s.id]} />

      <Rule ornament />
      <View style={{ alignItems: 'center' }}>
        <Text style={{ fontFamily: fonts.displayItalic, fontSize: 16, color: colors.muted, textAlign: 'center' }}>
          Read it in print, with photographs and the full feature.
        </Text>
        <Button title="Get the SIRAT hardcopy" variant="secondary" onPress={() => router.push('/shop')} style={{ marginTop: space.md }} />
      </View>

      {next && (
        <View style={{ marginTop: space.xxl }}>
          <Kicker>Read next</Kicker>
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
