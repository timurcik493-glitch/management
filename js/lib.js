/* MANAGEMENT. — общие утилиты */
export const $  = (s, c = document) => c.querySelector(s);
export const $$ = (s, c = document) => [...c.querySelectorAll(s)];

export const hasGsap  = () => typeof window.gsap !== 'undefined';
export const motionOK = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Блокировка скролла со счётчиком владельцев (intro + menu не конфликтуют) */
const locks = new Set();
export function lockScroll(key) {
  locks.add(key);
  document.documentElement.classList.add('is-locked');
}
export function unlockScroll(key) {
  locks.delete(key);
  if (!locks.size) document.documentElement.classList.remove('is-locked');
}

export function scrollTopInstant() {
  const h = document.documentElement;
  const prev = h.style.scrollBehavior;
  h.style.scrollBehavior = 'auto';
  window.scrollTo(0, 0);
  h.style.scrollBehavior = prev;
}

export function markSeen() {
  try { sessionStorage.setItem('mgmt:intro:v1', '1'); } catch (e) { /* приватный режим — ок */ }
}

/* Ждём шрифты перед анимацией логотипа, но не дольше 900 мс */
export function fontsReady() {
  if (fontsReady.p) return fontsReady.p;
  const loads = [
    '400 1em "Instrument Serif"',
    '600 1em "Manrope"',
    '400 1em "IBM Plex Mono"'
  ].map(f => document.fonts.load(f));
  fontsReady.p = Promise.race([
    Promise.all(loads).catch(() => {}),
    new Promise(r => setTimeout(r, 900))
  ]);
  return fontsReady.p;
}

let toastTimer = null;
export function toast(msg) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('is-show'), 2000);
}

export function trapTab(e, container) {
  if (e.key !== 'Tab') return;
  const f = $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', container)
    .filter(el => el.getClientRects().length > 0);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}