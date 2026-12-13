const root = document.getElementById('content');
const slug = new URLSearchParams(location.search).get('slug');

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}

async function load() {
  if (!slug) { root.innerHTML = '<div class="empty">Приложение не указано</div>'; return; }
  try {
    const res = await fetch('data/apps.json', { cache: 'no-store' });
    const data = await res.json();
    const app = (data.apps || []).find(a => a.slug === slug);
    if (!app) { root.innerHTML = '<div class="empty">Приложение не найдено</div>'; return; }
    document.title = `${app.title} — Morozhka Apps`;
    render(app);
  } catch (e) {
    root.innerHTML = `<div class="empty">Ошибка: ${e.message}</div>`;
  }
}

function render(a) {
  const soon = a.status === 'soon' || !a.download_available || !a.download_url;
  root.innerHTML = `
    <div class="app-detail">
      <div>
        <div class="app-top">
          <img class="app-icon" src="${a.icon || ''}" alt="" onerror="this.style.visibility='hidden'">
          <div>
            <h1>${esc(a.title)}</h1>
            <div class="author-line">${esc(a.author || '')}</div>
            <div class="pill-row">
              ${a.category ? `<span class="pill accent">${esc(a.category)}</span>` : ''}
              ${(a.tags || []).map(t => `<span class="pill">${esc(t)}</span>`).join('')}
            </div>
          </div>
        </div>

        ${a.description ? `
        <div class="section">
          <div class="section-title">Описание</div>
          <p>${esc(a.description)}</p>
        </div>` : ''}

        ${(a.screenshots && a.screenshots.length) ? `
        <div class="section">
          <div class="section-title">Скриншоты</div>
          <div class="screenshots">
            ${a.screenshots.map(s => `<img src="${esc(s)}" alt="" loading="lazy">`).join('')}
          </div>
        </div>` : ''}

        <div class="section">
          <div class="section-title">Информация</div>
          <div class="info-grid">
            ${a.version ? `<div class="info-row"><span class="k">Версия</span><span class="v">${esc(a.version)}</span></div>` : ''}
            ${a.size ? `<div class="info-row"><span class="k">Размер</span><span class="v">${esc(a.size)}</span></div>` : ''}
            ${a.updated_at ? `<div class="info-row"><span class="k">Обновлено</span><span class="v">${esc(a.updated_at)}</span></div>` : ''}
            <div class="info-row"><span class="k">Статус</span><span class="v">${soon ? 'скоро' : 'доступно'}</span></div>
          </div>
        </div>
      </div>

      <aside class="download-box">
        ${soon
          ? `<button class="download-btn download-btn-soon" disabled>Скоро</button>`
          : `<a class="download-btn" href="${esc(a.download_url)}" target="_blank" rel="noopener">Скачать APK</a>`}
        ${a.size ? `<div class="size">${esc(a.size)}</div>` : ''}
      </aside>
    </div>
  `;
}

load();
