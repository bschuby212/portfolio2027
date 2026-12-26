import { reducedMotion } from '../motion/spring.js';

/** Vendor Bridge before/after: the pinned screen turns over (0 to 180 degrees) as the two markers scroll by,
    and the new design replaces the old one at the halfway point. Desktop only, like the original. */
export function mount(section) {
  const card = section.querySelector('[data-flip-card]');
  const front = card.querySelector('[data-flip-front]'), back = card.querySelector('[data-flip-back]');
  const out = section.querySelector('[id^="out-1"]'), into = section.querySelector('[id^="in-2"]');
  let angle = 0, target = 0, running = false;

  const draw = () => {
    card.style.transform = angle < 0.05 ? 'none' : `rotateX(${angle}deg)`;
    front.hidden = angle >= 90;
    back.hidden = angle < 90;
  };
  const tick = () => {
    angle += (target - angle) * (reducedMotion() ? 1 : 0.18);
    if (Math.abs(target - angle) < 0.05) { angle = target; running = false; }
    draw();
    if (running) requestAnimationFrame(tick);
  };
  const read = () => {
    if (!card.offsetWidth) return;
    const through = (el) => { const r = el.getBoundingClientRect(); return Math.max(0, Math.min(1, (innerHeight - r.top) / r.height)); };
    target = 90 * through(out) + 90 * through(into);
    if (!running && target !== angle) { running = true; requestAnimationFrame(tick); }
  };
  addEventListener('scroll', read, { passive: true });
  addEventListener('resize', read);
  read();
}
