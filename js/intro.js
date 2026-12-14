/* MANAGEMENT. — CINEMATIC INTRO · THE HUMAN SYSTEM
   Пространство → люди → взаимодействие → система → сфера общества → титры.
   Добавление: «сфера общества» в финальной сцене; остальная сцена не изменена. */
import {
  $, $$, hasGsap, motionOK, lockScroll, unlockScroll,
  markSeen, fontsReady, scrollTopInstant
} from './lib.js';
import { stageHero } from './motion.js';
import { closeMenu } from './navigation.js';

const root = document.documentElement;
const el = $('#intro');
const stage = $('.ci__stage');
const shots = $$('.ci__shot');
const inners = $$('.ci__shot-inner');
const beam = $('.ci__beam');
const net = $('.ci__net');
const frame = $('.ci__frame');
const nodes = $$('.ci__node');
const links = $$('.ci__link');
const solids = $$('.ci__link:not(.ci__link--peer)');
const peers = $$('.ci__link--peer');
const marks = $('.ci__marks');
const labels = $('.ci__labels');
const barTop = $('.ci__bar--top');
const barBottom = $('.ci__bar--bottom');
const chapter = $('.ci__chapter');
const chapterText = $('.ci__chapter-text');
const skip = $('.ci__skip');
const center = $('.ci__center');
const word = $('.ci__wordmark');
const letters = $$('.ci__letter-in');
const rule = $('.ci__rule');
const slogan = $('.ci__slogan');
const caption = $('.ci__caption');
const bar = $('.ci__progress span');

/* Сфера общества */
const sphereWrap = $('.ci__sphere-wrap');
const sphereInner = $('.ci__sphere-inner');
const sphereOuter = $('.s-outer');
const sphereTicks = $('.s-tick');
const sphereMeridians = $$('.s-mer');
const sphereParallels = $$('.s-par');
const sphereOrbits = $$('.s-orbit');
const sphereNodes = $$('.s-node, .s-ring');
const orbitA = $('.s-orbit-a');
const orbitB = $('.s-orbit-b');
let idleTweens = [];

const FINAL = [[600,150],[330,330],[600,360],[870,330],[250,540],[520,560],[790,545]];
const SCATTER = [[250,190],[930,160],[190,470],[760,580],[1020,410],[430,610],[880,270]];
const CAMERA = [
  { from: { scale: 1.24, xPercent: -2.5, yPercent: 1.5 }, to: { scale: 1.08, xPercent: 2, yPercent: -1.5 }, dur: 5.2 },
  { from: { scale: 1.1, xPercent: 3, yPercent: -2 }, to: { scale: 1.22, xPercent: -2.5, yPercent: 1 }, dur: 4.6 },
  { from: { scale: 1.26, xPercent: 2, yPercent: 2 }, to: { scale: 1.1, xPercent: -2, yPercent: -1 }, dur: 4.4 }
];

let opts = {}, tl = null, state = 'idle', keyHandler = null, fb = null, loaded = false;

function loadShots() {
  if (loaded) return;
  loaded = true;
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  const w = Math.min(1920, Math.max(900, Math.round(window.innerWidth * dpr)));
  $$('.ci__img--photo').forEach(img => {
    const list = [img.dataset.src, img.dataset.alt].filter(Boolean);
    (function next(i) {
      if (i >= list.length) return;
      const url = list[i] + (list[i].includes('?') ? '&' : '?') + 'w=' + w;
      const probe = new Image();
      probe.decoding = 'async';
      try { probe.fetchPriority = i === 0 ? 'high' : 'low'; } catch (e) {}
      probe.onload = () => { img.src = url; img.classList.add('is-loaded'); };
      probe.onerror = () => next(i + 1);
      probe.src = url;
    })(0);
  });
}

export function initIntro(o = {}) {
  opts = o;
  loadShots();
  if (skip) skip.addEventListener('click', requestSkip);
  $$('[data-replay]').forEach(b => b.addEventListener('click', replay));
  if (root.classList.contains('intro-pending') && hasGsap() && motionOK()) play();
  else { root.classList.remove('intro-pending'); state = 'done'; }
}

