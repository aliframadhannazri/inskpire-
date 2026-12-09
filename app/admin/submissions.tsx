import { router } from 'expo-router';
import { useState } from 'react';
import { AdminGate } from '@/components/AdminGate';
import { Badge, Body, Button, Card, Chip, Empty, ErrorText, Field, Heading, Loading, Row, Screen } from '@/components/ui';
import { shortDate } from '@/lib/money';
import { errorMessage, supabase } from '@/lib/supabase';
import { SUBMISSION_STATUS_LABEL, type Submission, type SubmissionStatus, type Theme } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';

const FILTERS: { key: SubmissionStatus | 'open'; label: string }[] = [
  { key: 'open', label: 'To review' },
  { key: 'shortlisted', label: 'Shortlisted' },
  { key: 'selected', label: 'Selected' },
  { key: 'not_selected', label: 'Declined' },
];

export default function AdminSubmissions() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['key']>('open');
  const [editingTheme, setEditingTheme] = useState(false);
  const [tTitle, setTTitle] = useState('');
  const [tDesc, setTDesc] = useState('');
  const [tDeadline, setTDeadline] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const { data, loading, error, reload } = useQuery(async () => {
    let q = supabase.from('submissions').select('*').order('created_at', { ascending: true });
    q = filter === 'open' ? q.in('status', ['received', 'in_review']) : q.eq('status', filter);
    const [subs, themes] = await Promise.all([
      q,
      supabase.from('submission_themes').select('*').eq('active', true).order('created_at', { ascending: false }).limit(1),
    ]);
    return { subs: must<Submission[]>(subs), theme: must<Theme[]>(themes)[0] ?? null };
  }, [filter]);

  async function saveTheme() {
    setMsg(null);
    try {
      // One active theme at a time: retire the old one, add the new one.
      await supabase.from('submission_themes').update({ active: false }).eq('active', true);
      const { error } = await supabase
        .from('submission_themes')
        .insert({ title: tTitle.trim(), description: tDesc.trim(), deadline: tDeadline.trim() || null, active: true });
      if (error) throw error;
      setEditingTheme(false);
      reload();
    } catch (e) {
      setMsg(errorMessage(e));
    }
  }

  return (
    <AdminGate>
      <Screen>
        <Heading>Current theme</Heading>
        {editingTheme ? (
          <Card>
            <Field label="Theme title" value={tTitle} onChangeText={setTTitle} />
            <Field label="Description" value={tDesc} onChangeText={setTDesc} multiline />
            <Field label="Deadline" value={tDeadline} onChangeText={setTDeadline} placeholder="YYYY-MM-DD" />
            <ErrorText text={msg} />
            <Button title="Publish new theme" onPress={saveTheme} />
            <Button title="Cancel" variant="secondary" onPress={() => setEditingTheme(false)} />
          </Card>
        ) : (
          <Card>
            <Body style={{ fontWeight: '800' }}>{data?.theme?.title ?? 'No active theme'}</Body>
            {data?.theme?.deadline && <Body muted>Deadline {shortDate(data.theme.deadline)}</Body>}
            <Button
              title="Set a new theme"
              variant="secondary"
              onPress={() => {
                setTTitle('');
                setTDesc('');
                setTDeadline('');
                setEditingTheme(true);
              }}
            />
          </Card>
        )}

        <Heading>Stories</Heading>
        <Row style={{ marginBottom: 12, flexWrap: 'wrap' }}>
          {FILTERS.map((f) => (
            <Chip key={f.key} label={f.label} selected={filter === f.key} onPress={() => setFilter(f.key)} />
          ))}
        </Row>
        <ErrorText text={error} />
        {loading ? <Loading /> : data?.subs.length === 0 ? <Empty text="Nothing here." /> : null}
        {data?.subs.map((s) => (
          <Card key={s.id} onPress={() => router.push({ pathname: '/admin/submission-review', params: { id: s.id } })}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Body style={{ fontWeight: '700', flex: 1 }}>{s.title}</Body>
              <Badge label={SUBMISSION_STATUS_LABEL[s.status]} />
            </Row>
            <Body muted numberOfLines={2}>
              {s.body}
            </Body>
            <Body muted>Received {shortDate(s.created_at)}</Body>
          </Card>
        ))}
      </Screen>
    </AdminGate>
  );
}
