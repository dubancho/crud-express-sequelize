import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { setApiLanguage } from '../api';
import { en, type Dict } from './en';
import { es } from './es';

export type Lang = 'en' | 'es';

const STORAGE_KEY = 'prisma.lang';
const DICTIONARIES: Record<Lang, Dict> = { en, es };

function initialLang(): Lang {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'en' || saved === 'es') return saved;
  return navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en';
}

interface I18nState {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Dict;
}

const I18nContext = createContext<I18nState | null>(null);

/** Holds the chosen language, remembers it, and keeps <html lang>, the title and the API client in sync. */
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const t = DICTIONARIES[lang];

  setApiLanguage(lang);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description);
  }, [lang, t]);

  const value = useMemo(() => ({ lang, setLang, t }), [lang, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <LanguageProvider>');
  return ctx;
}
