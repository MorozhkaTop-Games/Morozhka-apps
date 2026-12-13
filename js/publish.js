import { applyI18n, t } from './i18n.js';
import { getLang } from './theme.js';

const box = document.getElementById('rules');

const FALLBACK_TEXT = `Правила не удалось загрузить.

Проверьте:
1. Файл data/rules/ru.txt существует.
2. Сайт открыт через http-сервер (не file://).
3. В консоли нет ошибок fetch.

Если открываете локально — запустите:
python -m http.server 8000
и откройте http://localhost:8000.`;

async function loadRules() {
  const lang = getLang();
  const tried = [];

  for (const l of [lang, 'ru']) {
    tried.push(l);
    try {
      const res = await fetch(`data/rules/${l}.txt`, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const text = await res.text();
      if (!text.trim()) throw new Error('empty file');
      box.innerHTML = renderRules(text);
      return;
    } catch (e) {
      console.warn(`[rules] ${l}.txt: ${e.message}`);
    }
  }

  box.innerHTML = `<pre class="rules-error">${escapeHtml(FALLBACK_TEXT)}</pre>`;
  console.error('[rules] tried:', tried);
}

function renderRules(text) {
  const lines = text.split('\n');
  let html = '';
  let inList = false;

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      if (inList) { html += '</ul>'; inList = false; }
      continue;
    }
    const isHeading = /^\d+(\.\d+)?\.\s+[A-ZА-ЯЁ]/.test(line) && !line.endsWith('.') && line.length < 120;
    if (isHeading) {
      if (inList) { html += '</ul>'; inList = false; }
      html += `<h3>${escapeHtml(line)}</h3>`;
      continue;
    }
    if (/^\d+\.\d+\./.test(line) || /^[-•]/.test(line)) {
      if (!inList) { html += '<ul>'; inList = true; }
      html += `<li>${escapeHtml(line.replace(/^[-•]\s*/, ''))}</li>`;
      continue;
    }
    if (inList) { html += '</ul>'; inList = false; }
    html += `<p>${escapeHtml(line)}</p>`;
  }
  if (inList) html += '</ul>';
  return html || '<p class="rules-error">Файл правил пуст.</p>';
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

async function boot() {
  await applyI18n();
  await loadRules();
  window.addEventListener('contentlangchange', loadRules);
}
boot();
