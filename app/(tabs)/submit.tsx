import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, Switch, Text, View } from 'react-native';
import type { ImagePickerAsset } from 'expo-image-picker';
import { RequireSignIn } from '@/components/RequireSignIn';
import { Badge, Body, Button, Card, Chip, ErrorText, Field, Heading, Loading, Row, Screen } from '@/components/ui';
import { colors } from '@/constants/theme';
import { useAuth } from '@/lib/auth';
import { shortDate } from '@/lib/money';
import { errorMessage, supabase } from '@/lib/supabase';
import { SUBMISSION_STATUS_LABEL, type StoreSettings, type Submission, type Theme } from '@/lib/types';
import { extOf, pickImage, uploadAsset } from '@/lib/upload';
import { must, useQuery } from '@/lib/useQuery';

const wordCount = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

export default function Submit() {
  const { session, profile } = useAuth();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [credit, setCredit] = useState<Submission['credit_as']>('full_name');
  const [penName, setPenName] = useState('');
  const [photo, setPhoto] = useState<ImagePickerAsset | null>(null);
  const [consentPublish, setConsentPublish] = useState(false);
  const [consentOriginal, setConsentOriginal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const { data, loading, reload } = useQuery(async () => {
    const [themes, settings, mine] = await Promise.all([
      supabase.from('submission_themes').select('*').eq('active', true).order('created_at', { ascending: false }).limit(1),
      supabase.from('store_settings').select('*').single(),
      session
        ? supabase.from('submissions').select('*').eq('user_id', session.user.id).order('created_at', { ascending: false })
        : Promise.resolve({ data: [], error: null }),
    ]);
    return {
      theme: must<Theme[]>(themes)[0] ?? null,
      settings: must<StoreSettings>(settings),
      mine: must<Submission[]>(mine),
    };
  }, [session?.user.id]);

  if (loading) return <Loading />;
  const theme = data?.theme;
  const min = data?.settings.submission_min_words ?? 300;
  const max = data?.settings.submission_max_words ?? 1000;
  const words = wordCount(body);
  const closed = theme?.deadline && new Date(theme.deadline + 'T23:59:59') < new Date();

  async function send() {
    setError(null);
    if (!title.trim()) return setError('Please give your story a title.');
    if (words < min || words > max) return setError(`Your story should be ${min} to ${max} words (now ${words}).`);
    if (credit === 'pen_name' && !penName.trim()) return setError('Please enter your pen name.');
    if (!consentPublish || !consentOriginal) return setError('Please tick both consent boxes.');
    setBusy(true);
    try {
      let photo_path: string | null = null;
      if (photo) {
        photo_path = `${session!.user.id}/${Date.now()}.${extOf(photo)}`;
        await uploadAsset('submission-photos', photo_path, photo);
      }
      const { error } = await supabase.from('submissions').insert({
        user_id: session!.user.id,
        theme_id: theme?.id ?? null,
        title: title.trim(),
        body: body.trim(),
        photo_path,
        credit_as: credit,
        pen_name: credit === 'pen_name' ? penName.trim() : null,
        consent_publish: consentPublish,
        consent_original: consentOriginal,
      });
      if (error) throw error;
      setTitle('');
      setBody('');
      setPhoto(null);
      setConsentPublish(false);
      setConsentOriginal(false);
      setDone(true);
      reload();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      {theme ? (
        <Card style={{ backgroundColor: colors.accentSoft, borderColor: colors.accentSoft }}>
          <Body style={{ fontWeight: '800', fontSize: 17 }}>{theme.title}</Body>
          <Body style={{ marginVertical: 6 }}>{theme.description}</Body>
          {theme.deadline && <Body muted>Deadline: {shortDate(theme.deadline)}</Body>}
        </Card>
      ) : (
        <Body muted>Share a personal story, reflection or idea. Selected pieces are featured in the next SIRAT issue.</Body>
      )}
      <Pressable onPress={() => router.push('/guidelines')}>
        <Text style={{ color: colors.accent, fontWeight: '700', marginBottom: 12 }}>Read the submission guidelines ›</Text>
      </Pressable>

      {!session ? (
        <RequireSignIn message="Sign in to share your story." />
      ) : closed ? (
        <Card><Body>Submissions for this theme have closed. Watch this space for the next one!</Body></Card>
      ) : done ? (
        <Card>
          <Body style={{ fontWeight: '800' }}>Thank you for sharing your story!</Body>
          <Body style={{ marginVertical: 6 }}>Our editors will review it. You can follow its status below.</Body>
          <Button title="Submit another" variant="secondary" onPress={() => setDone(false)} />
        </Card>
      ) : (
        <>
          <Field label="Title" value={title} onChangeText={setTitle} maxLength={120} />
          <Field
            label="Your story"
            value={body}
            onChangeText={setBody}
            multiline
            hint={`${words} words · ${min}–${max} words`}
            style={{ minHeight: 220 }}
          />

          <Heading>Photo (optional)</Heading>
          {photo ? (
            <View style={{ marginBottom: 8 }}>
              <Image source={{ uri: photo.uri }} style={{ width: '100%', aspectRatio: 1.5, borderRadius: 12 }} />
              <Button title="Remove photo" variant="secondary" onPress={() => setPhoto(null)} />
            </View>
          ) : (
            <Button title="Add a photo" variant="secondary" onPress={async () => setPhoto(await pickImage())} />
          )}

          <Heading>How should we credit you?</Heading>
          <Row style={{ flexWrap: 'wrap', marginBottom: 12 }}>
            <Chip label={`Full name${profile?.full_name ? ` (${profile.full_name})` : ''}`} selected={credit === 'full_name'} onPress={() => setCredit('full_name')} />
            <Chip label="Pen name" selected={credit === 'pen_name'} onPress={() => setCredit('pen_name')} />
            <Chip label="Anonymous" selected={credit === 'anonymous'} onPress={() => setCredit('anonymous')} />
          </Row>
          {credit === 'pen_name' && <Field label="Pen name" value={penName} onChangeText={setPenName} />}

          <Card>
            <Row style={{ marginBottom: 12, alignItems: 'flex-start' }}>
              <Switch value={consentPublish} onValueChange={setConsentPublish} />
              <Body style={{ flex: 1 }}>
                If selected, SIRAT may lightly edit my story for length and clarity and publish it in print and online.
              </Body>
            </Row>
            <Row style={{ alignItems: 'flex-start' }}>
              <Switch value={consentOriginal} onValueChange={setConsentOriginal} />
              <Body style={{ flex: 1 }}>
                This is my own work, and I have permission from anyone I name or show in it.
              </Body>
            </Row>
          </Card>
          <Body muted style={{ fontSize: 12, marginBottom: 8 }}>
            Your email and phone are never printed. You can withdraw your story any time before it is selected.
          </Body>
          <ErrorText text={error} />
          <Button title="Submit story" onPress={send} loading={busy} />
        </>
      )}

      {!!data?.mine.length && (
        <>
          <Heading>My submissions</Heading>
          {data.mine.map((s) => (
            <Card key={s.id} onPress={() => router.push(`/submissions/${s.id}`)}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Body style={{ fontWeight: '700', flex: 1 }}>{s.title}</Body>
                <Badge
                  label={SUBMISSION_STATUS_LABEL[s.status]}
                  tone={s.status === 'selected' ? 'good' : s.status === 'not_selected' || s.status === 'withdrawn' ? 'bad' : 'neutral'}
                />
              </Row>
              <Body muted>Sent {shortDate(s.created_at)}</Body>
            </Card>
          ))}
        </>
      )}
    </Screen>
  );
}
