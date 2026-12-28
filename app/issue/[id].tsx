import { router, useLocalSearchParams } from 'expo-router';
import { Image, Text, View } from 'react-native';
import { Placeholder } from '@/components/ProductCard';
import { UnlockCard } from '@/components/Unlock';
import { Badge, Body, Button, Card, ErrorText, Loading, Screen, Title } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { demoOwns, useDemoUnlock } from '@/lib/demoUnlock';
import { ownedIssueIds } from '@/lib/issues';
import { colors, fonts, space } from '@/constants/theme';
import { EDITORIAL_NOTE_SHORT, NOTE_TITLE } from '@/lib/editorialNote';
import { issueCover, isMockIssue } from '@/lib/mockIssue';
import { shortDate } from '@/lib/money';
import { supabase } from '@/lib/supabase';
import type { Issue } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';
import { useLang } from '@/lib/i18n';
import { OFFLINE_ISSUE, orOffline } from '@/lib/offline';

export default function IssuePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuth();
  const { unlocked } = useDemoUnlock();
  const { t } = useLang();
  const { data, loading, error } = useQuery(async () => {
    const issue = await orOffline(async () => must<Issue>(await supabase.from('issues').select('*').eq('id', id).single()), OFFLINE_ISSUE);
    // No free pages: the full issue unlocks for RM13.90 (see components/Unlock.tsx).
    const owned = await orOffline(async () => (await ownedIssueIds(session?.user.id)).has(id), false);
    return { issue, owned };
  }, [id, session?.user.id]);

  if (loading) return <Loading />;
  if (!data) return <Screen><ErrorText text={error ?? t('Issue not found', 'Isu tidak ditemui')} /></Screen>;
  const { issue } = data;
  const owned = data.owned || demoOwns(unlocked, issue.id);
  const notYet = issue.digital_release_date && new Date(issue.digital_release_date) > new Date();

  return (
    <Screen>
      <View style={{ alignItems: 'center', marginBottom: 12 }}>
        <View style={{ width: 180 }}>
          {issueCover(issue) ? (
            <Image source={issueCover(issue)!} style={{ width: 180, height: 257 }} />
          ) : (
            <Placeholder label={`#${issue.issue_number}`} ratio={0.7} />
          )}
        </View>
      </View>
      <Body muted>{t('Issue', 'Isu')} {issue.issue_number}</Body>
      <Title>{issue.title}</Title>
      <Body>{issue.description}</Body>

      <View style={{ marginTop: 16 }}>
        {owned ? (
          <>
            <Badge label={t('In your library', 'Dalam koleksi anda')} tone="good" />
            <Button title={t('Read now', 'Baca sekarang')} onPress={() => router.push(`/reader/${issue.id}`)} style={{ marginTop: 10 }} />
          </>
        ) : notYet ? (
          <Card>
            <Body>
              {t(
                `The online edition opens on ${shortDate(issue.digital_release_date)}. Until then, the hardcopy is available in the Shop.`,
                `Edisi dalam talian dibuka pada ${shortDate(issue.digital_release_date, 'ms')}. Sementara itu, naskhah bercetak boleh didapati di Kedai.`,
              )}
            </Body>
            <Button title={t('Get the hardcopy', 'Dapatkan naskhah bercetak')} variant="secondary" onPress={() => router.push('/shop')} />
          </Card>
        ) : (
          <UnlockCard showCover={false} />
        )}
      </View>

      {isMockIssue(issue.id) && (
        <Text style={{ fontFamily: fonts.sans, fontSize: 13, lineHeight: 21, color: colors.muted, marginTop: space.xl }}>
          <Text style={{ fontFamily: fonts.sansSemi, color: colors.ink }}>{t(...NOTE_TITLE)}. </Text>
          {t(...EDITORIAL_NOTE_SHORT)}
        </Text>
      )}
    </Screen>
  );
}
