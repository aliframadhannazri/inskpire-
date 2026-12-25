import { router } from 'expo-router';
import { useState } from 'react';
import { Body, Button, ErrorText, Field, Screen, Title } from '@/components/ui';
import { useLang } from '@/lib/i18n';
import { errorMessage, supabase } from '@/lib/supabase';

export default function SignIn() {
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const { t } = useLang();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      if (mode === 'in') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        router.back();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: name.trim() } },
        });
        if (error) throw error;
        if (data.session) router.back();
        else setInfo(t('Check your email to confirm your account, then sign in.', 'Semak e-mel anda untuk mengesahkan akaun, kemudian log masuk.'));
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Title>{mode === 'in' ? t('Welcome back', 'Selamat kembali') : t('Join Inkspire', 'Sertai Inkspire')}</Title>
      <Body muted style={{ marginBottom: 16 }}>
        {mode === 'in'
          ? t('Sign in to shop, read your online issues and share your story.', 'Log masuk untuk membeli-belah, membaca isu dalam talian dan berkongsi kisah anda.')
          : t('Create an account to buy SIRAT merch, read online issues and submit your story.', 'Daftar akaun untuk membeli barangan SIRAT, membaca isu dalam talian dan menghantar kisah anda.')}
      </Body>
      {mode === 'up' && <Field label={t('Full name', 'Nama penuh')} value={name} onChangeText={setName} autoComplete="name" />}
      <Field
        label={t('Email', 'E-mel')}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      <Field label={t('Password', 'Kata laluan')} value={password} onChangeText={setPassword} secureTextEntry hint={t('At least 6 characters', 'Sekurang-kurangnya 6 aksara')} />
      <ErrorText text={error} />
      {info && <Body style={{ marginBottom: 8 }}>{info}</Body>}
      <Button title={mode === 'in' ? t('Sign in', 'Log masuk') : t('Create account', 'Daftar akaun')} onPress={submit} loading={busy} />
      <Button
        variant="secondary"
        title={mode === 'in' ? t('New here? Create an account', 'Baru di sini? Daftar akaun') : t('I already have an account', 'Saya sudah ada akaun')}
        onPress={() => setMode(mode === 'in' ? 'up' : 'in')}
      />
    </Screen>
  );
}
