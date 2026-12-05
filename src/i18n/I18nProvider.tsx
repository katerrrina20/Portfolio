import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import kk from '@/locales/kk.json';
import ru from '@/locales/ru.json';
import en from '@/locales/en.json';

export type Lang = 'kk' | 'ru' | 'en';

type Dict = typeof en;

const dictionaries: Record<Lang, Dict> = { kk, ru, en };

export const LANGS: Lang[] = ['kk', 'ru', 'en'];

const STORAGE_KEY = 'portfolio-lang';

function detectLang(): Lang {
  // Review M-02 (AC-24): storage can be blocked (privacy settings); never let that break the page.
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && saved in dictionaries) return saved as Lang;
  } catch {
    /* storage unavailable: use the default language */
  }
  return 'ru';
}

type I18nValue = {
  lang: Lang;
  t: Dict;
  setLang: (lang: Lang) => void;
};

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => detectLang());

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage unavailable: the choice lasts until the page is closed */
    }
  }, []);

  useEffect(() => {
    const t = dictionaries[lang];
    // FR-02 / AC-01: <html lang>, page title and meta description follow the language
    document.documentElement.lang = lang;
    document.title = t.meta.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', t.meta.description);
  }, [lang]);

  const value = useMemo<I18nValue>(() => ({ lang, t: dictionaries[lang], setLang }), [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
