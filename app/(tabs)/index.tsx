import { router } from 'expo-router';
import { Image, View } from 'react-native';
import { Placeholder, ProductCard } from '@/components/ProductCard';
import { Badge, Body, Button, Card, ErrorText, Heading, Loading, Screen, Title } from '@/components/ui';
import { colors } from '@/constants/theme';
import { issueCover } from '@/lib/mockIssue';
import { shortDate } from '@/lib/money';
import { isConfigured, supabase } from '@/lib/supabase';
import type { Issue, Product, Theme } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';

export default function Home() {
  const { data, loading, error } = useQuery(async () => {
    const [issues, products, themes] = await Promise.all([
      supabase.from('issues').select('*').eq('published', true).order('issue_number', { ascending: false }).limit(1),
      supabase.from('products').select('*').eq('active', true).eq('featured', true).limit(4),
      supabase.from('submission_themes').select('*').eq('active', true).order('created_at', { ascending: false }).limit(1),
    ]);
    return {
      issue: must<Issue[]>(issues)[0] ?? null,
      featured: must<Product[]>(products),
      theme: must<Theme[]>(themes)[0] ?? null,
    };
  });

  if (!isConfigured)
    return (
      <Screen>
        <Title>Almost there</Title>
        <Body>
          The app isn't connected to its database yet. Add your Supabase URL and key to the .env file (see README), then
          restart the app.
        </Body>
      </Screen>
    );
  if (loading) return <Loading />;

  return (
    <Screen>
      <Title>SIRAT, in your pocket</Title>
      <Body muted>The printed magazine stays at the heart of what we do. Here you can shop, read online and share your story.</Body>
      <ErrorText text={error} />

      {data?.issue && (
        <>
          <Heading>Latest issue</Heading>
          <Card onPress={() => router.push(`/issue/${data.issue!.id}`)} style={{ flexDirection: 'row', gap: 14 }}>
            <View style={{ width: 96 }}>
              {issueCover(data.issue) ? (
                <Image source={issueCover(data.issue)!} style={{ width: 96, aspectRatio: 0.7, borderRadius: 6 }} />
              ) : (
                <Placeholder label={`#${data.issue.issue_number}`} ratio={0.7} />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Badge label={`Issue ${data.issue.issue_number}`} />
              <Body style={{ fontWeight: '800', fontSize: 17, marginTop: 6 }}>{data.issue.title}</Body>
              <Body muted numberOfLines={3}>
                {data.issue.description}
              </Body>
            </View>
          </Card>
          <Button title="Get the hardcopy" onPress={() => router.push('/shop')} />
        </>
      )}

      {!!data?.featured.length && (
        <>
          <Heading>Featured in the shop</Heading>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {data.featured.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </View>
        </>
      )}

      {data?.theme && (
        <>
          <Heading>Share your story</Heading>
          <Card style={{ backgroundColor: colors.accentSoft, borderColor: colors.accentSoft }}>
            <Body style={{ fontWeight: '800', fontSize: 17 }}>{data.theme.title}</Body>
            <Body style={{ marginVertical: 6 }}>{data.theme.description}</Body>
            {data.theme.deadline && <Body muted>Deadline: {shortDate(data.theme.deadline)}</Body>}
            <Button title="Submit your story" onPress={() => router.push('/submit')} style={{ marginTop: 10 }} />
          </Card>
        </>
      )}
    </Screen>
  );
}
