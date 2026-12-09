import { router } from 'expo-router';
import { AdminGate } from '@/components/AdminGate';
import { Badge, Body, Button, Card, ErrorText, Loading, Row, Screen } from '@/components/ui';
import { rm, shortDate } from '@/lib/money';
import { supabase } from '@/lib/supabase';
import type { Issue } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';

export default function AdminIssues() {
  const { data, loading, error } = useQuery(async () =>
    must<(Issue & { issue_pages: { count: number }[] })[]>(
      await supabase.from('issues').select('*, issue_pages(count)').order('issue_number', { ascending: false }),
    ),
  );
  return (
    <AdminGate>
      <Screen>
        <Button title="Add issue" onPress={() => router.push('/admin/issue-edit')} />
        <ErrorText text={error} />
        {loading && <Loading />}
        {data?.map((i) => (
          <Card key={i.id} onPress={() => router.push({ pathname: '/admin/issue-edit', params: { id: i.id } })}>
            <Body style={{ fontWeight: '800' }}>
              #{i.issue_number} {i.title}
            </Body>
            <Row style={{ marginTop: 6, flexWrap: 'wrap' }}>
              <Badge label={i.published ? 'Published' : 'Draft'} tone={i.published ? 'good' : 'warn'} />
              <Badge label={`${i.issue_pages?.[0]?.count ?? 0} pages`} />
              <Badge label={rm(i.digital_price_cents)} />
              {i.digital_release_date && <Badge label={`Online ${shortDate(i.digital_release_date)}`} />}
            </Row>
          </Card>
        ))}
      </Screen>
    </AdminGate>
  );
}
