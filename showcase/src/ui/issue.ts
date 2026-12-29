import { ISSUE, LEAD } from '../data/content';
import { storyById } from '../data/stories';
import { get, watch } from '../state/store';
import type { Checkout } from './checkout';
import { $, $$ } from './dom';
import { bi } from './i18n';

/** Opens the reading room at a page, loading its code the first time. */
export const enterRoom = (() => {
  let room: Promise<import('../room/Room').Room> | null = null;
  return async (page?: number): Promise<void> => {
    room ??= import('../room/Room').then(({ Room }) => new Room());
    try {
      (await room).open(page);
    } catch (error) {
      room = null;
      throw error;
    }
  };
})();

/** Every "read the full issue" button: to the checkout first, straight to the reading room once it is paid for. */
export const initIssue = (checkout: Checkout): void => {
  const buttons = $$('[data-open-issue]');
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      if (get('unlocked')) void enterRoom();
      else checkout.open({ kind: 'issue', ...ISSUE });
    }),
  );
  $('[data-open-room]').addEventListener('click', () => {
    if (get('unlocked')) void enterRoom();
    else checkout.open({ kind: 'issue', ...ISSUE });
  });
  // The lead story opens at its own page once the issue is paid for.
  const lead = $('[data-open-lead]');
  const { pages } = storyById(LEAD);
  lead.addEventListener('click', () => {
    if (get('unlocked')) void enterRoom(pages[0]);
    else checkout.open({ kind: 'issue', ...ISSUE }, pages[0]);
  });
  watch('unlocked', (unlocked) =>
    buttons.forEach((b) => {
      (b.querySelector('span') ?? b).innerHTML = bi(
        unlocked ? { ms: 'Masuk Bilik Baca', en: 'Enter the Reading Room' } : { ms: 'Buka Edisi Penuh • RM13.90', en: 'Read Full Issue • RM13.90' },
      );
    }),
  );
};
