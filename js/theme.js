export function getTheme() {
  return localStorage.getItem('theme') || 'system';
}
export function setTheme(theme) {
  localStorage.setItem('theme', theme);
  document.documentElement.setAttribute('data-theme', theme);
  window.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
}
export function getLang() {
  return localStorage.getItem('lang') || 'ru';
}
export function setLang(lang) {
  localStorage.setItem('lang', lang);
  document.documentElement.setAttribute('lang', lang);
  window.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
}