function syncLinks() {
  const g = window.gsap; if (!g) return;
  links.forEach(l => {
    const a = nodes[+l.dataset.a], b = nodes[+l.dataset.b];
    if (!a || !b) return;
    l.setAttribute('x1', g.getProperty(a, 'x'));
    l.setAttribute('y1', g.getProperty(a, 'y'));
    l.setAttribute('x2', g.getProperty(b, 'x'));
    l.setAttribute('y2', g.getProperty(b, 'y'));
  });
}
function prepDraw(p) { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; }
function clearDash() { solids.forEach(l => { l.style.strokeDasharray = '2400'; l.style.strokeDashoffset = '0'; }); }
function setChapter(text) {
  const g = window.gsap;
  g.killTweensOf(chapterText);
  g.timeline()
    .to(chapterText, { autoAlpha: 0, y: 5, duration: .16, ease: 'power1.in' })
    .call(() => { chapterText.textContent = text; })
    .to(chapterText, { autoAlpha: 1, y: 0, duration: .26, ease: 'power2.out' });
}

/* ── Сфера: мягкое дыхание и медленные орбиты после сборки ── */
function killSphereIdle() {
  idleTweens.forEach(t => t.kill());
  idleTweens = [];
}
function startSphereIdle() {
  if (!hasGsap() || !motionOK()) return;
  killSphereIdle();
  const g = window.gsap;
  idleTweens.push(
    g.to(sphereInner, { y: -7, rotation: 1.2, svgOrigin: '300 300', duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
    g.to(orbitA, { rotation: '-=360', svgOrigin: '300 300', duration: 40, ease: 'none', repeat: -1 }),
    g.to(orbitB, { rotation: '+=360', svgOrigin: '300 300', duration: 52, ease: 'none', repeat: -1 })
  );
}

function reset() {
  const g = window.gsap;
  g.killTweensOf(chapterText);
  chapterText.textContent = '01 — Пространство';
  g.set(chapterText, { autoAlpha: 1, y: 0 });

  g.set(el, { yPercent: 0, autoAlpha: 1 });
  g.set(stage, { yPercent: 0 });
  g.set(shots, { autoAlpha: 0 });
  inners.forEach((inner, i) => g.set(inner, { ...CAMERA[i].from, transformOrigin: '50% 50%' }));
  g.set(beam, { xPercent: -14, yPercent: -6 });
  g.set(net, { autoAlpha: 1, scale: 1, yPercent: 0, transformOrigin: '50% 50%' });
  g.set(frame, { autoAlpha: 0 }); prepDraw(frame);
  g.set(nodes, { x: i => SCATTER[i][0], y: i => SCATTER[i][1], autoAlpha: 0, scale: .7, transformOrigin: '50% 50%' });
  g.set(links, { autoAlpha: 0 });
  solids.forEach(prepDraw);
  g.set([marks, labels], { autoAlpha: 0 });
  g.set(barTop, { yPercent: -100 });
  g.set(barBottom, { yPercent: 100 });
  g.set(chapter, { autoAlpha: 0 });
  g.set(skip, { autoAlpha: 0 });
  g.set(center, { y: 0, autoAlpha: 1 });
  g.set(word, { scale: 1.05, transformOrigin: '50% 50%' });
  g.set(letters, { yPercent: 120 });
  g.set(rule, { scaleX: 0, transformOrigin: '0 50%' });
  g.set([slogan, caption], { y: 16, autoAlpha: 0 });
  g.set(bar, { scaleX: 0, transformOrigin: '0 50%' });

  /* Сфера в исходном состоянии */
  killSphereIdle();
  if (sphereWrap) {
    g.set(sphereWrap, { autoAlpha: 0 });
    g.set(sphereInner, { y: 0, rotation: 0, svgOrigin: '300 300' });
    if (orbitA) g.set(orbitA, { rotation: -24, svgOrigin: '300 300' });
    if (orbitB) g.set(orbitB, { rotation: 36, svgOrigin: '300 300' });
    const orbitC = $('.s-orbit-c'); if (orbitC) g.set(orbitC, { rotation: 66, svgOrigin: '300 300' });
    prepDraw(sphereOuter);
    g.set(sphereTicks, { autoAlpha: 0 });
    sphereMeridians.forEach(prepDraw);
    sphereParallels.forEach(prepDraw);
    sphereOrbits.forEach(prepDraw);
    g.set(sphereNodes, { autoAlpha: 0, scale: .4, transformOrigin: '50% 50%' });
  }

  syncLinks();
}

function bindKeys() {
  keyHandler = e => {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); requestSkip(); }
    else if (e.key === 'Tab') { e.preventDefault(); skip.focus(); }
  };
  window.addEventListener('keydown', keyHandler);
}
function unbindKeys() { if (keyHandler) window.removeEventListener('keydown', keyHandler); keyHandler = null; }

