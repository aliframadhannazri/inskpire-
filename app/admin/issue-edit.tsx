import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Image, Switch } from 'react-native';
import { AdminGate } from '@/components/AdminGate';
import { Body, Button, ErrorText, Field, Heading, Row, Screen } from '@/components/ui';
import { toCents } from '@/lib/money';
import { errorMessage, supabase } from '@/lib/supabase';
import { extOf, pickImage, pickImages, uploadAsset } from '@/lib/upload';

export default function IssueEdit() {
  const params = useLocalSearchParams<{ id?: string }>();
  const [id, setId] = useState(params.id);
  const [number, setNumber] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('9.00');
  const [preview, setPreview] = useState('3');
  const [release, setRelease] = useState('');
  const [published, setPublished] = useState(false);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadPages = useCallback(async (issueId: string) => {
    const { count } = await supabase.from('issue_pages').select('*', { count: 'exact', head: true }).eq('issue_id', issueId);
    setPageCount(count ?? 0);
  }, []);

  useEffect(() => {
    if (!id) return;
    supabase.from('issues').select('*').eq('id', id).single().then(({ data: i }) => {
      if (!i) return;
      setNumber(String(i.issue_number));
      setTitle(i.title);
      setDescription(i.description);
      setPrice((i.digital_price_cents / 100).toFixed(2));
      setPreview(String(i.preview_pages));
      setRelease(i.digital_release_date ?? '');
      setPublished(i.published);
      setCoverUrl(i.cover_url);
    });
    loadPages(id);
  }, [id, loadPages]);

  async function save(): Promise<string | null> {
    if (!title.trim() || !number) {
      setError('Issue number and title are required.');
      return null;
    }
    setError(null);
    const row = {
      issue_number: parseInt(number, 10),
      title: title.trim(),
      description: description.trim(),
      digital_price_cents: toCents(price),
      preview_pages: Math.max(0, parseInt(preview, 10) || 0),
      digital_release_date: release.trim() || null,
      published,
      cover_url: coverUrl,
    };
    if (id) {
      const { error } = await supabase.from('issues').update(row).eq('id', id);
      if (error) return setError(errorMessage(error)), null;
      return id;
    }
    const { data, error } = await supabase.from('issues').insert(row).select('id').single();
    if (error) return setError(errorMessage(error)), null;
    setId(data.id);
    return data.id;
  }

  async function changeCover() {
    const asset = await pickImage();
    if (!asset) return;
    setBusy(true);
    try {
      const path = `covers/${Date.now()}.${extOf(asset)}`;
      await uploadAsset('product-images', path, asset);
      setCoverUrl(supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function uploadPages() {
    const issueId = await save();
    if (!issueId) return;
    const assets = await pickImages();
    if (!assets.length) return;
    setBusy(true);
    try {
      // Replaces all pages with the selected images, in the order picked.
      const { data: old } = await supabase.from('issue_pages').select('storage_path').eq('issue_id', issueId);
      if (old?.length) {
        await supabase.storage.from('issue-pages').remove(old.map((o) => o.storage_path));
        await supabase.from('issue_pages').delete().eq('issue_id', issueId);
      }
      const stamp = Date.now();
      for (let n = 0; n < assets.length; n++) {
        setStatus(`Uploading page ${n + 1} of ${assets.length}…`);
        const path = `${issueId}/${stamp}-p${String(n + 1).padStart(3, '0')}.${extOf(assets[n])}`;
        await uploadAsset('issue-pages', path, assets[n]);
        const { error } = await supabase.from('issue_pages').insert({ issue_id: issueId, page_number: n + 1, storage_path: path });
        if (error) throw error;
      }
      setStatus(`Uploaded ${assets.length} pages.`);
      await loadPages(issueId);
    } catch (e) {
      setError(errorMessage(e));
      setStatus(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminGate>
      <Screen>
        {coverUrl && <Image source={{ uri: coverUrl }} style={{ width: 140, aspectRatio: 0.7, borderRadius: 8, marginBottom: 8 }} />}
        <Button title={coverUrl ? 'Change cover' : 'Add cover'} variant="secondary" onPress={changeCover} loading={busy} />
        <Field label="Issue number" value={number} onChangeText={setNumber} keyboardType="number-pad" />
        <Field label="Title" value={title} onChangeText={setTitle} />
        <Field label="Description" value={description} onChangeText={setDescription} multiline />
        <Field label="Online edition price (RM)" value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
        <Field label="Free preview pages" value={preview} onChangeText={setPreview} keyboardType="number-pad" />
        <Field
          label="Online release date"
          value={release}
          onChangeText={setRelease}
          placeholder="YYYY-MM-DD"
          hint="Tip: set this 2 to 4 weeks after the print launch to protect hardcopy sales."
        />
        <Row style={{ marginBottom: 12 }}>
          <Switch value={published} onValueChange={setPublished} />
          <Body>Published (visible to readers)</Body>
        </Row>

        <Heading>Pages ({pageCount})</Heading>
        <Body muted style={{ marginBottom: 8 }}>
          Export the magazine as one image per page (JPG or PNG), then pick them all in order. This replaces existing pages.
        </Body>
        <Button title="Upload pages" variant="secondary" onPress={uploadPages} loading={busy} />
        {status && <Body muted>{status}</Body>}

        <ErrorText text={error} />
        <Button title="Save" onPress={async () => (await save()) && router.back()} style={{ marginTop: 16 }} />
      </Screen>
    </AdminGate>
  );
}
