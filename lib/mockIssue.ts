import type { ImageSourcePropType } from 'react-native';
import type { Issue } from './types';

// Draft only: a mock of SIRAT Issue 1 bundled with the app, so the reader can be shown
// before real pages are uploaded. Pages uploaded in Admin > Magazine issues replace it.
export const MOCK_ISSUE_ID = '11111111-1111-1111-1111-111111111111';

export const MOCK_PAGES: ImageSourcePropType[] = [
  require('../assets/issue1/page-1.jpg'),
  require('../assets/issue1/page-2.jpg'),
  require('../assets/issue1/page-3.jpg'),
  require('../assets/issue1/page-4.jpg'),
  require('../assets/issue1/page-5.jpg'),
  require('../assets/issue1/page-6.jpg'),
  require('../assets/issue1/page-7.jpg'),
  require('../assets/issue1/page-8.jpg'),
];

export function isMockIssue(id: string | undefined) {
  return id === MOCK_ISSUE_ID;
}

/** Cover to show for an issue: the uploaded cover, else the mock cover for Issue 1. */
export function issueCover(issue: Pick<Issue, 'id' | 'cover_url'>): ImageSourcePropType | null {
  if (issue.cover_url) return { uri: issue.cover_url };
  return isMockIssue(issue.id) ? MOCK_PAGES[0] : null;
}
