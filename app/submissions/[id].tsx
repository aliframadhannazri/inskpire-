import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Badge, Body, Button, Card, ErrorText, Loading, Screen, Title } from '@/components/ui';
import { shortDate } from '@/lib/money';
import { errorMessage, supabase } from '@/lib/supabase';
import { SUBMISSION_STATUS_LABEL, type Submission } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';

export default function MySubmission() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const { data: s, loading, error, reload } = useQuery(
    async () => must<Submission>(await supabase.from('submissions').select('*').eq('id', id).single()),
    [id],
  );

  if (loading) return <Loading />;
  if (!s) return <Screen><ErrorText text={error ?? 'Not found'} /></Screen>;
  const canWithdraw = ['received', 'in_review', 'shortlisted'].includes(s.status);

  async function withdraw() {
    setBusy(true);
    try {
      const { error } = await supabase.rpc('withdraw_submission', { p_id: s!.id });
      if (error) throw error;
      await reload();
    } catch (e) {
      setMsg(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Badge label={SUBMISSION_STATUS_LABEL[s.status]} tone={s.status === 'selected' ? 'good' : 'neutral'} />
      <Title>{s.title}</Title>
      <Body muted style={{ marginBottom: 12 }}>
        Sent {shortDate(s.created_at)} · Credit: {s.credit_as === 'pen_name' ? s.pen_name : s.credit_as === 'anonymous' ? 'Anonymous' : 'Full name'}
      </Body>
      {s.status === 'selected' && (
        <Card>
          <Body style={{ fontWeight: '800' }}>
            Congratulations! Your story was selected{s.selected_for_issue ? ` for Issue ${s.selected_for_issue}` : ''}.
          </Body>
        </Card>
      )}
      {s.message_to_writer && (
        <Card>
          <Body style={{ fontWeight: '700' }}>A note from the editors</Body>
          <Body>{s.message_to_writer}</Body>
        </Card>
      )}
      <Card>
        <Body>{s.body}</Body>
      </Card>
      <ErrorText text={msg} />
      {canWithdraw && <Button title="Withdraw this story" variant="danger" onPress={withdraw} loading={busy} />}
      <Button title="Back" variant="secondary" onPress={() => router.back()} />
    </Screen>
  );
}