async function play() {
  if (state === 'playing' || state === 'exiting') return;
  state = 'playing';
  lockScroll('intro');
  el.hidden = false;
  el.removeAttribute('aria-hidden');
  stageHero();
  reset();
  bindKeys();
  skip.focus({ preventScroll: true });
  await fontsReady();
  if (state !== 'playing') return;
  build();
  tl.play();
}

function build() {
  const g = window.gsap;
  tl = g.timeline({ paused: true, defaults: { ease: 'power3.out' }, onComplete: finish });

  /* 1 · Пространство раскрывается */
  tl.to(barTop, { yPercent: 0, duration: .9, ease: 'power4.out' }, 0)
    .to(barBottom, { yPercent: 0, duration: .9, ease: 'power4.out' }, 0)
    .to(shots[0], { autoAlpha: 1, duration: 1.3, ease: 'power2.inOut' }, .1)
    .to(inners[0], { ...CAMERA[0].to, duration: CAMERA[0].dur, ease: 'none' }, .1)
    .to(chapter, { autoAlpha: 1, duration: .6 }, .55)
    .to(skip, { autoAlpha: 1, duration: .5 }, .45)
    .to(beam, { xPercent: 16, yPercent: 6, duration: 8.4, ease: 'sine.inOut' }, 0)

  /* 2 · Люди в пространстве */
    .to(shots[1], { autoAlpha: 1, duration: 1.3, ease: 'power2.inOut' }, 1.9)
    .to(inners[1], { ...CAMERA[1].to, duration: CAMERA[1].dur, ease: 'none' }, 1.9)
    .call(setChapter, ['02 — Люди'], 2.0)

  /* 3 · Взаимодействие: узлы и связи */
    .to(nodes, { autoAlpha: 1, scale: 1, duration: .5, stagger: .06, ease: 'power3.out' }, 3.2)
    .to(solids, { strokeDashoffset: 0, autoAlpha: .8, duration: .75, stagger: .06, ease: 'power2.inOut' }, 3.5)
    .to(peers, { autoAlpha: .55, duration: .5, stagger: .08 }, 3.9)
    .call(setChapter, ['03 — Взаимодействие'], 3.6)
    .to(shots[2], { autoAlpha: 1, duration: 1.3, ease: 'power2.inOut' }, 3.9)
    .to(inners[2], { ...CAMERA[2].to, duration: CAMERA[2].dur, ease: 'none' }, 3.9)

  /* 4 · Сборка в систему */
    .call(clearDash, null, 4.6)
    .to(nodes, { x: i => FINAL[i][0], y: i => FINAL[i][1], duration: 1.05, stagger: .04, ease: 'power3.inOut', onUpdate: syncLinks }, 4.6)
    .call(setChapter, ['04 — Единая система'], 4.9)
    .to(frame, { strokeDashoffset: 0, autoAlpha: .5, duration: .9, ease: 'power2.inOut' }, 4.9)
    .to(marks, { autoAlpha: .7, duration: .6 }, 5.2)
    .to(labels, { autoAlpha: 1, duration: .6 }, 5.3)
    .to(shots, { autoAlpha: .3, duration: .8, ease: 'power2.inOut' }, 5.6)
    .to(net, { autoAlpha: .38, scale: .96, yPercent: -2, duration: .8, ease: 'power2.inOut' }, 5.7)

  /* 4b · Сфера общества: контур → каркас → орбиты → объём → дыхание */
    .to(sphereWrap, { autoAlpha: 1, duration: .8, ease: 'power2.out' }, 4.8)
    .to(sphereOuter, { strokeDashoffset: 0, duration: .9, ease: 'power2.inOut' }, 4.85)
    .to(sphereTicks, { autoAlpha: 1, duration: .5 }, 5.2)
    .to(sphereMeridians, { strokeDashoffset: 0, duration: .8, stagger: .12, ease: 'power2.inOut' }, 5.0)
    .to(sphereParallels, { strokeDashoffset: 0, duration: .7, stagger: .1, ease: 'power2.inOut' }, 5.3)
    .to(sphereOrbits, { strokeDashoffset: 0, duration: 1.0, stagger: .15, ease: 'power2.inOut' }, 5.5)
    .to(sphereNodes, { autoAlpha: 1, scale: 1, duration: .4, stagger: .04, ease: 'power3.out' }, 5.9)
    .call(startSphereIdle, null, 6.0)

  /* 5–7 · Титры */
    .add('word', 5.95)
    .to(letters, { yPercent: 0, duration: .95, ease: 'power4.out', stagger: .04 }, 'word')
    .to(word, { scale: 1, duration: 1.7, ease: 'power2.out' }, 'word')
    .to(rule, { scaleX: 1, duration: .8, ease: 'power3.inOut' }, 6.5)
    .to(slogan, { y: 0, autoAlpha: 1, duration: .7 }, 6.7)
    .to(caption, { y: 0, autoAlpha: 1, duration: .6 }, 6.95)

  /* 8 · Переход к главной */
    .add('exit', 7.7)
    .add(() => { state = 'exiting'; }, 'exit')
    .to(center, { y: -24, autoAlpha: 0, duration: .5, ease: 'power2.in' }, 'exit')
    .to([net, sphereWrap, chapter, skip], { autoAlpha: 0, duration: .4, ease: 'power2.in' }, 'exit')
    .to(barTop, { yPercent: -100, duration: .55, ease: 'power3.inOut' }, 'exit')
    .to(barBottom, { yPercent: 100, duration: .55, ease: 'power3.inOut' }, 'exit')
    .add(() => { if (opts.onReveal) opts.onReveal(); }, 'exit+=.28')
    .to(el, { yPercent: -100, duration: .95, ease: 'power4.inOut' }, 'exit+=.15')
    .to(stage, { yPercent: 18, duration: .95, ease: 'power4.inOut' }, 'exit+=.15');

  tl.to(bar, { scaleX: 1, duration: tl.duration(), ease: 'none' }, 0);
}

