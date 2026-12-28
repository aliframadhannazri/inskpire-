import { useLang } from '@/lib/i18n';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Badge, Body, Button, Card, ErrorText, Loading, Screen, Title } from '@/components/ui';
import { shortDate } from '@/lib/money';
import { errorMessage, supabase } from '@/lib/supabase';
import { SUBMISSION_STATUS_LABEL, SUBMISSION_STATUS_LABEL_MS, type Submission } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';

export default function MySubmission() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useLang();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const { data: s, loading, error, reload } = useQuery(
    async () => must<Submission>(await supabase.from('submissions').select('*').eq('id', id).single()),
    [id],
  );

  if (loading) return <Loading />;
  if (!s) return <Screen><ErrorText text={error ?? t('Not found', 'Tidak ditemui')} /></Screen>;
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
      <Badge label={t(SUBMISSION_STATUS_LABEL[s.status], SUBMISSION_STATUS_LABEL_MS[s.status])} tone={s.status === 'selected' ? 'good' : 'neutral'} />
      <Title>{s.title}</Title>
      <Body muted style={{ marginBottom: 12 }}>
        {t('Sent', 'Dihantar')} {shortDate(s.created_at, lang)} · {t('Credit', 'Kredit')}:{' '}
        {s.credit_as === 'pen_name' ? s.pen_name : s.credit_as === 'anonymous' ? t('Anonymous', 'Tanpa nama') : t('Full name', 'Nama penuh')}
      </Body>
      {s.status === 'selected' && (
        <Card>
          <Body style={{ fontWeight: '800' }}>
            {t('Congratulations! Your story was selected', 'Tahniah! Kisah anda telah dipilih')}
            {s.selected_for_issue ? t(` for Issue ${s.selected_for_issue}`, ` untuk Isu ${s.selected_for_issue}`) : ''}.
          </Body>
        </Card>
      )}
      {s.message_to_writer && (
        <Card>
          <Body style={{ fontWeight: '700' }}>{t('A note from the editors', 'Nota daripada editor')}</Body>
          <Body>{s.message_to_writer}</Body>
        </Card>
      )}
      <Card>
        <Body>{s.body}</Body>
      </Card>
      <ErrorText text={msg} />
      {canWithdraw && <Button title={t('Withdraw this story', 'Tarik balik kisah ini')} variant="danger" onPress={withdraw} loading={busy} />}
      <Button title={t('Back', 'Kembali')} variant="secondary" onPress={() => router.back()} />
    </Screen>
  );
}
