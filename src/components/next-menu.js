import markup from './partials/next-menu.html?raw';
import { menuKeys } from './menu-keys.js';

const EDGE = 20, GAP = 16;

/** The "Next" dropdown. The panel is added to #overlay, centred under the link and kept on screen. */
export function mount(link) {
  let panel;
  link.tabIndex = 0;
  link.setAttribute('role', 'button');
  link.setAttribute('aria-haspopup', 'true');
  link.setAttribute('aria-expanded', 'false');

  const close = () => {
    if (!panel) return;
    const gone = panel;
    panel = null;
    link.setAttribute('aria-expanded', 'false');
    removeEventListener('pointerdown', outside, true);
    removeEventListener('keydown', escape);
    gone.animate({ opacity: [1, 0] }, { duration: 200, fill: 'forwards' }).onfinish = () => gone.remove();
  };
  const outside = (e) => { if (!panel.contains(e.target) && !link.contains(e.target)) close(); };
  const escape = (e) => { if (e.key === 'Escape') { close(); link.focus(); } };

  const open = () => {
    panel = document.createElement('div');
    panel.className = 'next-menu';
    panel.innerHTML = markup;
    document.getElementById('overlay').append(panel);
    const at = link.getBoundingClientRect(), page = document.documentElement.clientWidth;
    const left = Math.max(EDGE, Math.min(at.x + at.width / 2 - panel.offsetWidth / 2, page - EDGE - panel.offsetWidth));
    panel.style.left = `${left}px`;
    panel.style.top = `${at.bottom + scrollY + GAP}px`;
    panel.animate({ opacity: [0, 1] }, { duration: 300, easing: 'ease-out' });
    link.setAttribute('aria-expanded', 'true');
    addEventListener('pointerdown', outside, true);
    addEventListener('keydown', escape);
  };

  const toggle = (e) => { e.preventDefault(); if (panel) close(); else open(); };
  link.addEventListener('click', toggle);
  link.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; toggle(e); if (panel) menuKeys(panel, link, close); });
}
