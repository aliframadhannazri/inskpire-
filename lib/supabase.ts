import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

// The project URL and *publishable* key are safe to ship inside the app:
// access is enforced by the database rules, not by hiding the key.
// NEVER put the secret (sb_secret_...) or service_role key here.
// A .env file (EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY) overrides these.
const DEFAULT_URL = 'https://zefgxxiqpqemvzzqbjrf.supabase.co';
const DEFAULT_PUBLISHABLE_KEY = 'sb_publishable_xJy7OY2FkS-P2TPxpXW-OA_x-q2QNQW';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL || DEFAULT_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || DEFAULT_PUBLISHABLE_KEY;

export const isConfigured = Boolean(url && anonKey);

export const supabase = createClient(url || 'https://example.supabase.co', anonKey || 'missing-key', {
  auth: {
    storage: Platform.OS === 'web' ? undefined : AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

/** Turns a Supabase/PostgREST error into a short message for the reader. */
export function errorMessage(e: unknown): string {
  if (!e) return 'Something went wrong';
  if (typeof e === 'string') return e;
  const m = (e as { message?: string }).message;
  return m ?? 'Something went wrong';
}
