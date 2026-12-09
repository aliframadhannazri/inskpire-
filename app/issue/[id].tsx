import { router, useLocalSearchParams } from 'expo-router';
import { Image, ScrollView, View } from 'react-native';
import { Placeholder } from '@/components/ProductCard';
import { Badge, Body, Button, Card, ErrorText, Heading, Loading, Screen, Title } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { loadPages, ownedIssueIds } from '@/lib/issues';
import { isMockIssue, issueCover } from '@/lib/mockIssue';
import { shortDate } from '@/lib/money';
import { supabase } from '@/lib/supabase';
import type { Issue } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';

export default function IssuePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuth();
  const { data, loading, error } = useQuery(async () => {
    const issue = must<Issue>(await supabase.from('issues').select('*').eq('id', id).single());
    // Draft: the mock Issue 1 is free to read for everyone.
    const owned = isMockIssue(id) || (await ownedIssueIds(session?.user.id)).has(id);
    const preview = owned ? [] : (await loadPages(id)).slice(0, issue.preview_pages);
    return { issue, owned, preview };
  }, [id, session?.user.id]);

  if (loading) return <Loading />;
  if (!data) return <Screen><ErrorText text={error ?? 'Issue not found'} /></Screen>;
  const { issue, owned, preview } = data;
  const notYet = issue.digital_release_date && new Date(issue.digital_release_date) > new Date();

  return (
    <Screen>
      <View style={{ alignItems: 'center', marginBottom: 12 }}>
        <View style={{ width: 180 }}>
          {issueCover(issue) ? (
            <Image source={issueCover(issue)!} style={{ width: 180, aspectRatio: 0.7, borderRadius: 8 }} />
          ) : (
            <Placeholder label={`#${issue.issue_number}`} ratio={0.7} />
          )}
        </View>
      </View>
      <Body muted>Issue {issue.issue_number}</Body>
      <Title>{issue.title}</Title>
      <Body>{issue.description}</Body>

      <View style={{ marginTop: 16 }}>
        {owned ? (
          <>
            <Badge label={isMockIssue(issue.id) ? 'Free to read in this draft' : 'In your library'} tone="good" />
            <Button title="Read now" onPress={() => router.push(`/reader/${issue.id}`)} style={{ marginTop: 10 }} />
          </>
        ) : notYet ? (
          <Card>
            <Body>
              The online edition opens on {shortDate(issue.digital_release_date)}. Until then, the hardcopy is available
              in the Shop.
            </Body>
            <Button title="Get the hardcopy" variant="secondary" onPress={() => router.push('/shop')} />
          </Card>
        ) : (
          <Card>
            <Body>The full online edition is coming soon. Enjoy the free preview below, or see the hardcopy in the Shop.</Body>
            <Button title="See the hardcopy" variant="secondary" onPress={() => router.push('/shop')} />
          </Card>
        )}
      </View>

      {!owned && preview.length > 0 && (
        <>
          <Heading>Free preview</Heading>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {preview.map((p) => (
              <Image
                key={p.page}
                source={p.source}
                style={{ width: 200, aspectRatio: 0.7, marginRight: 10, borderRadius: 6, backgroundColor: '#ddd' }}
                resizeMode="cover"
              />
            ))}
          </ScrollView>
        </>
      )}
    </Screen>
  );
}
