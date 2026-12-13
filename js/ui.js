import { getTheme, setTheme, getLang, setLang } from './theme.js';
import { applyI18n } from './i18n.js';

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
  if (!host) return;

  host.innerHTML = `
    <div class="ctrl" data-ctrl="lang">
      <button class="ctrl-btn" type="button" aria-haspopup="listbox" aria-expanded="false">
        <span class="ctrl-value" data-lang-value></span>
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <ul class="ctrl-menu" role="listbox"></ul>
    </div>
    <div class="ctrl" data-ctrl="theme">
      <button class="ctrl-btn ctrl-btn-icon" type="button" aria-haspopup="listbox" aria-expanded="false" aria-label="Theme">
        <span class="theme-dot" aria-hidden="true"></span>
      </button>
      <ul class="ctrl-menu" role="listbox"></ul>
    </div>
  `;

  // Заполняем список языков
  const langCtrl = host.querySelector('[data-ctrl="lang"]');
  const langMenu = langCtrl.querySelector('.ctrl-menu');
  langMenu.innerHTML = LANGS.map(l =>
    `<li role="option" data-value="${l.code}">${l.label}</li>`
  ).join('');

  // Заполняем список тем (label подтянем из i18n после загрузки)
  const themeCtrl = host.querySelector('[data-ctrl="theme"]');
  const themeMenu = themeCtrl.querySelector('.ctrl-menu');
  themeMenu.innerHTML = THEMES.map(t =>
    `<li role="option" data-value="${t.code}" data-i18n-key="${t.key}">${t.key}</li>`
  ).join('');

  // Обработчики открытия/закрытия
  host.querySelectorAll('.ctrl').forEach(ctrl => {
    const btn = ctrl.querySelector('.ctrl-btn');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = ctrl.classList.contains('open');
      host.querySelectorAll('.ctrl').forEach(c => {
        c.classList.remove('open');
        c.querySelector('.ctrl-btn').setAttribute('aria-expanded', 'false');
      });
      if (!open) {
        ctrl.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
  document.addEventListener('click', () => {
    host.querySelectorAll('.ctrl').forEach(c => {
      c.classList.remove('open');
      c.querySelector('.ctrl-btn').setAttribute('aria-expanded', 'false');
    });
  });

  // Выбор языка
  langMenu.querySelectorAll('li').forEach(li => {
    li.addEventListener('click', () => {
      setLang(li.dataset.value);
    });
  });

  // Выбор темы
  themeMenu.querySelectorAll('li').forEach(li => {
    li.addEventListener('click', () => {
      setTheme(li.dataset.value);
    });
  });

  syncUI();

  // Реакция на смену языка / темы
  window.addEventListener('langchange', async () => {
    await applyI18n();
    syncUI();
    window.dispatchEvent(new CustomEvent('contentlangchange'));
  });
  window.addEventListener('themechange', syncUI);
}

function syncUI() {
  const host = document.querySelector('.header-controls');
  if (!host) return;

  // Язык
  const lang = getLang();
  const langCtrl = host.querySelector('[data-ctrl="lang"]');
  const langLabel = LANGS.find(l => l.code === lang)?.label || lang.toUpperCase();
  langCtrl.querySelector('[data-lang-value]').textContent = langLabel;
  langCtrl.querySelectorAll('.ctrl-menu li').forEach(li => {
    li.classList.toggle('selected', li.dataset.value === lang);
  });

  // Тема — значок и подписи из i18n
  const theme = getTheme();
  const themeCtrl = host.querySelector('[data-ctrl="theme"]');
  themeCtrl.querySelectorAll('.ctrl-menu li').forEach(li => {
    li.classList.toggle('selected', li.dataset.value === theme);
    const key = li.dataset.i18nKey;
    // значение из загруженного словаря, если есть
    import('./i18n.js').then(({ t }) => {
      li.textContent = t(key, key);
    });
  });
  const dot = themeCtrl.querySelector('.theme-dot');
  dot.dataset.theme = theme;
}
