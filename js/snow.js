// Падающие снежинки. Подключается как модуль, сам себя запускает.
(function () {
  const IMG = 'snowicon.png';
  const COUNT_DESKTOP = 28;
  const COUNT_MOBILE = 12;
  const isMobile = window.matchMedia('(max-width: 720px)').matches;
  const count = isMobile ? COUNT_MOBILE : COUNT_DESKTOP;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  // Контейнер поверх всего, но не мешает кликам
  const layer = document.createElement('div');
  layer.id = 'snow-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);

  function rnd(min, max) { return Math.random() * (max - min) + min; }

  for (let i = 0; i < count; i++) {
    const s = document.createElement('img');
    s.src = IMG;
    s.alt = '';
    s.className = 'snowflake';
    s.decoding = 'async';
    s.loading = 'eager';

    // Размер 10–22 px
    const size = rnd(10, 22);
    s.width = size;
    s.height = size;
    s.style.width = size + 'px';
    s.style.height = size + 'px';

    // Позиция по X — по всему экрану
    s.style.left = rnd(0, 100) + 'vw';

    // Длительность падения 12–28 сек
    const dur = rnd(12, 28);
    s.style.animationDuration = dur + 's';
    // Задержка, чтобы снежинки не шли стеной
    s.style.animationDelay = (-Math.random() * dur) + 's';

    // Небольшая горизонтальная качка и поворот
    s.style.setProperty('--drift', rnd(-40, 40) + 'px');
    s.style.setProperty('--rot', rnd(-180, 180) + 'deg');
    s.style.opacity = rnd(0.5, 0.9).toFixed(2);

    layer.appendChild(s);
  }
})();
