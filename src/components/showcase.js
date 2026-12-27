import { reducedMotion } from '../motion/spring.js';

const SPEED = 14;                                     // px a second
const START = [0.06, 0.05, 0.62];                     // where each row begins, as a share of its length

/** Three rows of designs drifting sideways, every other row the other way, behind the page.
 *  Animated designs are short silent loops. Only the ones on screen play. */
export function mount(win) {
  const wall = win.querySelector('.under-wall');
  let rows = [], on = false, last = 0;
  // the still sits behind each clip as well, so a tile is never empty while its clip loads
  wall.querySelectorAll('video').forEach((v) => { v.style.backgroundImage = `url(${v.getAttribute('poster')})`; });
  const seen = new Set();
  const play = (v) => (on && seen.has(v) && !reducedMotion() ? v.play().catch(() => {}) : v.pause());
  const eye = new IntersectionObserver((es) => es.forEach((e) => {
    seen[e.isIntersecting ? 'add' : 'delete'](e.target);
    play(e.target);
  }));
  const put = () => rows.forEach((r) => {
    r.x = ((r.x % r.w) + r.w) % r.w;
    r.el.style.transform = `translate3d(${-r.x}px,0,0)`;
  });
  // The wall comes up out of the dark as the page lifts off it: from nearly black to full over the first two thirds of a screen.
  const light = () => {
    const t = Math.min(1, Math.max(0, (0.94 - win.getBoundingClientRect().top / innerHeight) / 0.66)), e = t * t * (3 - 2 * t);
    wall.style.opacity = e.toFixed(3);
    wall.style.transform = e < 1 ? `scale(${(1.06 - 0.06 * e).toFixed(4)})` : '';
  };
  const lay = () => {
    rows = [...wall.children].map((el, i) => {
      el.querySelectorAll('[data-copy]').forEach((c) => { eye.unobserve(c); seen.delete(c); c.remove(); });
      const set = [...el.children], w = el.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap);
      for (let n = Math.ceil(innerWidth / w); n > 0; n--) set.forEach((c) => {
        const copy = c.cloneNode(true);
        copy.dataset.copy = '';
        if (copy.matches('img')) copy.alt = '';
        else if (copy.dataset.flow) copy.firstElementChild.alt = '';
        else { copy.muted = true; copy.removeAttribute('role'); copy.removeAttribute('aria-label'); copy.setAttribute('aria-hidden', 'true'); }
        el.append(copy);
      });
      return { el, w, dir: i % 2 ? 1 : -1, x: rows[i] ? rows[i].x : START[i] * w };
    });
    put();
    wall.querySelectorAll('video').forEach((v) => eye.observe(v));
    document.dispatchEvent(new Event('flow:watch'));             // new copies need their light drawn too
  };
  const tick = (now) => {
    if (!on) return;
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    rows.forEach((r) => { r.x -= r.dir * SPEED * dt; });
    put();
    light();
    requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => {
    const was = on;
    on = e.isIntersecting;
    wall.classList.toggle('is-on', on);
    wall.querySelectorAll('video').forEach(play);
    if (on && !was) document.dispatchEvent(new Event('flow:watch'));
    if (on && !was && !reducedMotion()) { last = performance.now(); requestAnimationFrame(tick); }
  }, { rootMargin: '20% 0px' }).observe(win);
  addEventListener('resize', lay);
  lay();
  if (wall.querySelector('[data-flow]')) import('./flow.js');
}
