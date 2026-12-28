import type { ImageSourcePropType } from 'react-native';
import { SIRAT01_PAGES } from './siratPages';
import type { Issue } from './types';

// SIRAT Issue 1 bundled with the app, so the reader works without uploads. Pages uploaded in Admin > Magazine issues replace it.
export const MOCK_ISSUE_ID = '11111111-1111-1111-1111-111111111111';

/** The real SIRAT 01 pages (see lib/siratPages.ts); the first is the cover. */
export const MOCK_PAGES: ImageSourcePropType[] = SIRAT01_PAGES.map((p) => p.source);

export function isMockIssue(id: string | undefined) {
  return id === MOCK_ISSUE_ID;
}

/** Cover to show for an issue: the uploaded cover, else the mock cover for Issue 1. */
export function issueCover(issue: Pick<Issue, 'id' | 'cover_url'>): ImageSourcePropType | null {
  if (issue.cover_url) return { uri: issue.cover_url };
  return isMockIssue(issue.id) ? MOCK_PAGES[0] : null;
}
