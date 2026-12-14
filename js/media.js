/* MANAGEMENT. — архитектурное фото: брендовый SVG виден сразу,
   фотография мягко проявляется поверх; при сбое сети — второй источник, затем SVG. */
import { $ } from './lib.js';

export function initMedia() {
  const img = $('#hero-photo');
  if (!img) return;
  const sources = [img.dataset.photo, img.dataset.photoAlt].filter(Boolean);

  (function next(i) {
    if (i >= sources.length) return;      /* остаётся брендовый SVG-фолбэк */
    const probe = new Image();
    try { probe.fetchPriority = 'high'; } catch (e) {}
    probe.decoding = 'async';
    probe.onload = () => {
      img.src = sources[i];               /* уже в кэше — мгновенная замена */
      img.classList.add('is-loaded');
    };
    probe.onerror = () => next(i + 1);
    probe.src = sources[i];
  })(0);
}