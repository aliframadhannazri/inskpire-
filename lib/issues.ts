import type { ImageSourcePropType } from 'react-native';
import { isMockIssue, MOCK_PAGES } from './mockIssue';
import { supabase } from './supabase';

/** Signed links for the pages this reader may open (preview or all if owned). */
export async function loadPageUrls(issueId: string): Promise<{ page: number; url: string }[]> {
  const { data: pages, error } = await supabase
    .from('issue_pages')
    .select('page_number, storage_path')
    .eq('issue_id', issueId)
    .order('page_number');
  if (error) throw error;
  if (!pages?.length) return [];
  const { data: signed, error: e2 } = await supabase.storage
    .from('issue-pages')
    .createSignedUrls(pages.map((p) => p.storage_path), 60 * 60);
  if (e2) throw e2;
  return pages
    .map((p, i) => ({ page: p.page_number, url: signed?.[i]?.signedUrl ?? '' }))
    .filter((p) => p.url);
}

/** Pages to show in the app: uploaded pages, or the bundled mock for Issue 1 (draft). */
export async function loadPages(issueId: string): Promise<{ page: number; source: ImageSourcePropType }[]> {
  const uploaded = await loadPageUrls(issueId);
  if (uploaded.length) return uploaded.map((p) => ({ page: p.page, source: { uri: p.url } }));
  if (isMockIssue(issueId)) return MOCK_PAGES.map((source, i) => ({ page: i + 1, source }));
  return [];
}

export async function ownedIssueIds(userId: string | undefined): Promise<Set<string>> {
  if (!userId) return new Set();
  const { data } = await supabase.from('purchases').select('issue_id').eq('user_id', userId).eq('status', 'paid');
  return new Set((data ?? []).map((r) => r.issue_id as string));
}
