import { createContext, useCallback, useContext, useState } from 'react';
import translations from './translations';
import { setLocale } from '../utils';

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => localStorage.getItem('bc_lang') || 'en');
  setLocale(lang === 'tl' ? 'fil-PH' : 'en-US'); // date formatting follows the language

  const t = useCallback(
    (key, vars) => {
      let s = translations[lang]?.[key] ?? translations.en[key] ?? key;
      if (vars) for (const k of Object.keys(vars)) s = s.split(`{${k}}`).join(vars[k]);
      return s;
    },
    [lang]
  );

  const setLang = useCallback((l) => {
    const next = l === 'tl' ? 'tl' : 'en';
    localStorage.setItem('bc_lang', next);
    document.documentElement.lang = next === 'tl' ? 'fil' : 'en';
    setLangState(next);
  }, []);

  return <I18nContext.Provider value={{ t, lang, setLang }}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
