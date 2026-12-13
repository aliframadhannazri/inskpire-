import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { categoryColor, StoryCard } from '@/components/editorial';
import { Button, Empty, Kicker, PlaceholderNote, Rule, Screen, Tag } from '@/components/ui';
import { colors, fonts, space } from '@/constants/theme';
import { readingMinutes, storiesFor, storyById } from '@/lib/stories';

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

  const [lead, ...rest] = s.paragraphs;
  const mid = Math.ceil(rest.length / 2);
  // Keep an opening quote mark with the drop cap letter.
  const capLen = /^[“"‘']/.test(lead) ? 2 : 1;
  const siblings = storiesFor(s.issueId).filter((x) => x.id !== s.id);
  const next = siblings[0];

  return (
    <Screen style={{ maxWidth: 680 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.lg }}>
        <Tag label={s.category} color={categoryColor(s.category)} solid />
        <Text style={{ fontFamily: fonts.sansMedium, fontSize: 12, color: colors.muted }}>{readingMinutes(s)} min read</Text>
      </View>
      <Text style={{ fontFamily: fonts.display, fontSize: 38, lineHeight: 44, color: colors.ink }}>{s.title}</Text>
      <Text style={{ fontFamily: fonts.displayItalic, fontSize: 19, lineHeight: 28, color: colors.muted, marginTop: space.md }}>{s.dek}</Text>
      <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line, paddingVertical: space.md, marginTop: space.xl }}>
        <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1.6, color: colors.ink, textTransform: 'uppercase' }}>
          Words by {s.author}
        </Text>
      </View>
      {s.placeholder && <PlaceholderNote text="Placeholder article. Replace the text in lib/stories.ts." />}

      <View style={{ backgroundColor: colors.plum, padding: space.xl, marginTop: space.xl }}>
        <Kicker color={colors.gold}>{s.category === 'Jendela Loka' ? 'Around the world' : 'The pantang larang'}</Kicker>
        <Text style={{ fontFamily: fonts.displayItalic, fontSize: 22, lineHeight: 30, color: colors.parchment }}>
          {s.category === 'Jendela Loka' ? s.saying : `“${s.saying}”`}
        </Text>
      </View>

      <Text style={{ fontFamily: fonts.sans, fontSize: 18, lineHeight: 30, color: colors.ink, marginTop: space.xl }}>
        <Text style={{ fontFamily: fonts.display, fontSize: 44, lineHeight: 30, color: colors.plum }}>{lead.slice(0, capLen)}</Text>
        {lead.slice(capLen)}
      </Text>
      {rest.slice(0, mid).map((p, i) => (
        <Para key={`a${i}`} text={p} />
      ))}
      {s.pullQuote && (
        <View style={{ borderTopWidth: 2, borderBottomWidth: 2, borderColor: colors.gold, paddingVertical: space.xl, marginVertical: space.xl }}>
          <Text style={{ fontFamily: fonts.displayItalic, fontSize: 24, lineHeight: 33, color: colors.plum, textAlign: 'center' }}>
            “{s.pullQuote}”
          </Text>
        </View>
      )}
      {rest.slice(mid).map((p, i) => (
        <Para key={`b${i}`} text={p} />
      ))}

      {s.excerpt && (
        <Text style={{ fontFamily: fonts.sansMedium, fontSize: 14, color: colors.muted, marginTop: space.xl }}>
          This is the opening of the article. The full piece is in the SIRAT print issue.
        </Text>
      )}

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

function Para({ text }: { text: string }) {
  return <Text style={{ fontFamily: fonts.sans, fontSize: 17, lineHeight: 29, color: colors.ink, marginTop: space.lg }}>{text}</Text>;
}
