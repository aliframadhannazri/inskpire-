import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { RequireSignIn } from '@/components/RequireSignIn';
import { Body, Button, Card, ErrorText, Field, Heading, Screen, Title } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { useLang } from '@/lib/i18n';
import { errorMessage, supabase } from '@/lib/supabase';

export default function Me() {
  const { session, profile, refreshProfile } = useAuth();
  const { t } = useLang();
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
        <Title>{t('Your account', 'Akaun anda')}</Title>
        <RequireSignIn message={t('Sign in to see your orders, online issues and stories.', 'Log masuk untuk melihat pesanan, isu dalam talian dan kisah anda.')} />
      </Screen>
    );

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      const { error } = await supabase.from('profiles').update({ full_name: name, phone }).eq('id', session!.user.id);
      if (error) throw error;
      await refreshProfile();
      setMsg('__saved');
    } catch (e) {
      setMsg(errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <Title>{t('Hi', 'Hai')}{profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}</Title>
      <Body muted>{session.user.email}</Body>

      <Heading>{t('Shortcuts', 'Pintasan')}</Heading>
      <Button title={t('My online issues', 'Isu dalam talian saya')} variant="secondary" onPress={() => router.push('/read')} />
      <Button title={t('My stories', 'Kisah saya')} variant="secondary" onPress={() => router.push('/submit')} />
      {profile?.is_admin && <Button title={t('Admin area', 'Ruang admin')} onPress={() => router.push('/admin')} />}

      <Heading>{t('Profile', 'Profil')}</Heading>
      <Card>
        <Field label={t('Full name', 'Nama penuh')} value={name} onChangeText={setName} />
        <Field label={t('Phone', 'Telefon')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <ErrorText text={msg && msg !== '__saved' ? msg : null} />
        {msg === '__saved' && <Body muted>{t('Saved.', 'Disimpan.')}</Body>}
        <Button title={t('Save', 'Simpan')} onPress={save} loading={saving} />
      </Card>

      <Button title={t('Sign out', 'Log keluar')} variant="danger" onPress={() => supabase.auth.signOut()} style={{ marginTop: 24 }} />
    </Screen>
  );
}
