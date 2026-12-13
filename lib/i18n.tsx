import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, fonts } from '@/constants/theme';

// BM | EN switch, same as the website.
//
// ✏️  HOW IT WORKS
//   In a screen:  const { t } = useLang();   then   t('English text', 'Teks Bahasa Melayu')
//   The first text is English, the second is Bahasa Melayu. BM is the default.
//   The reader's choice is remembered on their device.
//   The articles themselves stay in the language the writer used.

export type Lang = 'ms' | 'en';

const KEY = 'inkspire-lang';

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (en: string, ms: string) => string };

const LangContext = createContext<Ctx>({ lang: 'ms', setLang: () => {}, t: (_en, ms) => ms });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('ms');
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => {
        if (v === 'en' || v === 'ms') setLangState(v);
      })
      .catch(() => {});
  }, []);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    AsyncStorage.setItem(KEY, l).catch(() => {});
  }, []);
  const t = useCallback((en: string, ms: string) => (lang === 'ms' ? ms : en), [lang]);
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

/** Small "BM | EN" switch, shown at the top right of every tab. */
export function LangToggle({ dark }: { dark?: boolean }) {
  const { lang, setLang } = useLang();
  const fg = dark ? colors.parchment : colors.ink;
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="Language / Bahasa"
      style={{ flexDirection: 'row', borderWidth: 1, borderColor: colors.gold, borderRadius: 999, overflow: 'hidden', marginHorizontal: 12 }}>
      {(['ms', 'en'] as const).map((l) => {
        const on = lang === l;
        return (
          <Pressable
            key={l}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={l === 'ms' ? 'Bahasa Melayu' : 'English'}
            onPress={() => setLang(l)}
            style={{ paddingHorizontal: 12, paddingVertical: 6, minWidth: 44, alignItems: 'center', backgroundColor: on ? colors.gold : 'transparent' }}>
            <Text style={{ fontFamily: fonts.sansSemi, fontSize: 12, letterSpacing: 1, color: on ? colors.ink : fg }}>
              {l === 'ms' ? 'BM' : 'EN'}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Culture group names, as on the website's filter. */
export const CATEGORY_LABEL: Record<string, [string, string]> = {
  'Malay heritage': ['Malay heritage', 'Warisan Melayu'],
  'Chinese heritage': ['Chinese heritage', 'Warisan Cina'],
  'Indian heritage': ['Indian heritage', 'Warisan India'],
  'Jendela Loka': ['Jendela Loka · the world', 'Jendela Loka'],
};

export function useCategoryLabel() {
  const { lang } = useLang();
  return (c: string) => {
    const p = CATEGORY_LABEL[c];
    return p ? p[lang === 'ms' ? 1 : 0] : c;
  };
}
