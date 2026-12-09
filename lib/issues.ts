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

export async function ownedIssueIds(userId: string | undefined): Promise<Set<string>> {
  if (!userId) return new Set();
  const { data } = await supabase.from('purchases').select('issue_id').eq('user_id', userId).eq('status', 'paid');
  return new Set((data ?? []).map((r) => r.issue_id as string));
}
