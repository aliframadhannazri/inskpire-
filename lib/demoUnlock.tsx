import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { MOCK_ISSUE_ID } from './mockIssue';

// Demo unlock for SIRAT 01. After the simulated checkout (components/MockCheckout.tsx) the app
// remembers ONE yes/no flag on this device, so the full issue stays open after a reload.
// No payment details are kept here or anywhere else: the checkout form never leaves the screen.
const KEY = 'inkspire-demo-unlocked';

type DemoUnlock = { unlocked: boolean; unlock: () => void; reset: () => void };

const Ctx = createContext<DemoUnlock>({ unlocked: false, unlock: () => {}, reset: () => {} });

export function DemoUnlockProvider({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => v === '1' && setUnlocked(true))
      .catch(() => {});
  }, []);
  const unlock = useCallback(() => {
    setUnlocked(true);
    AsyncStorage.setItem(KEY, '1').catch(() => {});
  }, []);
  const reset = useCallback(() => {
    setUnlocked(false);
    AsyncStorage.removeItem(KEY).catch(() => {});
  }, []);
  return <Ctx.Provider value={{ unlocked, unlock, reset }}>{children}</Ctx.Provider>;
}

export function useDemoUnlock() {
  return useContext(Ctx);
}

/** True if this issue is open through the demo unlock (only SIRAT 01 can be). */
export function demoOwns(unlocked: boolean, issueId: string | undefined) {
  return unlocked && issueId === MOCK_ISSUE_ID;
}
