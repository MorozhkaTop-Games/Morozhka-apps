import { getLang } from './theme.js';

const cache = new Map();

export async function loadLocale(lang = getLang()) {
  if (cache.has(lang)) return cache.get(lang);
  const res = await fetch(`data/i18n/${lang}.json`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Locale not found: ' + lang);
  const data = await res.json();
  cache.set(lang, data);
  return data;
}

let current = null;

export async function applyI18n() {
  current = await loadLocale();
  // data-i18n="key.path" → textContent
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    const val = get(current, key);
    if (val != null) el.textContent = val;
  });
  // data-i18n-attr="placeholder:key,title:key"
  document.querySelectorAll('[data-i18n-attr]').forEach(el => {
    el.dataset.i18nAttr.split(',').forEach(pair => {
      const [attr, key] = pair.split(':').map(s => s.trim());
      const val = get(current, key);
      if (val != null) el.setAttribute(attr, val);
    });
  });
  return current;
}

export function t(key, fallback = key) {
  if (!current) return fallback;
  return get(current, key) ?? fallback;
}

function get(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
}
