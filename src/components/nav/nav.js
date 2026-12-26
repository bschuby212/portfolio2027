/* Glass nav: slot-machine link labels, the copy-email button and the music pill. Markup: partials/nav.html */
import { mountPlayer } from './player.js';

const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz';
const el = (cls, text = '') => Object.assign(document.createElement('span'), { className: cls, textContent: text });

export function mount(root) {
  root.querySelectorAll('.pn-link').forEach((link) => {
    const text = link.textContent.trim();
    const slot = el('pn-slot');
    slot.setAttribute('aria-hidden', 'true');
    [...text].forEach((ch, i) => {
      const show = ch === ' ' ? '\u00A0' : ch;
      const box = el('pn-slot-char'), reel = el('pn-slot-reel');
      box.style.setProperty('--i', i);
      const spin = ch === ' ' ? [show, show] : [GLYPHS[(i * 7 + ch.charCodeAt(0)) % GLYPHS.length], GLYPHS[(i * 13 + 11) % GLYPHS.length]];
      [show, ...spin, show].forEach((g) => reel.append(el('pn-slot-glyph', g)));
      box.append(el('pn-slot-width', show), reel);
      slot.append(box);
    });
    link.replaceChildren(el('pn-sr', text), slot);
  });

  const mail = root.querySelector('[data-nav-email]');
  const face = mail?.innerHTML;
  let timer = 0;
  mail?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(mail.dataset.navEmail); } catch { location.href = `mailto:${mail.dataset.navEmail}`; return; }
    mail.dataset.copied = 'true';
    mail.innerHTML = '<span class="pn-email-copied" role="status"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span>Email copied</span></span>';
    clearTimeout(timer);
    timer = setTimeout(() => { mail.dataset.copied = 'false'; mail.innerHTML = face; }, 2000);
  });

  const music = root.querySelector('.pn-music');
  if (music) mountPlayer(music);
}
