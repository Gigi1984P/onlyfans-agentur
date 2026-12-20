'use client';

import { createContext, useContext, useState, useCallback } from 'react';
import { dictionaries, Language, Translations } from './dictionaries';

function getNestedValue(obj: Translations, path: string): string {
  const keys = path.split('.');
  let current: Translations | string | undefined = obj;
  for (const key of keys) {
    if (current && typeof current === 'object' && key in current) {
      current = current[key];
    } else {
      return path; // Fallback: return key path
    }
  }
  return typeof current === 'string' ? current : path;
}

function createTranslator(lang: Language) {
  return (key: string, params?: Record<string, string | number>): string => {
    const dict = dictionaries[lang];
    let value = getNestedValue(dict, key);
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        value = value.replace(`{${k}}`, String(v));
      });
    }
    return value;
  };
}

interface I18nContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

// Default context für SSR (immer verfügbar)
const defaultContext: I18nContextValue = {
  lang: 'de',
  setLang: () => {},
  t: createTranslator('de'),
};

const I18nContext = createContext<I18nContextValue>(defaultContext);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('lang') as Language | null;
      if (stored && (stored === 'de' || stored === 'en' || stored === 'it')) return stored;
    }
    return 'de';
  });

  const setLang = useCallback((newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem('lang', newLang);
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      return createTranslator(lang)(key, params);
    },
    [lang]
  );

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
