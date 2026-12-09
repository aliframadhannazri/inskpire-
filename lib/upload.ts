import * as ImagePicker from 'expo-image-picker';
import { supabase } from './supabase';

export async function pickImage(): Promise<ImagePicker.ImagePickerAsset | null> {
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
  if (res.canceled || !res.assets?.length) return null;
  return res.assets[0];
}

export async function pickImages(): Promise<ImagePicker.ImagePickerAsset[]> {
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.85,
    allowsMultipleSelection: true,
    orderedSelection: true,
  });
  if (res.canceled) return [];
  return res.assets ?? [];
}

/** Uploads a picked image to a storage bucket and returns its path. */
export async function uploadAsset(bucket: string, path: string, asset: ImagePicker.ImagePickerAsset) {
  const body = await (await fetch(asset.uri)).arrayBuffer();
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, body, { contentType: asset.mimeType ?? 'image/jpeg', upsert: true });
  if (error) throw error;
  return path;
}

export function extOf(asset: ImagePicker.ImagePickerAsset) {
  const fromName = asset.fileName?.split('.').pop();
  if (fromName && fromName.length <= 4) return fromName.toLowerCase();
  return asset.mimeType?.split('/')[1] ?? 'jpg';
}
