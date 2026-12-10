import en from './en.json';
import kn from './kn.json';
import hi from './hi.json';

export const dictionaries = { en, kn, hi };
export const languages = ['en', 'kn', 'hi'];

// Page file for each language (all at the site root, so relative links work anywhere).
export const pageFor = (lang) => (lang === 'en' ? 'index.html' : `${lang}.html`);

// Returns a translator for one language. Missing keys fall back to English,
// so a new key only has to be added to en.json first.
export function useT(lang) {
  const dict = dictionaries[lang] ?? en;
  return (key) => dict[key] ?? en[key] ?? key;
}

// Lists are stored as one string separated by "|" so the files stay simple key-value pairs.
export const list = (value) => value.split('|').map((s) => s.trim()).filter(Boolean);
