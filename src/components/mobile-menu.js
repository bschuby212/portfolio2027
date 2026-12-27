import markup from './partials/mobile-menu.html?raw';
import { menuKeys } from './menu-keys.js';

const EDGE = 24, GAP = 20;
const REST = 'framer-v-nvlul7', OPEN = 'framer-v-uv0yvf';

/** The "+" in the mobile header. Opens on hover, tap or Enter. Closes on a second tap (it is an X by then), when the pointer
    leaves, or when you tap elsewhere. */
export function mount(button) {
  const plus = button.querySelector('.framer-UuBcx');
  const [v, h] = plus.firstElementChild.children;
  const rest = [v.style.transform, h.style.transform];
  let panel, timer = 0, since = 0;
  button.setAttribute('aria-expanded', 'false');

  const state = (open) => {
    plus.classList.toggle(OPEN, open);
    plus.classList.toggle(REST, !open);
    v.style.transform = open ? 'rotate(45deg)' : rest[0];
    h.style.transform = open ? 'rotate(135deg)' : rest[1];
    button.setAttribute('aria-expanded', open);
  };
  const close = () => {
    clearTimeout(timer);
    if (!panel) return;
    const gone = panel;
    panel = null;
    state(false);
    removeEventListener('pointerdown', outside, true);
    removeEventListener('keydown', escape);
    gone.animate({ opacity: [1, 0] }, { duration: 150, fill: 'forwards' }).onfinish = () => gone.remove();
  };
  const outside = (e) => { if (!panel.contains(e.target) && !button.contains(e.target)) close(); };
  const escape = (e) => { if (e.key === 'Escape') { close(); button.focus(); } };
  const stay = () => clearTimeout(timer);
  const leave = (e) => { if (e.pointerType !== 'touch') { stay(); timer = setTimeout(close, 200); } };

  const open = () => {
    stay();
    if (panel) return;
    since = performance.now();
    const holder = document.createElement('div');
    holder.innerHTML = markup;
    panel = holder.firstElementChild;
    document.getElementById('overlay').append(panel);
    const at = button.getBoundingClientRect();
    panel.style.left = `${Math.min(at.x, document.documentElement.clientWidth - EDGE - panel.offsetWidth)}px`;
    panel.style.top = `${at.bottom + scrollY + GAP}px`;
    panel.animate({ opacity: [0, 1], transform: ['scale(.96)', 'none'] }, { duration: 220, easing: 'ease-out' });
    panel.addEventListener('pointerenter', stay);
    panel.addEventListener('pointerleave', leave);
    panel.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
    addEventListener('pointerdown', outside, true);
    addEventListener('keydown', escape);
    state(true);
  };
  button.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') open(); });
  button.addEventListener('pointerleave', leave);
  button.addEventListener('click', (e) => {
    if (panel && performance.now() - since > 350) return close();   // a mouse opens it on the way in, so its first click must not close it
    open();
    if (e.detail === 0) menuKeys(panel, button, close);              // pressed from the keyboard
  });
}
