import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { RequireSignIn } from '@/components/RequireSignIn';
import { Body, Button, Card, ErrorText, Field, Heading, Screen, Title } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { errorMessage, supabase } from '@/lib/supabase';

export default function Me() {
  const { session, profile, refreshProfile } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    setName(profile?.full_name ?? '');
    setPhone(profile?.phone ?? '');
  }, [profile]);

  if (!session)
    return (
      <Screen>
        <Title>Your account</Title>
        <RequireSignIn message="Sign in to see your orders, online issues and stories." />
      </Screen>
    );

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      const { error } = await supabase.from('profiles').update({ full_name: name, phone }).eq('id', session!.user.id);
      if (error) throw error;
      await refreshProfile();
      setMsg('Saved.');
    } catch (e) {
      setMsg(errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <Title>Hi{profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}</Title>
      <Body muted>{session.user.email}</Body>

      <Heading>Shortcuts</Heading>
      <Button title="My orders" variant="secondary" onPress={() => router.push('/orders')} />
      <Button title="My online issues" variant="secondary" onPress={() => router.push('/read')} />
      <Button title="My stories" variant="secondary" onPress={() => router.push('/submit')} />
      {profile?.is_admin && <Button title="Admin area" onPress={() => router.push('/admin')} />}

      <Heading>Profile</Heading>
      <Card>
        <Field label="Full name" value={name} onChangeText={setName} />
        <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <ErrorText text={msg && msg !== 'Saved.' ? msg : null} />
        {msg === 'Saved.' && <Body muted>Saved.</Body>}
        <Button title="Save" onPress={save} loading={saving} />
      </Card>

      <Button title="Sign out" variant="danger" onPress={() => supabase.auth.signOut()} style={{ marginTop: 24 }} />
    </Screen>
  );
}
