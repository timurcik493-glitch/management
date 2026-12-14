/* MANAGEMENT. — навигация главной: фикс-хедер, прогресс, активные секции, меню. */
import { $, $$, lockScroll, unlockScroll, trapTab } from './lib.js';

const root = document.documentElement;
const header = $('#site-header');
const bar = $('#nav-progress');
const burger = $('.burger');
const menu = $('#menu');
const closeBtn = $('.menu__close');
const links = $$('.site-nav__link');
const cue = $('.scroll-cue');
const ORDER = ['about', 'map', 'system', 'start'];

let open = false, lastFocus = null, menuKey = null, ticking = false;

function update() {
  ticking = false;
  const y = window.scrollY || 0;
  if (header) header.classList.toggle('is-scrolled', y > 10);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
  if (cue) cue.classList.toggle('is-hidden', y > 80);

  const line = window.innerHeight * .42;
  let current = '';
  ORDER.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top <= line && r.bottom > line) current = id;
  });
  links.forEach(a => {
    const on = a.dataset.navlink === current;
    a.classList.toggle('is-active', on);
    if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
}
function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

function openMenu() {
  if (open || !menu) return;
  open = true;
  lastFocus = document.activeElement;
  lockScroll('menu');
  root.classList.add('menu-open');
  menu.setAttribute('aria-hidden', 'false');
  if (burger) { burger.setAttribute('aria-expanded', 'true'); burger.setAttribute('aria-label', 'Закрыть меню'); burger.classList.add('is-x'); }
  if (closeBtn) closeBtn.focus();
  menuKey = e => { if (e.key === 'Escape') { e.preventDefault(); closeMenu(); } else trapTab(e, menu); };
  window.addEventListener('keydown', menuKey);
}

export function closeMenu() {
  if (!open) return;
  open = false;
  unlockScroll('menu');
  root.classList.remove('menu-open');
  if (menu) menu.setAttribute('aria-hidden', 'true');
  if (burger) { burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Открыть меню'); burger.classList.remove('is-x'); }
  if (menuKey) window.removeEventListener('keydown', menuKey);
  menuKey = null;
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}

export function initNavigation() {
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
  if (burger) burger.addEventListener('click', () => (open ? closeMenu() : openMenu()));
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);
  const nav = $('.menu__nav');
  if (nav) $$('a, button', nav).forEach(el => el.addEventListener('click', () => closeMenu()));
  const mq = window.matchMedia('(min-width: 1401px)');
  const onChange = e => { if (e.matches) closeMenu(); };
  if (mq.addEventListener) mq.addEventListener('change', onChange);
}