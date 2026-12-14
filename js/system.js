/* MANAGEMENT. — интерактив дизайн-системы: копирование HEX + тосты */
import { $$, toast } from './lib.js';

function legacyCopy(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch (e) { return false; }
}

export function initSystem() {
  $$('.swatch').forEach(btn => {
    btn.addEventListener('click', async () => {
      const hex = btn.dataset.hex;
      let ok = false;
      try { await navigator.clipboard.writeText(hex); ok = true; }
      catch (e) { ok = legacyCopy(hex); }
      toast(ok ? `${hex} — скопировано` : `HEX: ${hex}`);

      const label = btn.querySelector('.swatch__copy');
      btn.classList.add('is-copied');
      if (label) label.textContent = 'Copied ✓';
      clearTimeout(btn._t);
      btn._t = setTimeout(() => {
        btn.classList.remove('is-copied');
        if (label) label.textContent = 'Copy';
      }, 1100);
    });
  });
}