import { getTheme } from './theme.js';

const IMG = 'snowicon.png';
const COUNT_DESKTOP = 26;
const COUNT_MOBILE = 12;

let layer = null;
let running = false;

function isWinter() {
  return getTheme() === 'winter';
}

function rnd(min, max) { return Math.random() * (max - min) + min; }

function create() {
  if (layer) return;
  layer = document.createElement('div');
  layer.id = 'snow-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);

  const isMobile = window.matchMedia('(max-width: 720px)').matches;
  const count = isMobile ? COUNT_MOBILE : COUNT_DESKTOP;

  for (let i = 0; i < count; i++) {
    const s = document.createElement('img');
    s.src = IMG;
    s.alt = '';
    s.className = 'snowflake';
    s.decoding = 'async';

    const size = rnd(10, 22);
    s.style.width = size + 'px';
    s.style.height = size + 'px';
    s.style.left = rnd(0, 100) + 'vw';

    const dur = rnd(12, 28);
    s.style.animationDuration = dur + 's';
    s.style.animationDelay = (-Math.random() * dur) + 's';
    s.style.setProperty('--drift', rnd(-40, 40) + 'px');
    s.style.setProperty('--rot', rnd(-180, 180) + 'deg');
    s.style.opacity = rnd(0.55, 0.9).toFixed(2);

    layer.appendChild(s);
  }
  running = true;
}

function destroy() {
  if (!layer) return;
  layer.remove();
  layer = null;
  running = false;
}

function sync() {
  if (isWinter()) {
    if (!running) create();
  } else {
    if (running) destroy();
  }
}

// Стартуем после того как тема установлена
document.addEventListener('DOMContentLoaded', sync);

// Реакция на смену темы
window.addEventListener('themechange', sync);

// Если тема «system» и ОС — тёмная, снежинки не нужны; только при явной winter
sync();
