import { reducedMotion } from '../motion/spring.js';

/** The /test page: images climb a spiral as you scroll, 45° and 354px apart. */
const RADIUS = 232, RISE = 354, TURN = Math.PI / 4, TRAVEL = 3600;

export function mount(el) {
  const items = [...el.querySelectorAll('.helix-item')], hint = el.querySelector('.helix-hint');
  let at = 0, frame = 0, last = 0;
  const place = () => {
    const s = parseFloat(getComputedStyle(el).getPropertyValue('--s')), r = RADIUS * s;
    items.forEach((item, i) => {
      const step = i - at * (items.length - 1), a = step * TURN, z = r * Math.cos(a);
      item.style.left = `${r * Math.sin(a)}px`;
      item.style.top = `${step * RISE * s}px`;
      item.style.opacity = 1 - 0.3 * (1 - Math.cos(a));
      item.style.zIndex = Math.round(z + r + 1);
      item.style.transform = `translate3d(-50%, -50%, ${z}px)`;
      item.firstElementChild.style.transform = `rotateY(${(a * 180) / Math.PI}deg)`;
    });
    hint.style.visibility = at > 0.98 ? 'hidden' : '';
  };
  const goal = () => Math.max(0, Math.min(1, -el.getBoundingClientRect().top / TRAVEL));
  const tick = (now) => {
    const to = goal(), dt = Math.min(50, now - last);
    last = now;
    at = reducedMotion() ? to : at + (to - at) * (1 - 0.75 ** (dt / 16.67));
    if (Math.abs(to - at) < 0.0005) at = to;
    place();
    frame = at === to ? 0 : requestAnimationFrame(tick);
  };
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', () => { place(); wake(); });
  at = goal();
  place();
}
