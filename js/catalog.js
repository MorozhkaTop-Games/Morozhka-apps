import { applyI18n, t } from './i18n.js';

const state = { apps: [], category: 'all', query: '', sort: 'updated' };
const grid = document.getElementById('apps');
const filters = document.getElementById('filters');
const searchInput = document.getElementById('catalog-search');
const sortSelect = document.getElementById('catalog-sort');
const countEl = document.getElementById('count');

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}
function fallbackLetter(title) {
  return esc((title || '?').trim().charAt(0).toUpperCase());
}
function loc(obj, key) {
  const lang = document.documentElement.lang || 'ru';
  const localized = obj?.[`${key}_${lang}`];
  if (localized != null && String(localized).trim() !== '') return localized;
  if (obj?.[key] != null) return obj[key];
  return '';
}
function genreLabel(g) {
  if (!g) return '';
  return t('genre.' + g, g);
}
function localizeSize(sizeStr) {
  if (!sizeStr) return '';
  const lang = document.documentElement.lang || 'ru';
  const map = {
    ru: { 'МБ': 'МБ', 'КБ': 'КБ', 'ГБ': 'ГБ' },
    en: { 'МБ': 'MB', 'КБ': 'KB', 'ГБ': 'GB' },
    be: { 'МБ': 'МБ', 'КБ': 'КБ', 'ГБ': 'ГБ' },
    uk: { 'МБ': 'МБ', 'КБ': 'КБ', 'ГБ': 'ГБ' },
    de: { 'МБ': 'MB', 'КБ': 'KB', 'ГБ': 'GB' },
    es: { 'МБ': 'MB', 'КБ': 'KB', 'ГБ': 'GB' },
  };
  const table = map[lang] || map.ru;
  let out = sizeStr;
  for (const k in table) out = out.split(k).join(table[k]);
  return out;
}

async function load() {
  try {
    const res = await fetch('data/apps.json', { cache: 'no-store' });
    if (!res.ok) throw new Error(t('catalog.error'));
    const data = await res.json();
    state.apps = (data.apps || []).filter(a => a.status !== 'hidden');
    renderFilters();
    render();
  } catch (e) {
    grid.innerHTML = `<div class="empty">${esc(t('catalog.error'))}: ${esc(e.message)}</div>`;
  }
}

function renderFilters() {
  const cats = ['all', ...new Set(state.apps.map(a => a.category).filter(Boolean))];
  filters.innerHTML = '';
  cats.forEach(cat => {
    const b = document.createElement('button');
    b.className = 'filter-btn' + (state.category === cat ? ' active' : '');
    b.textContent = cat === 'all' ? t('catalog.all') : genreLabel(cat);
    b.onclick = () => { state.category = cat; renderFilters(); render(); };
    filters.appendChild(b);
  });
}

function getVisible() {
  let list = state.category === 'all'
    ? [...state.apps]
    : state.apps.filter(a => a.category === state.category);

  if (state.query.trim()) {
    const q = state.query.trim().toLowerCase();
    list = list.filter(a =>
      (loc(a, 'title') || '').toLowerCase().includes(q) ||
      (loc(a, 'short') || '').toLowerCase().includes(q) ||
      (a.author || '').toLowerCase().includes(q)
    );
  }

  const byTitle = (a, b) => (loc(a, 'title') || '').localeCompare(loc(b, 'title') || '', 'ru');
  if (state.sort === 'title') list.sort(byTitle);
  else if (state.sort === 'title_desc') list.sort((a, b) => byTitle(b, a));
  else list.sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''));

  return list;
}

function render() {
  const list = getVisible();

  if (countEl) {
    countEl.textContent = list.length
      ? `${t('catalog.found')}: ${list.length}`
      : '';
  }

  if (!list.length) {
    grid.innerHTML = `<div class="empty">${esc(t('catalog.empty'))}</div>`;
    return;
  }

  grid.innerHTML = list.map((a, i) => {
    const soon = a.status === 'soon' || !a.download_available || !a.download_url;
    const hasIcon = a.icon && (a.icon.startsWith('http') || a.icon.startsWith('/') || a.icon.startsWith('img/'));
    const iconHTML = hasIcon
      ? `<img class="icon" src="${esc(a.icon)}" alt="" loading="lazy"
              referrerpolicy="no-referrer"
              onerror="this.outerHTML='<div class=\\'icon-fallback\\'>${fallbackLetter(loc(a,'title'))}</div>'">`
      : `<div class="icon-fallback">${fallbackLetter(loc(a,'title'))}</div>`;

    return `
      <a class="app-card appear" style="animation-delay:${Math.min(i * 40, 400)}ms" href="app.html?slug=${encodeURIComponent(a.slug)}">
        ${iconHTML}
        <div class="body">
          <h3>${esc(loc(a, 'title'))}</h3>
          <div class="author">${esc(a.author || '')}</div>
          <div class="short">${esc(loc(a, 'short'))}</div>
          <div class="meta">
            ${a.version && a.version !== '—' ? `<span>v${esc(a.version)}</span>` : ''}
            ${a.size && a.size !== '—' ? `<span>${esc(localizeSize(loc(a, 'size')))}</span>` : ''}
            ${a.age_rating ? `<span>${esc(a.age_rating)}</span>` : ''}
            ${soon ? `<span class="soon">${esc(t('catalog.soon'))}</span>` : ''}
          </div>
        </div>
      </a>
    `;
  }).join('');
}

function bindToolbar() {
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      state.query = searchInput.value;
      render();
    });
  }
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      state.sort = sortSelect.value;
      render();
    });
  }
}

async function boot() {
  await applyI18n();
  bindToolbar();
  await load();
  window.addEventListener('contentlangchange', () => {
    renderFilters();
    render();
  });
}
boot();
