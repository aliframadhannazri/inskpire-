import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, Switch, Text, View } from 'react-native';
import type { ImagePickerAsset } from 'expo-image-picker';
import { AnonShareCard } from '@/components/AnonShare';
import { RequireSignIn } from '@/components/RequireSignIn';
import { Badge, Body, Button, Card, Chip, ErrorText, Field, Kicker, Loading, Row, Rule, Screen, SectionHeader } from '@/components/ui';
import { colors, fonts, space } from '@/constants/theme';
import { useAuth } from '@/lib/auth';
import { shortDate } from '@/lib/money';
import { errorMessage, supabase } from '@/lib/supabase';
import { SUBMISSION_STATUS_LABEL, SUBMISSION_STATUS_LABEL_MS, themeHeadline, type StoreSettings, type Submission, type Theme } from '@/lib/types';
import { extOf, pickImage, uploadAsset } from '@/lib/upload';
import { must, useQuery } from '@/lib/useQuery';
import { OFFLINE_SUBMIT, orOffline } from '@/lib/offline';
import { useLang } from '@/lib/i18n';

const wordCount = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

export default function Submit() {
  const { session, profile } = useAuth();
  const { t, lang } = useLang();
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

  const { data, loading, reload } = useQuery(() => orOffline(async () => {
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
  }, OFFLINE_SUBMIT), [session?.user.id]);

  if (loading) return <Loading />;
  const theme = data?.theme;
  const min = data?.settings.submission_min_words ?? 300;
  const max = data?.settings.submission_max_words ?? 1000;
  const words = wordCount(body);
  const closed = theme?.deadline && new Date(theme.deadline + 'T23:59:59') < new Date();

  async function send() {
    setError(null);
    if (!title.trim()) return setError(t('Please give your story a title.', 'Sila beri tajuk untuk kisah anda.'));
    if (words < min || words > max) return setError(t(`Your story should be ${min} to ${max} words (now ${words}).`, `Kisah anda perlu antara ${min} hingga ${max} patah perkataan (kini ${words}).`));
    if (credit === 'pen_name' && !penName.trim()) return setError(t('Please enter your pen name.', 'Sila masukkan nama pena anda.'));
    if (!consentPublish || !consentOriginal) return setError(t('Please tick both consent boxes.', 'Sila tandakan kedua-dua kotak persetujuan.'));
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
    <Screen style={{ maxWidth: 720 }}>
      {/* ── Call for submissions ───────────────────── */}
      <View style={{ alignItems: 'center', paddingTop: space.md }}>
        <Kicker>{t('Reader submissions · Next issue', 'Kiriman pembaca · Isu seterusnya')}</Kicker>
        <Text style={{ fontFamily: fonts.display, fontSize: 40, lineHeight: 46, color: colors.ink, textAlign: 'center' }}>
          {theme?.title ? themeHeadline(theme.title) : t('Share your story', 'Kongsi kisah anda')}
        </Text>
        <Text style={{ fontFamily: fonts.displayItalic, fontSize: 17, lineHeight: 26, color: colors.muted, textAlign: 'center', marginTop: space.md, maxWidth: 540 }}>
          {theme?.description ??
            t(
              'Share a personal story, reflection or idea. Selected pieces are featured in the next SIRAT issue.',
              'Kongsikan kisah peribadi, renungan atau idea. Karya terpilih akan dimuatkan dalam isu SIRAT seterusnya.',
            )}
        </Text>
        {theme?.deadline && (
          <View style={{ borderWidth: 1, borderColor: colors.gold, paddingVertical: 6, paddingHorizontal: 14, marginTop: space.lg }}>
            <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1.6, color: colors.ink }}>
              {t('DEADLINE', 'TARIKH TUTUP')} · {shortDate(theme.deadline, lang).toUpperCase()}
            </Text>
          </View>
        )}
      </View>

      <AnonShareCard />

      <View style={{ flexDirection: 'row', marginTop: space.xl, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line }}>
        {[
          ['01', t('Write', 'Tulis'), t(`${min}–${max} words`, `${min}–${max} patah perkataan`)],
          ['02', t('Credit', 'Kredit'), t('Name, pen name or anonymous', 'Nama, nama pena atau tanpa nama')],
          ['03', t('Review', 'Semakan'), t('Our editors read every story', 'Editor kami membaca setiap kisah')],
        ].map(([n, head, d], i) => (
          <View key={n} style={{ flex: 1, paddingVertical: space.md, paddingHorizontal: space.sm, borderLeftWidth: i ? 1 : 0, borderColor: colors.line }}>
            <Text style={{ fontFamily: fonts.display, fontSize: 18, color: colors.gold }}>{n}</Text>
            <Text style={{ fontFamily: fonts.sansSemi, fontSize: 13, color: colors.ink, marginTop: 2 }}>{head}</Text>
            <Text style={{ fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.muted, marginTop: 2 }}>{d}</Text>
          </View>
        ))}
      </View>
      <Pressable onPress={() => router.push('/guidelines')} style={{ alignSelf: 'center', marginTop: space.md }}>
        <Text style={{ fontFamily: fonts.sansSemi, fontSize: 12, letterSpacing: 1.2, color: colors.plum, textTransform: 'uppercase' }}>
          {t('Read the submission guidelines →', 'Baca garis panduan penghantaran →')}
        </Text>
      </Pressable>

      {!session ? (
        <View style={{ marginTop: space.xl }}>
          <RequireSignIn message={t('Sign in to share your story.', 'Log masuk untuk berkongsi kisah anda.')} />
        </View>
      ) : closed ? (
        <Card style={{ marginTop: space.xl }}><Body>{t('Submissions for this theme have closed. Watch this space for the next one!', 'Penghantaran untuk tema ini telah ditutup. Nantikan tema seterusnya!')}</Body></Card>
      ) : done ? (
        <Card style={{ marginTop: space.xl, alignItems: 'center', paddingVertical: space.xl }}>
          <Text style={{ color: colors.gold, fontSize: 18 }}>✦</Text>
          <Text style={{ fontFamily: fonts.display, fontSize: 24, color: colors.ink, marginTop: space.sm, textAlign: 'center' }}>
            {t('Thank you for sharing your story', 'Terima kasih kerana berkongsi kisah anda')}
          </Text>
          <Body muted style={{ marginVertical: space.sm, textAlign: 'center' }}>{t('Our editors will review it. You can follow its status below.', 'Editor kami akan menyemaknya. Anda boleh mengikuti statusnya di bawah.')}</Body>
          <Button title={t('Submit another', 'Hantar kisah lain')} variant="secondary" onPress={() => setDone(false)} />
        </Card>
      ) : (
        <>
          <SectionHeader kicker={t('Step 01', 'Langkah 01')} title={t('Your story', 'Kisah anda')} />
          <Field label={t('Title', 'Tajuk')} value={title} onChangeText={setTitle} maxLength={120} placeholder={t('Give it a name', 'Beri ia nama')} />
          <Field
            label={t('Your story', 'Kisah anda')}
            value={body}
            onChangeText={setBody}
            multiline
            placeholder={t(
              'Begin anywhere. A memory, a rule your grandmother repeated, the moment it made sense…',
              'Mulakan di mana-mana. Satu kenangan, larangan yang sering diulang nenek, popo atau paati, saat ia mula masuk akal…',
            )}
            hint={t(`${words} words · ${min}–${max} words`, `${words} patah perkataan · ${min}–${max} patah perkataan`)}
            style={{ minHeight: 260, lineHeight: 24 }}
          />
          <Text style={{ fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1.8, color: colors.muted, marginBottom: 6 }}>
            {t('PHOTO (OPTIONAL)', 'GAMBAR (PILIHAN)')}
          </Text>
          {photo ? (
            <View style={{ marginBottom: 8 }}>
              <Image source={{ uri: photo.uri }} style={{ width: '100%', aspectRatio: 1.5 }} />
              <Button title={t('Remove photo', 'Buang gambar')} variant="secondary" onPress={() => setPhoto(null)} />
            </View>
          ) : (
            <Pressable
              onPress={async () => setPhoto(await pickImage())}
              style={({ pressed }) => ({
                borderWidth: 1,
                borderStyle: 'dashed',
                borderColor: colors.muted,
                paddingVertical: space.xl,
                alignItems: 'center',
                opacity: pressed ? 0.7 : 1,
              })}>
              <Text style={{ fontFamily: fonts.sansMedium, fontSize: 14, color: colors.ink }}>{t('+ Add a photo', '+ Tambah gambar')}</Text>
              <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: 4 }}>{t('Only photos you took or have permission to share', 'Hanya gambar yang anda ambil sendiri atau ada kebenaran untuk dikongsi')}</Text>
            </Pressable>
          )}

          <SectionHeader kicker={t('Step 02', 'Langkah 02')} title={t('How should we credit you?', 'Bagaimana kami patut mengkreditkan anda?')} />
          <Row style={{ flexWrap: 'wrap', marginBottom: 12 }}>
            <Chip label={`${t('Full name', 'Nama penuh')}${profile?.full_name ? ` (${profile.full_name})` : ''}`} selected={credit === 'full_name'} onPress={() => setCredit('full_name')} />
            <Chip label={t('Pen name', 'Nama pena')} selected={credit === 'pen_name'} onPress={() => setCredit('pen_name')} />
            <Chip label={t('Anonymous', 'Tanpa nama')} selected={credit === 'anonymous'} onPress={() => setCredit('anonymous')} />
          </Row>
          {credit === 'pen_name' && <Field label={t('Pen name', 'Nama pena')} value={penName} onChangeText={setPenName} />}

          <SectionHeader kicker={t('Step 03', 'Langkah 03')} title={t('Your consent', 'Persetujuan anda')} />
          <Row style={{ marginBottom: 14, alignItems: 'flex-start', gap: space.md }}>
            <Switch value={consentPublish} onValueChange={setConsentPublish} trackColor={{ true: colors.plum, false: colors.line }} />
            <Body style={{ flex: 1 }}>
              {t(
                'If selected, SIRAT may lightly edit my story for length and clarity and publish it in print and online.',
                'Jika terpilih, SIRAT boleh menyunting sedikit kisah saya dari segi panjang dan kejelasan, dan menerbitkannya dalam cetakan dan dalam talian.',
              )}
            </Body>
          </Row>
          <Row style={{ alignItems: 'flex-start', gap: space.md }}>
            <Switch value={consentOriginal} onValueChange={setConsentOriginal} trackColor={{ true: colors.plum, false: colors.line }} />
            <Body style={{ flex: 1 }}>
              {t(
                'This is my own work, and I have permission from anyone I name or show in it.',
                'Ini hasil karya saya sendiri, dan saya mendapat kebenaran daripada sesiapa yang saya namakan atau tunjukkan di dalamnya.',
              )}
            </Body>
          </Row>
          <Rule />
          <Body muted style={{ fontSize: 12, marginBottom: 8 }}>
            {t(
              'Your email and phone are never printed. You can withdraw your story any time before it is selected.',
              'E-mel dan nombor telefon anda tidak akan dicetak. Anda boleh menarik balik kisah anda bila-bila masa sebelum ia dipilih.',
            )}
          </Body>
          <ErrorText text={error} />
          <Button title={t('Send my story', 'Hantar kisah saya')} onPress={send} loading={busy} />
        </>
      )}

      {!!data?.mine.length && (
        <>
          <SectionHeader kicker={t('Your desk', 'Meja anda')} title={t('My submissions', 'Kiriman saya')} />
          {data.mine.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => router.push(`/submissions/${s.id}`)}
              style={{ paddingVertical: space.md, borderBottomWidth: 1, borderBottomColor: colors.line }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={{ fontFamily: fonts.displaySemi, fontSize: 17, color: colors.ink, flex: 1 }}>{s.title}</Text>
                <Badge
                  label={t(SUBMISSION_STATUS_LABEL[s.status], SUBMISSION_STATUS_LABEL_MS[s.status])}
                  tone={s.status === 'selected' ? 'good' : s.status === 'not_selected' || s.status === 'withdrawn' ? 'bad' : 'neutral'}
                />
              </Row>
              <Body muted style={{ fontSize: 13 }}>{t('Sent', 'Dihantar')} {shortDate(s.created_at, lang)}</Body>
            </Pressable>
          ))}
        </>
      )}
    </Screen>
  );
}
