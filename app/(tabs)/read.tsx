import { router } from 'expo-router';
import { Image, View } from 'react-native';
import { Placeholder } from '@/components/ProductCard';
import { Badge, Body, Card, Empty, ErrorText, Loading, Row, Screen } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { ownedIssueIds } from '@/lib/issues';
import { isMockIssue, issueCover } from '@/lib/mockIssue';
import { rm, shortDate } from '@/lib/money';
import { supabase } from '@/lib/supabase';
import type { Issue } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';

export default function Read() {
  const { session } = useAuth();
  const { data, loading, error } = useQuery(async () => {
    const issues = must<Issue[]>(
      await supabase.from('issues').select('*').eq('published', true).order('issue_number', { ascending: false }),
    );
    return { issues, owned: await ownedIssueIds(session?.user.id) };
  }, [session?.user.id]);

  if (loading) return <Loading />;

  return (
    <Screen>
      <Body muted style={{ marginBottom: 16 }}>
        Read SIRAT online. Prefer paper? The hardcopy is in the Shop.
      </Body>
      <ErrorText text={error} />
      {data?.issues.length === 0 && <Empty text="No online issues yet." />}
      {data?.issues.map((i) => {
        const owned = data.owned.has(i.id) || isMockIssue(i.id);
        const notYet = i.digital_release_date && new Date(i.digital_release_date) > new Date();
        return (
          <Card key={i.id} onPress={() => router.push(`/issue/${i.id}`)} style={{ flexDirection: 'row', gap: 14 }}>
            <View style={{ width: 84 }}>
              {issueCover(i) ? (
                <Image source={issueCover(i)!} style={{ width: 84, aspectRatio: 0.7, borderRadius: 6 }} />
              ) : (
                <Placeholder label={`#${i.issue_number}`} ratio={0.7} />
              )}
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Body muted>Issue {i.issue_number}</Body>
              <Body style={{ fontWeight: '800', fontSize: 16 }}>{i.title}</Body>
              <Row>
                {owned ? (
                  <Badge label={isMockIssue(i.id) ? 'Free to read' : 'In your library'} tone="good" />
                ) : notYet ? (
                  <Badge label={`Online from ${shortDate(i.digital_release_date)}`} tone="warn" />
                ) : (
                  <Badge label={rm(i.digital_price_cents)} />
                )}
              </Row>
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}
