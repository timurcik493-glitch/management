/* MANAGEMENT. — точка входа главной страницы. */
import { hasGsap, motionOK, markSeen } from './lib.js';
import { initNavigation } from './navigation.js';
import { initMedia } from './media.js';
import { initHome } from './home.js';
import { initIntro } from './intro.js';
import { heroEntrance, initMotion } from './motion.js';
import './photos.js';

window.__mgmtBooted = true;
if (window.__mgmtBoot) clearTimeout(window.__mgmtBoot);

const root = document.documentElement;

initNavigation();
initMedia();
initHome();

if (!hasGsap() || !motionOK()) {
  root.classList.add('motion-off');
  root.classList.remove('intro-pending');
  markSeen();
  initIntro({});
} else {
  if (window.ScrollTrigger) window.gsap.registerPlugin(window.ScrollTrigger);
  const pending = root.classList.contains('intro-pending');
  initIntro({
    onReveal: () => heroEntrance('full'),
    onDone: () => initMotion()
  });
  if (!pending) {
    heroEntrance('soft');
    initMotion();
  }
}

window.addEventListener('load', () => {
  if (window.ScrollTrigger) window.ScrollTrigger.refresh();
});