function requestSkip() {
  if (fb) { fb.skip(); return; }
  if (state !== 'playing') return;
  state = 'exiting';
  if (tl) tl.kill();
  killSphereIdle();
  window.gsap.killTweensOf(chapterText);
  if (opts.onReveal) opts.onReveal();
  const g = window.gsap;
  g.timeline({ onComplete: finish })
    .to([center, net, sphereWrap, chapter, skip], { autoAlpha: 0, duration: .28, ease: 'power2.in' }, 0)
    .to(bar, { scaleX: 1, duration: .4, ease: 'power2.out' }, 0)
    .to(barTop, { yPercent: -100, duration: .5, ease: 'power3.inOut' }, .04)
    .to(barBottom, { yPercent: 100, duration: .5, ease: 'power3.inOut' }, .04)
    .to(el, { yPercent: -100, duration: .75, ease: 'power4.inOut' }, .1)
    .to(stage, { yPercent: 16, duration: .75, ease: 'power4.inOut' }, .1);
}

function finish() {
  if (state === 'done') return;
  state = 'done';
  unbindKeys();
  if (tl) { tl.kill(); tl = null; }
  killSphereIdle();
  window.gsap.killTweensOf(chapterText);
  el.hidden = true;
  el.setAttribute('aria-hidden', 'true');
  root.classList.remove('intro-pending', 'intro-replay');
  unlockScroll('intro');
  markSeen();
  if (location.hash === '#intro') history.replaceState(null, '', location.pathname + location.search);
  const main = $('#main');
  if (main) main.focus({ preventScroll: true });
  if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  if (opts.onDone) opts.onDone();
}

