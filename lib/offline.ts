import { MERCH } from './merch';
import { MOCK_ISSUE_ID } from './mockIssue';
import type { Issue, Product, StoreSettings, Submission, Theme } from './types';

// Built-in copy of the shop and issue, used when the database can't be reached
// (no signal, or the web version hosted somewhere that blocks it). Live data wins whenever it loads.

export const OFFLINE_ISSUE: Issue = {
  id: MOCK_ISSUE_ID,
  issue_number: 1,
  title: 'SIRAT',
  description: 'Dari Sirat ke Hakikat',
  cover_url: null,
  digital_price_cents: 1390,
  preview_pages: 0,
  digital_release_date: null,
  published: true,
};

export const OFFLINE_PRODUCTS: Product[] = MERCH.map((m) => ({
  id: m.id,
  kind: 'merch',
  name: m.name[0],
  description: m.description[0],
  price_cents: m.price_cents,
  image_url: null,
  variants: [],
  stock: 1,
  issue_id: null,
  includes_digital: false,
  featured: false,
  active: true,
})) as unknown as Product[];

export const OFFLINE_SUBMIT = {
  theme: null as Theme | null,
  settings: {
    delivery_enabled: false,
    delivery_fee_cents: 0,
    pickup_enabled: false,
    pickup_location: '',
    submission_min_words: 100,
    submission_max_words: 2000,
  } as StoreSettings,
  mine: [] as Submission[],
};

/** Runs a database load; if it fails or takes over `ms`, returns the built-in fallback instead. */
export async function orOffline<T>(load: () => Promise<T>, fallback: T, ms = 3000): Promise<T> {
  // The hosted web copy (opened from the QR code) can't reach the database: use the built-in data straight away.
  if ((globalThis as { __INKSPIRE_OFFLINE__?: boolean }).__INKSPIRE_OFFLINE__) return fallback;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<T>((resolve) => {
    timer = setTimeout(() => resolve(fallback), ms);
  });
  try {
    return await Promise.race([load(), late]);
  } catch {
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}
