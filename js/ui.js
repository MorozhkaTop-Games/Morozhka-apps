import { getTheme, setTheme, getLang, setLang } from './theme.js';
import { applyI18n, t } from './i18n.js';

const LANGS = [
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
  { code: 'be', label: 'Беларуская' },
  { code: 'uk', label: 'Українська' },
  { code: 'de', label: 'Deutsch' },
  { code: 'es', label: 'Español' },
];

const THEMES = [
  { code: 'system', key: 'theme.system' },
  { code: 'light',  key: 'theme.light' },
  { code: 'dark',   key: 'theme.dark' },
  { code: 'winter', key: 'theme.winter' },
];

export function mountControls() {
  const host = document.querySelector('.header-controls');
  if (!host) {
    console.warn('[ui] .header-controls не найден в DOM');
    return;
  }

  // Собираем <select> для языка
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
    // перезагружаем переводы и страницу, чтобы всё обновилось синхронно
    location.reload();
  });

  // Собираем <select> для темы
  const themeSelect = document.createElement('select');
  themeSelect.className = 'ctrl-select';
  themeSelect.setAttribute('aria-label', 'Theme');
  THEMES.forEach(tm => {
    const opt = document.createElement('option');
    opt.value = tm.code;
    opt.dataset.i18nKey = tm.key;
    themeSelect.appendChild(opt);
  });
  themeSelect.value = getTheme();
  themeSelect.addEventListener('change', () => {
    setTheme(themeSelect.value);
  });

  host.innerHTML = '';
  host.appendChild(langSelect);
  host.appendChild(themeSelect);

  // Заполняем подписи тем из i18n
  fillThemeLabels(themeSelect);

  // При смене языка (если не через reload) — обновить подписи
  window.addEventListener('langchange', () => fillThemeLabels(themeSelect));

  // Выставляем data-theme ещё раз на случай, если inline-скрипт не сработал
  if (!document.documentElement.hasAttribute('data-theme')) {
    setTheme(getTheme());
  }
}

function fillThemeLabels(select) {
  select.querySelectorAll('option').forEach(opt => {
    const key = opt.dataset.i18nKey;
    if (key) {
      const val = t(key, '');
      if (val) opt.textContent = val;
    }
  });
}
