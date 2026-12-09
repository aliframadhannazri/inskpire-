import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Switch } from 'react-native';
import { AdminGate } from '@/components/AdminGate';
import { Body, Button, Chip, ErrorText, Field, Heading, Row, Screen } from '@/components/ui';
import { toCents } from '@/lib/money';
import { errorMessage, supabase } from '@/lib/supabase';
import type { Issue, Product } from '@/lib/types';
import { extOf, pickImage, uploadAsset } from '@/lib/upload';

export default function ProductEdit() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [kind, setKind] = useState<Product['kind']>('merch');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('0');
  const [variants, setVariants] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [issueId, setIssueId] = useState<string | null>(null);
  const [includesDigital, setIncludesDigital] = useState(false);
  const [featured, setFeatured] = useState(false);
  const [active, setActive] = useState(true);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.from('issues').select('*').order('issue_number', { ascending: false }).then(({ data }) => setIssues(data ?? []));
    if (!id) return;
    supabase.from('products').select('*').eq('id', id).single().then(({ data: p }) => {
      if (!p) return;
      setKind(p.kind);
      setName(p.name);
      setDescription(p.description);
      setPrice((p.price_cents / 100).toFixed(2));
      setStock(String(p.stock));
      setVariants(p.variants.join(', '));
      setImageUrl(p.image_url);
      setIssueId(p.issue_id);
      setIncludesDigital(p.includes_digital);
      setFeatured(p.featured);
      setActive(p.active);
    });
  }, [id]);

  async function changePhoto() {
    const asset = await pickImage();
    if (!asset) return;
    try {
      setBusy(true);
      const path = `${Date.now()}.${extOf(asset)}`;
      await uploadAsset('product-images', path, asset);
      setImageUrl(supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (!name.trim()) return setError('Name is required.');
    setBusy(true);
    setError(null);
    const row = {
      kind,
      name: name.trim(),
      description: description.trim(),
      price_cents: toCents(price),
      stock: Math.max(0, parseInt(stock, 10) || 0),
      variants: variants.split(',').map((v) => v.trim()).filter(Boolean),
      image_url: imageUrl,
      issue_id: kind === 'hardcopy' ? issueId : null,
      includes_digital: kind === 'hardcopy' && includesDigital,
      featured,
      active,
    };
    const { error } = id
      ? await supabase.from('products').update(row).eq('id', id)
      : await supabase.from('products').insert(row);
    setBusy(false);
    if (error) return setError(errorMessage(error));
    router.back();
  }

  return (
    <AdminGate>
      <Screen>
        <Row style={{ marginBottom: 12 }}>
          <Chip label="Merch" selected={kind === 'merch'} onPress={() => setKind('merch')} />
          <Chip label="Magazine hardcopy" selected={kind === 'hardcopy'} onPress={() => setKind('hardcopy')} />
        </Row>
        {imageUrl && <Image source={{ uri: imageUrl }} style={{ width: 160, height: 160, borderRadius: 12, marginBottom: 8 }} />}
        <Button title={imageUrl ? 'Change photo' : 'Add photo'} variant="secondary" onPress={changePhoto} />
        <Field label="Name" value={name} onChangeText={setName} />
        <Field label="Description" value={description} onChangeText={setDescription} multiline />
        <Field label="Price (RM)" value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
        <Field label="Stock" value={stock} onChangeText={setStock} keyboardType="number-pad" />
        <Field label="Options" value={variants} onChangeText={setVariants} hint="Comma separated, e.g. S, M, L, XL. Leave empty if none." />

        {kind === 'hardcopy' && (
          <>
            <Heading>Which issue?</Heading>
            <Row style={{ flexWrap: 'wrap', marginBottom: 8 }}>
              {issues.map((i) => (
                <Chip key={i.id} label={`#${i.issue_number}`} selected={issueId === i.id} onPress={() => setIssueId(i.id)} />
              ))}
            </Row>
            <Row style={{ marginBottom: 8 }}>
              <Switch value={includesDigital} onValueChange={setIncludesDigital} />
              <Body>Bundle: also unlocks the online edition</Body>
            </Row>
          </>
        )}
        <Row style={{ marginBottom: 8 }}>
          <Switch value={featured} onValueChange={setFeatured} />
          <Body>Feature on Home</Body>
        </Row>
        <Row style={{ marginBottom: 8 }}>
          <Switch value={active} onValueChange={setActive} />
          <Body>Visible in shop</Body>
        </Row>
        <ErrorText text={error} />
        <Button title="Save" onPress={save} loading={busy} />
      </Screen>
    </AdminGate>
  );
}
