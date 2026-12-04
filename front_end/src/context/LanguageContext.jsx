import { createContext, useContext, useState } from 'react';
import en from '../i18n/en.json';
import am from '../i18n/am.json';

const translations = { en, am };
export const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const saved = localStorage.getItem('dp_lang');
  const [lang, setLang] = useState(saved && translations[saved] ? saved : 'en');

  const toggleLanguage = (nextLang) => {
    const validNext = typeof nextLang === 'string' && translations[nextLang] ? nextLang : null;
    const target = validNext || (lang === 'en' ? 'am' : 'en');
    setLang(target);
    localStorage.setItem('dp_lang', target);
  };

  const t = (path) => {
    return path.split('.').reduce((acc, key) => acc?.[key], translations[lang]) || path;
  };

  return (
    <LanguageContext.Provider value={{ lang, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
