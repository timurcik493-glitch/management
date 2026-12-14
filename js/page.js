/* MANAGEMENT. — общая логика образовательных страниц:
   прогресс чтения, оглавление, аккордеоны, появление блоков, фотографии. */
import { $, $$, hasGsap, motionOK, lockScroll, unlockScroll, trapTab } from './lib.js';
import './photos.js';

const root = document.documentElement;
const header = $('#p-header');
const bar = $('#read-progress');
const pct = $('#read-pct');
const currentLabel = $('#current-label');
const article = $('#article');
const toc = $('#toc');
const tocOpen = $('#toc-open');
const tocClose = $('#toc-close');
const tocScrim = $('#toc-scrim');
const tocLeft = $('#toc-left');
const sections = $$('section[data-min]');
const tocItems = $$('.toc__item');
const totalMin = sections.reduce((s, el) => s + (+el.dataset.min || 0), 0);

let tocIsOpen = false, lastFocus = null, tocKey = null, ticking = false;
const readSet = new Set();

export function initAccordions() {
  $$('[data-acc]').forEach(acc => {
    const btn = $('.acc__btn', acc);
    if (!btn) return;
    btn.addEventListener('click', () => {
      const open = acc.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });
}

function openToc() {
  if (tocIsOpen) return;
  tocIsOpen = true; lastFocus = document.activeElement;
  lockScroll('toc');
  root.classList.add('toc-open');
  toc.setAttribute('aria-hidden', 'false');
  tocOpen.setAttribute('aria-expanded', 'true');
  tocClose.focus();
  tocKey = e => { if (e.key === 'Escape') { e.preventDefault(); closeToc(); } else trapTab(e, $('.toc__panel')); };
  window.addEventListener('keydown', tocKey);
}
function closeToc() {
  if (!tocIsOpen) return;
  tocIsOpen = false;
  unlockScroll('toc');
  root.classList.remove('toc-open');
  toc.setAttribute('aria-hidden', 'true');
  tocOpen.setAttribute('aria-expanded', 'false');
  if (tocKey) window.removeEventListener('keydown', tocKey);
  tocKey = null;
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}

function update() {
  ticking = false;
  const y = window.scrollY || 0;
  header.classList.toggle('is-scrolled', y > 10);
  const start = article.offsetTop - window.innerHeight * .25;
  const end = article.offsetTop + article.offsetHeight - window.innerHeight * .75;
  const p = Math.min(1, Math.max(0, (y - start) / Math.max(1, end - start)));
  if (bar) bar.style.transform = `scaleX(${p})`;
  if (pct) pct.textContent = `${Math.round(p * 100)}%`;
  if (tocLeft) tocLeft.textContent = `осталось ≈ ${Math.max(0, Math.ceil(totalMin * (1 - p)))} мин`;
  const line = window.innerHeight * .38;
  let current = sections[0];
  for (const s of sections) {
    const r = s.getBoundingClientRect();
    if (r.top <= line) current = s;
    if (r.bottom < line) readSet.add(s.id);
  }
  const idx = sections.indexOf(current);
  if (currentLabel) currentLabel.textContent = `${String(idx + 1).padStart(2, '0')} · ${current.dataset.title}`;
  tocItems.forEach(a => {
    const id = a.dataset.toc;
    a.classList.toggle('is-current', id === current.id);
    a.classList.toggle('is-read', readSet.has(id) && id !== current.id);
    if (id === current.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
}
function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

export function initReveals() {
  if (!hasGsap() || !motionOK() || !window.ScrollTrigger) {
    root.classList.add('motion-off');
    if (hasGsap()) window.gsap.set('[data-reveal]', { autoAlpha: 1, y: 0 });
    return;
  }
  window.gsap.registerPlugin(window.ScrollTrigger);
  $$('[data-reveal]').forEach((el, i) => {
    window.gsap.fromTo(el, { autoAlpha: 0, y: 26 }, {
      autoAlpha: 1, y: 0, duration: .85, ease: 'power3.out', delay: (i % 3) * .05,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => window.ScrollTrigger.refresh());
  window.addEventListener('load', () => window.ScrollTrigger.refresh());
}

export function initPage() {
  initAccordions();
  initReveals();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
  tocOpen.addEventListener('click', openToc);
  tocClose.addEventListener('click', closeToc);
  tocScrim.addEventListener('click', closeToc);
  tocItems.forEach(a => a.addEventListener('click', () => closeToc()));
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (mq.addEventListener) mq.addEventListener('change', e => {
    if (e.matches && window.ScrollTrigger) {
      window.ScrollTrigger.getAll().forEach(st => st.kill());
      root.classList.add('motion-off');
      if (hasGsap()) window.gsap.set('[data-reveal]', { autoAlpha: 1, y: 0 });
    }
  });
}