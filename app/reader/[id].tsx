import { useLang } from '@/lib/i18n';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, Image, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { UnlockCard } from '@/components/Unlock';
import { Empty, ErrorText, Loading, Screen } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { demoOwns, useDemoUnlock } from '@/lib/demoUnlock';
import { loadPages, ownedIssueIds } from '@/lib/issues';
import { isMockIssue } from '@/lib/mockIssue';
import { SIRAT01_PAGES } from '@/lib/siratPages';
import { useQuery } from '@/lib/useQuery';
import { orOffline } from '@/lib/offline';

/**
 * In-app reader for a bought issue. Pages are short-lived signed links from a
 * private bucket, there is no download button, and each page carries a light
 * watermark with the reader's email to discourage sharing screenshots.
 */
export default function Reader() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuth();
  const { t } = useLang();
  const { unlocked } = useDemoUnlock();
  const { width, height } = useWindowDimensions();
  const [page, setPage] = useState(1);
  // Pages only load for someone who has unlocked the issue.
  const { data, loading, error } = useQuery(async () => {
    const owned = demoOwns(unlocked, id) || (await orOffline(async () => (await ownedIssueIds(session?.user.id)).has(id), false));
    if (!owned) return null;
    // Uploaded pages if the database has them, else the bundled SIRAT 01 pages.
    return await orOffline(() => loadPages(id), isMockIssue(id) ? SIRAT01_PAGES : []);
  }, [id, session?.user.id, unlocked]);

  if (loading) return <Loading />;
  if (error) return <ErrorText text={error} />;
  if (data === null)
    return (
      <Screen>
        <UnlockCard />
      </Screen>
    );
  if (!data?.length) return <Empty text={t('No pages yet.', 'Belum ada halaman.')} />;

  const mark = session?.user.email ?? '';

  return (
    <View style={{ flex: 1, backgroundColor: '#111' }}>
      <FlatList
        data={data}
        horizontal
        pagingEnabled
        keyExtractor={(p) => String(p.page)}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width) + 1)}
        renderItem={({ item }) => (
          <ScrollView
            style={{ width, height: height - 140 }}
            contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center' }}
            maximumZoomScale={3}
            minimumZoomScale={1}
            centerContent>
            <Image source={item.source} style={{ width, height: height - 160 }} resizeMode="contain" />
            {!!mark && (
            <Text
              pointerEvents="none"
              style={{
                position: 'absolute',
                bottom: 24,
                alignSelf: 'center',
                color: 'rgba(255,255,255,0.35)',
                fontSize: 11,
              }}>
              Licensed to {mark}
            </Text>
            )}
          </ScrollView>
        )}
      />
      <Text style={{ color: '#aaa', textAlign: 'center', padding: 10 }}>
        Page {data[page - 1]?.page ?? page} · {page} / {data.length}
      </Text>
    </View>
  );
}
