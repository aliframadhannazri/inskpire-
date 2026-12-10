import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, Image, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { Empty, ErrorText, Loading } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { loadPages } from '@/lib/issues';
import { useQuery } from '@/lib/useQuery';

/**
 * In-app reader for a bought issue. Pages are short-lived signed links from a
 * private bucket, there is no download button, and each page carries a light
 * watermark with the reader's email to discourage sharing screenshots.
 */
export default function Reader() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuth();
  const { width, height } = useWindowDimensions();
  const [page, setPage] = useState(1);
  const { data, loading, error } = useQuery(() => loadPages(id), [id]);

  if (loading) return <Loading />;
  if (error) return <ErrorText text={error} />;
  if (!data?.length) return <Empty text="No pages yet." />;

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
        Page {page} of {data.length}
      </Text>
    </View>
  );
}
