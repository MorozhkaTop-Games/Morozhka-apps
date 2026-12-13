import { mountControls } from './ui.js';
import { applyI18n } from './i18n.js';

const path = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('nav a').forEach(a => {
  const href = a.getAttribute('href');
  if (href === path) a.classList.add('active');
  else a.classList.remove('active');
});

mountControls();
applyI18n();
