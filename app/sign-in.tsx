import { router } from 'expo-router';
import { useState } from 'react';
import { Body, Button, ErrorText, Field, Screen, Title } from '@/components/ui';
import { errorMessage, supabase } from '@/lib/supabase';

export default function SignIn() {
  const [mode, setMode] = useState<'in' | 'up'>('in');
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
        else setInfo('Check your email to confirm your account, then sign in.');
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Title>{mode === 'in' ? 'Welcome back' : 'Join Inkspire'}</Title>
      <Body muted style={{ marginBottom: 16 }}>
        {mode === 'in'
          ? 'Sign in to shop, read your online issues and share your story.'
          : 'Create an account to buy SIRAT merch, read online issues and submit your story.'}
      </Body>
      {mode === 'up' && <Field label="Full name" value={name} onChangeText={setName} autoComplete="name" />}
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry hint="At least 6 characters" />
      <ErrorText text={error} />
      {info && <Body style={{ marginBottom: 8 }}>{info}</Body>}
      <Button title={mode === 'in' ? 'Sign in' : 'Create account'} onPress={submit} loading={busy} />
      <Button
        variant="secondary"
        title={mode === 'in' ? "New here? Create an account" : 'I already have an account'}
        onPress={() => setMode(mode === 'in' ? 'up' : 'in')}
      />
    </Screen>
  );
}
