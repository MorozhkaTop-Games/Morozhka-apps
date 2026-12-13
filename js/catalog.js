const state = { apps: [], category: 'all' };
const grid = document.getElementById('apps');
const filters = document.getElementById('filters');

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}

// Заглушка: первая буква названия
function fallbackLetter(title) {
  return esc((title || '?').trim().charAt(0).toUpperCase());
}

async function load() {
  try {
    const res = await fetch('data/apps.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('JSON не найден');
    const data = await res.json();
    state.apps = (data.apps || []).filter(a => a.status !== 'hidden');
    renderFilters();
    render();
  } catch (e) {
    grid.innerHTML = `<div class="empty">Не удалось загрузить каталог: ${esc(e.message)}</div>`;
  }
}

function renderFilters() {
  const cats = ['all', ...new Set(state.apps.map(a => a.category).filter(Boolean))];
  filters.innerHTML = '';
  cats.forEach(cat => {
    const b = document.createElement('button');
    b.className = 'filter-btn' + (state.category === cat ? ' active' : '');
    b.textContent = cat === 'all' ? 'Все' : cat;
    b.onclick = () => { state.category = cat; renderFilters(); render(); };
    filters.appendChild(b);
  });
}

function render() {
  const list = state.category === 'all'
    ? state.apps
    : state.apps.filter(a => a.category === state.category);

  if (!list.length) {
    grid.innerHTML = '<div class="empty">Пока пусто</div>';
    return;
  }

  grid.innerHTML = list.map(a => {
    const soon = a.status === 'soon' || !a.download_available || !a.download_url;
    const hasIcon = a.icon && /^https?:\/\//i.test(a.icon) || (a.icon && !a.icon.startsWith('data:'));
    const iconHTML = hasIcon
      ? `<img class="icon" src="${esc(a.icon)}" alt="" loading="lazy"
              referrerpolicy="no-referrer"
              onerror="this.outerHTML='<div class=\\'icon-fallback\\'>${fallbackLetter(a.title)}</div>'">`
      : `<div class="icon-fallback">${fallbackLetter(a.title)}</div>`;

    return `
      <a class="app-card" href="app.html?slug=${encodeURIComponent(a.slug)}">
        ${iconHTML}
        <div class="body">
          <h3>${esc(a.title)}</h3>
          <div class="author">${esc(a.author || '')}</div>
          <div class="short">${esc(a.short || '')}</div>
          <div class="meta">
            ${a.version ? `<span>v${esc(a.version)}</span>` : ''}
            ${a.size ? `<span>${esc(a.size)}</span>` : ''}
            ${soon ? '<span class="soon">скоро</span>' : ''}
          </div>
        </div>
      </a>
    `;
  }).join('');
}

load();
