import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { sv, type Dict } from './sv';
import { en } from './en';

export type Lang = 'sv' | 'en';
export const LANGS: Record<Lang, Dict> = { sv, en };
const KEY = 'd365mock.lang';
const FALLBACK: Lang = 'en';

/** Första språk i webbläsarens önskelista som vi har, annars engelska. */
export function preferredLang(list: readonly string[] = navigator.languages ?? [navigator.language]): Lang {
  for (const l of list) {
    const base = l.toLowerCase().split('-')[0];
    if (base in LANGS) return base as Lang;
  }
  return FALLBACK;
}

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && saved in LANGS) return saved as Lang;
  } catch {
    /* localStorage kan vara avstängt */
  }
  return preferredLang();
}

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: Dict };
const I18n = createContext<Ctx>({ lang: FALLBACK, setLang: () => {}, t: LANGS[FALLBACK] });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const value = useMemo<Ctx>(
    () => ({
      lang,
      t: LANGS[lang],
      setLang: (l) => {
        setLangState(l);
        try {
          localStorage.setItem(KEY, l);
        } catch {
          /* ignorera */
        }
      },
    }),
    [lang],
  );
  return <I18n.Provider value={value}>{children}</I18n.Provider>;
}

export const useI18n = () => useContext(I18n);
export const useT = () => useContext(I18n).t;
