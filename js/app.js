import { applyI18n, t } from './i18n.js';

const root = document.getElementById('content');
const slug = new URLSearchParams(location.search).get('slug');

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

let currentApp = null;

async function load() {
  if (!slug) {
    root.innerHTML = `<div class="empty">${esc(t('catalog.not_set'))}</div>`;
    return;
  }
  try {
    const res = await fetch('data/apps.json', { cache: 'no-store' });
    const data = await res.json();
    currentApp = (data.apps || []).find(a => a.slug === slug);
    if (!currentApp) {
      root.innerHTML = `<div class="empty">${esc(t('catalog.not_found'))}</div>`;
      return;
    }
    document.title = `${loc(currentApp, 'title')} — Morozhka Apps`;
    render(currentApp);
  } catch (e) {
    root.innerHTML = `<div class="empty">${esc(t('catalog.error'))}: ${esc(e.message)}</div>`;
  }
}

function render(a) {
  const soon = a.status === 'soon' || !a.download_available || !a.download_url;
  const hasIcon = a.icon && (a.icon.startsWith('http') || a.icon.startsWith('/') || a.icon.startsWith('img/'));
  const iconHTML = hasIcon
    ? `<img class="app-icon" src="${esc(a.icon)}" alt=""
            referrerpolicy="no-referrer"
            onerror="this.outerHTML='<div class=\\'app-icon-fallback\\'>${fallbackLetter(loc(a,'title'))}</div>'">`
    : `<div class="app-icon-fallback">${fallbackLetter(loc(a,'title'))}</div>`;

  root.innerHTML = `
    <div class="app-detail">
      <div>
        <div class="app-top">
          ${iconHTML}
          <div>
            <h1>${esc(loc(a, 'title'))}</h1>
            <div class="author-line">${esc(a.author || '')}</div>
            <div class="pill-row">
              ${a.category ? `<span class="pill accent">${esc(genreLabel(a.category))}</span>` : ''}
              ${(a.tags || []).map(tg => `<span class="pill">${esc(t('tag.' + tg, tg))}</span>`).join('')}
            </div>
          </div>
        </div>

        ${a.description || loc(a,'description') ? `
        <div class="section">
          <div class="section-title">${esc(t('app.description'))}</div>
          <p>${esc(loc(a, 'description'))}</p>
        </div>` : ''}

        ${(a.screenshots && a.screenshots.length) ? `
        <div class="section">
          <div class="section-title">${esc(t('app.screenshots'))}</div>
          <div class="screenshots">
            ${a.screenshots.map(s => `
              <img src="${esc(s)}" alt="" loading="lazy" referrerpolicy="no-referrer"
                   onerror="this.style.display='none'">
            `).join('')}
          </div>
        </div>` : ''}

        <div class="section">
          <div class="section-title">${esc(t('app.info'))}</div>
          <div class="info-grid">
            ${a.version && a.version !== '—' ? `<div class="info-row"><span class="k">${esc(t('app.version'))}</span><span class="v">${esc(a.version)}</span></div>` : ''}
            ${a.size && a.size !== '—' ? `<div class="info-row"><span class="k">${esc(t('app.size'))}</span><span class="v">${esc(localizeSize(loc(a, 'size')))}</span></div>` : ''}
            ${a.updated_at ? `<div class="info-row"><span class="k">${esc(t('app.updated'))}</span><span class="v">${esc(a.updated_at)}</span></div>` : ''}
            ${a.age_rating ? `<div class="info-row"><span class="k">${esc(t('app.age'))}</span><span class="v">${esc(a.age_rating)}</span></div>` : ''}
            <div class="info-row"><span class="k">${esc(t('app.status'))}</span><span class="v">${soon ? esc(t('app.soon')) : esc(t('app.available'))}</span></div>
          </div>
        </div>

        <div class="section reviews-section" id="reviews-section" style="display:none">
          <div class="section-title" id="reviews-title" data-i18n="app.reviews">${esc(t('app.reviews'))}</div>
          <div class="giscus"></div>
        </div>
      </div>

      <aside class="download-box">
        ${soon
          ? `<button class="download-btn download-btn-soon" disabled>${esc(t('app.download_soon'))}</button>`
          : `<a class="download-btn" href="${esc(a.download_url)}" target="_blank" rel="noopener">${esc(t('app.download'))}</a>`}
        ${a.size && a.size !== '—' ? `<div class="size">${esc(localizeSize(loc(a, 'size')))}</div>` : ''}
      </aside>
    </div>
  `;

  // Показываем блок отзывов и инициализируем Giscus
  const reviewsSection = document.getElementById('reviews-section');
  if (reviewsSection) {
    reviewsSection.style.display = '';
    initGiscus(a.slug);
  }
}

function initGiscus(slug) {
  const container = document.querySelector('.giscus');
  if (!container) return;
  container.innerHTML = '';

  const t = document.documentElement.getAttribute('data-theme');
  let giscusTheme = 'light';
  if (t === 'dark') giscusTheme = 'dark';
  else if (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches) giscusTheme = 'dark';

  const script = document.createElement('script');
  script.src = 'https://giscus.app/client.js';
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.setAttribute('data-repo', 'morozhkatop-games/Morozhka-apps');
  script.setAttribute('data-repo-id', 'R_kgDOVVJNkA');
  script.setAttribute('data-category', 'General');
  script.setAttribute('data-category-id', 'DIC_kwDOVVJNkM4DN3eQ');
  script.setAttribute('data-mapping', 'specific');
  script.setAttribute('data-term', slug);
  script.setAttribute('data-strict', '0');
  script.setAttribute('data-reactions-enabled', '1');
  script.setAttribute('data-emit-metadata', '0');
  script.setAttribute('data-input-position', 'bottom');
  script.setAttribute('data-theme', giscusTheme);
  script.setAttribute('data-lang', document.documentElement.lang || 'ru');
  container.appendChild(script);
}

async function boot() {
  await applyI18n();
  await load();
  window.addEventListener('contentlangchange', () => { if (currentApp) render(currentApp); });
}
boot();