function replay() {
  closeMenu();
  if (state === 'playing' || state === 'exiting' || state === 'preparing' || fb) return;
  loadShots();
  if (!hasGsap() || !motionOK()) { fallbackReplay(); return; }
  state = 'preparing';
  const activate = () => {
    lockScroll('intro');
    scrollTopInstant();
    root.classList.add('intro-replay');
    el.hidden = false;
    el.removeAttribute('aria-hidden');
  };
  if (document.startViewTransition) {
    try {
      const vt = document.startViewTransition(activate);
      vt.finished.catch(() => {});
      vt.ready.then(() => { state = 'idle'; play(); }).catch(() => { state = 'idle'; play(); });
    } catch (e) { activate(); state = 'idle'; play(); }
  } else { activate(); state = 'idle'; play(); }
}

function composeStatic() {
  chapterText.textContent = '04 — Единая система';
  if (!hasGsap()) return;
  const g = window.gsap;
  g.set(el, { yPercent: 0, autoAlpha: 1 });
  g.set(stage, { yPercent: 0 });
  g.set(shots, { autoAlpha: 0 });
  g.set(shots[0], { autoAlpha: 1 });
  g.set(inners, { scale: 1.06, xPercent: 0, yPercent: 0 });
  g.set(nodes, { x: i => FINAL[i][0], y: i => FINAL[i][1], autoAlpha: 1, scale: 1 });
  syncLinks();
  [...solids, frame].forEach(p => { p.style.strokeDasharray = 'none'; p.style.strokeDashoffset = '0'; });
  g.set(links, { autoAlpha: .8 });
  g.set([frame, marks], { autoAlpha: .6 });
  g.set(labels, { autoAlpha: 1 });
  g.set(net, { autoAlpha: .5, scale: 1, yPercent: 0 });
  g.set([barTop, barBottom], { yPercent: 0 });
  g.set([chapter, skip], { autoAlpha: 1 });
  g.set(center, { y: 0, autoAlpha: 1 });
  g.set(word, { scale: 1 });
  g.set(letters, { yPercent: 0 });
  g.set(rule, { scaleX: 1 });
  g.set([slogan, caption], { y: 0, autoAlpha: 1 });
  g.set(bar, { scaleX: 1 });
  g.set(chapterText, { autoAlpha: 1, y: 0 });

  /* Сфера в собранном статичном виде */
  killSphereIdle();
  if (sphereWrap) {
    g.set(sphereWrap, { autoAlpha: .5 });
    [sphereOuter, sphereTicks, ...sphereMeridians, ...sphereParallels, ...sphereOrbits].forEach(p => {
      p.style.strokeDasharray = 'none'; p.style.strokeDashoffset = '0';
    });
    g.set(sphereTicks, { autoAlpha: 1 });
    g.set(sphereNodes, { autoAlpha: 1, scale: 1 });
    g.set(sphereInner, { y: 0, rotation: 0 });
  }
}

function fallbackReplay() {
  lockScroll('intro');
  scrollTopInstant();
  composeStatic();
  root.classList.add('intro-replay', 'intro-static');
  el.hidden = false;
  el.removeAttribute('aria-hidden');
  el.classList.remove('intro-out');
  skip.focus({ preventScroll: true });
  bindKeys();
  let t2 = null;
  const out = () => {
    if (!fb) return;
    clearTimeout(t1);
    el.classList.add('intro-out');
    t2 = setTimeout(done, 840);
  };
  const done = () => {
    if (!fb) return;
    clearTimeout(t2);
    fb = null;
    unbindKeys();
    killSphereIdle();
    el.classList.remove('intro-out');
    el.hidden = true;
    el.setAttribute('aria-hidden', 'true');
    root.classList.remove('intro-replay', 'intro-static');
    unlockScroll('intro');
    markSeen();
    const main = $('#main');
    if (main) main.focus({ preventScroll: true });
  };
  const t1 = setTimeout(out, 1800);
  fb = { skip: out };
}