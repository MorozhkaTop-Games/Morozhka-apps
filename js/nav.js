import { mountControls } from './ui.js';
import { applyI18n } from './i18n.js';
import './snow.js';

const path = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('nav a').forEach(a => {
  if (a.getAttribute('href') === path) a.classList.add('active');
  else a.classList.remove('active');
});

// Сначала контролы (синхронно), потом переводы страницы (асинхронно)
mountControls();
applyI18n();
