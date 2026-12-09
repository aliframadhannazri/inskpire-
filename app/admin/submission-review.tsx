import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image } from 'react-native';
import { AdminGate } from '@/components/AdminGate';
import { Badge, Body, Button, Card, ErrorText, Field, Heading, Loading, Row, Screen, Title } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { shortDate } from '@/lib/money';
import { errorMessage, supabase } from '@/lib/supabase';
import { SUBMISSION_STATUS_LABEL, type Submission, type SubmissionStatus } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';

type Note = { id: string; note: string; created_at: string };

export default function Review() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuth();
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');
  const [issueNo, setIssueNo] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const { data, loading, error, reload } = useQuery(async () => {
    const [s, n, p] = await Promise.all([
      supabase.from('submissions').select('*').eq('id', id).single(),
      supabase.from('submission_notes').select('*').eq('submission_id', id).order('created_at'),
      supabase.from('submissions').select('user_id').eq('id', id).single(),
    ]);
    const sub = must<Submission>(s);
    const prof = await supabase.from('profiles').select('full_name, phone').eq('id', must<{ user_id: string }>(p).user_id).maybeSingle();
    return { sub, notes: must<Note[]>(n), writer: prof.data };
  }, [id]);

  useEffect(() => {
    if (!data) return;
    setMessage(data.sub.message_to_writer ?? '');
    setIssueNo(data.sub.selected_for_issue ? String(data.sub.selected_for_issue) : '');
    if (data.sub.photo_path)
      supabase.storage.from('submission-photos').createSignedUrl(data.sub.photo_path, 600).then(({ data: d }) => setPhotoUrl(d?.signedUrl ?? null));
    if (data.sub.status === 'received') {
      supabase.from('submissions').update({ status: 'in_review', updated_at: new Date().toISOString() }).eq('id', id).then(() => {});
    }
  }, [data, id]);

  if (loading) return <Loading />;
  if (!data) return <Screen><ErrorText text={error ?? 'Not found'} /></Screen>;
  const { sub, notes, writer } = data;
  const credit = sub.credit_as === 'anonymous' ? 'Anonymous' : sub.credit_as === 'pen_name' ? `Pen name: ${sub.pen_name}` : writer?.full_name || 'Full name';

  async function setStatus(status: SubmissionStatus) {
    setErr(null);
    const { error } = await supabase
      .from('submissions')
      .update({
        status,
        message_to_writer: message.trim() || null,
        selected_for_issue: status === 'selected' && issueNo ? parseInt(issueNo, 10) : null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);
    if (error) setErr(errorMessage(error));
    reload();
  }

  async function addNote() {
    if (!note.trim()) return;
    const { error } = await supabase.from('submission_notes').insert({ submission_id: id, author_id: session!.user.id, note: note.trim() });
    if (error) return setErr(errorMessage(error));
    setNote('');
    reload();
  }

  return (
    <AdminGate>
      <Screen>
        <Badge label={SUBMISSION_STATUS_LABEL[sub.status]} />
        <Title>{sub.title}</Title>
        <Body muted>
          Credit as: {credit} · Received {shortDate(sub.created_at)}
        </Body>
        <Body muted style={{ marginBottom: 12 }}>
          Contact (private, never print): {writer?.full_name || '—'} {writer?.phone ? `· ${writer.phone}` : ''}
        </Body>
        {photoUrl && <Image source={{ uri: photoUrl }} style={{ width: '100%', aspectRatio: 1.5, borderRadius: 12, marginBottom: 12 }} />}
        <Card>
          <Body>{sub.body}</Body>
        </Card>

        <Heading>Decision</Heading>
        <Field
          label="Message to the writer (they will see this)"
          value={message}
          onChangeText={setMessage}
          multiline
          placeholder="e.g. Thank you for sharing. We couldn't include it this time, but please write for our next theme!"
        />
        <Field label="Feature in issue no. (if selected)" value={issueNo} onChangeText={setIssueNo} keyboardType="number-pad" />
        <ErrorText text={err} />
        <Row style={{ flexWrap: 'wrap' }}>
          <Button title="Shortlist" variant="secondary" onPress={() => setStatus('shortlisted')} style={{ flex: 1 }} />
          <Button title="Select" onPress={() => setStatus('selected')} style={{ flex: 1 }} />
        </Row>
        <Button title="Decline" variant="danger" onPress={() => setStatus('not_selected')} />

        <Heading>Editor notes (internal)</Heading>
        {notes.map((n) => (
          <Card key={n.id}>
            <Body>{n.note}</Body>
            <Body muted style={{ fontSize: 12 }}>{shortDate(n.created_at)}</Body>
          </Card>
        ))}
        <Field label="Add a note" value={note} onChangeText={setNote} multiline />
        <Button title="Add note" variant="secondary" onPress={addNote} />
      </Screen>
    </AdminGate>
  );
}
