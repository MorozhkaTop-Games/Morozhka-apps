import { getTheme, setTheme, getLang, setLang } from './theme.js';
import { loadLocale } from './i18n.js';

const LANGS = [
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
  { code: 'be', label: 'Беларуская' },
  { code: 'uk', label: 'Українська' },
  { code: 'de', label: 'Deutsch' },
  { code: 'es', label: 'Español' },
];

const THEMES = [
  { code: 'system', key: 'theme.system', fallback: 'Системная' },
  { code: 'light',  key: 'theme.light',  fallback: 'Светлая'   },
  { code: 'dark',   key: 'theme.dark',   fallback: 'Тёмная'    },
  { code: 'winter', key: 'theme.winter', fallback: 'Зимняя'    },
];

export function mountControls() {
  const host = document.querySelector('.header-controls');
  if (!host) {
    console.warn('[ui] .header-controls не найден');
    return;
  }

  host.innerHTML = '';

  // Язык
  const langSelect = document.createElement('select');
  langSelect.className = 'ctrl-select';
  langSelect.setAttribute('aria-label', 'Language');
  LANGS.forEach(l => {
    const opt = document.createElement('option');
    opt.value = l.code;
    opt.textContent = l.label;
    langSelect.appendChild(opt);
  });
  langSelect.value = getLang();
  langSelect.addEventListener('change', () => {
    setLang(langSelect.value);
    location.reload();
  });

  // Тема — текст сразу из fallback
  const themeSelect = document.createElement('select');
  themeSelect.className = 'ctrl-select';
  themeSelect.setAttribute('aria-label', 'Theme');
  THEMES.forEach(tm => {
    const opt = document.createElement('option');
    opt.value = tm.code;
    opt.dataset.i18nKey = tm.key;
    opt.dataset.fallback = tm.fallback;
    opt.textContent = tm.fallback; // ← сразу видно
    themeSelect.appendChild(opt);
  });
  themeSelect.value = getTheme();
  themeSelect.addEventListener('change', () => {
    setTheme(themeSelect.value);
  });

  host.appendChild(langSelect);
  host.appendChild(themeSelect);

  // Переводим в фоне (не блокирует рендер)
  translateThemeOptions(themeSelect);

  if (!document.documentElement.hasAttribute('data-theme')) {
    setTheme(getTheme());
  }
}

async function translateThemeOptions(select) {
  try {
    const data = await loadLocale();
    select.querySelectorAll('option').forEach(opt => {
      const key = opt.dataset.i18nKey;
      if (!key) return;
      const val = key.split('.').reduce((o, k) => (o == null ? o[k] : o[k]), data);
      if (typeof val === 'string' && val) opt.textContent = val;
    });
  } catch (e) {
    // нет словаря — остаются fallback'и, ничего страшного
    console.warn('[ui] themes not translated:', e.message);
  }
}
