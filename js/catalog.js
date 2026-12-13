import { applyI18n, t } from './i18n.js';

const state = { apps: [], category: 'all' };
const grid = document.getElementById('apps');
const filters = document.getElementById('filters');

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}
function fallbackLetter(title) {
  return esc((title || '?').trim().charAt(0).toUpperCase());
}

// Локализация поля: ищет key_<lang>, затем key
function loc(obj, key) {
  const lang = document.documentElement.lang || 'ru';
  if (obj && obj[`${key}_${lang}`] != null) return obj[`${key}_${lang}`];
  if (obj && obj[key] != null) return obj[key];
  return '';
}

// Перевод жанра: genre.arcade → «Аркада»
function genreLabel(g) {
  if (!g) return '';
  return t('genre.' + g, g);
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

function render() {
  const list = state.category === 'all'
    ? state.apps
    : state.apps.filter(a => a.category === state.category);

  if (!list.length) {
    grid.innerHTML = `<div class="empty">${esc(t('catalog.empty'))}</div>`;
    return;
  }

  grid.innerHTML = list.map(a => {
    const soon = a.status === 'soon' || !a.download_available || !a.download_url;
    const hasIcon = a.icon && (a.icon.startsWith('http') || a.icon.startsWith('/') || a.icon.startsWith('img/'));
    const iconHTML = hasIcon
      ? `<img class="icon" src="${esc(a.icon)}" alt="" loading="lazy"
              referrerpolicy="no-referrer"
              onerror="this.outerHTML='<div class=\\'icon-fallback\\'>${fallbackLetter(a.title)}</div>'">`
      : `<div class="icon-fallback">${fallbackLetter(a.title)}</div>`;

    return `
      <a class="app-card" href="app.html?slug=${encodeURIComponent(a.slug)}">
        ${iconHTML}
        <div class="body">
          <h3>${esc(loc(a, 'title'))}</h3>
          <div class="author">${esc(a.author || '')}</div>
          <div class="short">${esc(loc(a, 'short'))}</div>
          <div class="meta">
            ${a.version ? `<span>v${esc(a.version)}</span>` : ''}
            ${a.size ? `<span>${esc(loc(a, 'size'))}</span>` : ''}
            ${soon ? `<span class="soon">${esc(t('catalog.soon'))}</span>` : ''}
          </div>
        </div>
      </a>
    `;
  }).join('');
}

async function boot() {
  await applyI18n();
  await load();
  window.addEventListener('contentlangchange', () => {
    renderFilters();
    render();
  });
}
boot();
