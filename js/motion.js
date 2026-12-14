/* MANAGEMENT. — motion главной: вход первого экрана, scroll-reveals, parallax. */
import { $, $$ } from './lib.js';

let initialized = false;
let entranceTl = null;

const flat = (...items) => items.flat().filter(Boolean);
const els = () => ({
  header: $('#site-header'),
  over: $('.hm-hero__over'),
  title: $('[data-hero-title]'),
  rule: $('.hm-hero__rule'),
  line: $('.hm-hero__rule-line'),
  head: $('[data-hero-head]'),
  lead: $('.hm-hero__lead'),
  act: $('.hm-hero__act'),
  meta: $('.hm-hero__meta'),
  frames: $$('.hm-hero .hm-frame'),
  imgs: $$('.hm-hero .hm-photo__img'),
  extras: flat($$('.hm-hero .hm-cap'), $$('.hm-hero .hm-chip'), $$('.hm-hero .corner')),
  cue: $('.scroll-cue')
});

export function stageHero() {
  const g = window.gsap; if (!g) return;
  const e = els();
  g.set(flat(e.header), { autoAlpha: 0, y: -16 });
  g.set(flat(e.over, e.rule, e.lead, e.act, e.meta, e.cue), { autoAlpha: 0, y: 26 });
  g.set(flat(e.title), { yPercent: 115 });
  g.set(flat(e.head), { yPercent: 112 });
  g.set(flat(e.line), { scaleX: 0, transformOrigin: '0 50%' });
  g.set(e.frames, { clipPath: 'inset(0% 0% 100% 0%)' });
  g.set(e.imgs, { scale: 1.16, transformOrigin: '50% 50%' });
  g.set(e.extras, { autoAlpha: 0 });
}

export function heroEntrance(mode = 'full') {
  const g = window.gsap; if (!g) return null;
  const e = els();
  if (entranceTl) entranceTl.kill();
  const t = g.timeline({
    defaults: { ease: 'power3.out' },
    onComplete() {
      if (e.cue) e.cue.classList.add('is-live');
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    }
  });
  t.fromTo(flat(e.header), { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, duration: .8 }, 0)
   .fromTo(flat(e.over), { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: .7 }, .08)
   .fromTo(flat(e.title), { yPercent: 115 }, { yPercent: 0, duration: 1.05, ease: 'power4.out' }, .14)
   .fromTo(flat(e.rule), { autoAlpha: 0 }, { autoAlpha: 1, duration: .6 }, .38)
   .fromTo(flat(e.line), { scaleX: 0 }, { scaleX: 1, duration: .9, ease: 'power3.inOut' }, .42)
   .fromTo(flat(e.head), { yPercent: 112 }, { yPercent: 0, duration: 1, ease: 'power4.out' }, .46)
   .fromTo(flat(e.lead), { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .8 }, .62)
   .fromTo(flat(e.act), { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: .7 }, .74)
   .fromTo(flat(e.meta), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: .7 }, .86)
   .fromTo(e.frames, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.15, ease: 'power4.inOut', stagger: .12 }, .25)
   .fromTo(e.imgs, { scale: 1.16 }, { scale: 1.04, duration: 1.6, ease: 'power3.out' }, .25)
   .fromTo(e.extras, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .6, stagger: .06 }, .95)
   .fromTo(flat(e.cue), { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .7 }, 1.15);
  if (mode === 'soft') t.timeScale(1.55);
  entranceTl = t;
  return t;
}

export function revealAllInstant() {
  const g = window.gsap; if (!g) return;
  const e = els();
  g.set(flat('[data-reveal]', '[data-hero]', e.header, e.extras), { autoAlpha: 1, y: 0 });
  g.set(flat(e.title, e.head), { yPercent: 0 });
  g.set(flat(e.line), { scaleX: 1 });
  g.set(e.frames, { clipPath: 'inset(0% 0% 0% 0%)' });
  g.set($$('.hm-photo__img'), { scale: 1 });
  if (e.cue) e.cue.classList.add('is-live');
}

export function initMotion() {
  if (initialized) { if (window.ScrollTrigger) window.ScrollTrigger.refresh(); return; }
  initialized = true;
  if (!window.ScrollTrigger) { revealAllInstant(); return; }
  const g = window.gsap;

  $$('[data-reveal]').forEach((el, i) => {
    g.fromTo(el, { autoAlpha: 0, y: 28 }, {
      autoAlpha: 1, y: 0, duration: .85, ease: 'power3.out', delay: (i % 3) * .05,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });

  $$('[data-parallax]').forEach(wrap => {
    const amount = Number(wrap.dataset.parallax) || 6;
    const host = wrap.closest('figure') || wrap.parentElement;
    g.fromTo(wrap, { yPercent: -amount }, {
      yPercent: amount, ease: 'none',
      scrollTrigger: { trigger: host, start: 'top bottom', end: 'bottom top', scrub: .6 }
    });
  });

  const ghost = $('.hm-about__ghost');
  if (ghost) g.to(ghost, { yPercent: 22, ease: 'none', scrollTrigger: { trigger: '.hm-about', start: 'top bottom', end: 'bottom top', scrub: .6 } });

  const draws = $$('.kn-draw');
  if (draws.length) {
    draws.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
    g.to(draws, { strokeDashoffset: 0, duration: 1.1, stagger: .07, ease: 'power2.inOut', scrollTrigger: { trigger: '#know-svg', start: 'top 82%', once: true } });
    g.fromTo('.kn-node', { autoAlpha: 0, scale: .86, transformOrigin: '50% 50%' }, {
      autoAlpha: 1, scale: 1, duration: .6, stagger: .08, ease: 'power3.out', clearProps: 'transform',
      scrollTrigger: { trigger: '#know-svg', start: 'top 82%', once: true }
    });
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => window.ScrollTrigger.refresh());
  window.addEventListener('load', () => window.ScrollTrigger.refresh());

  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const onChange = e => {
    if (!e.matches) return;
    window.ScrollTrigger.getAll().forEach(st => st.kill());
    revealAllInstant();
    document.documentElement.classList.add('motion-off');
  };
  if (mq.addEventListener) mq.addEventListener('change', onChange);
}