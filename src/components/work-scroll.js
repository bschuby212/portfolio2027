import { reducedMotion } from '../motion/spring.js';

const clamp = (v) => Math.max(-0.5, Math.min(0.5, v));

/** Pins the section and turns vertical scroll into sideways movement, one pixel for one pixel.
    The picture in each frame trails the frame, sideways and up and down, by the overscan set in the CSS (--px, --py). */
export function mount(section) {
  const pin = section.querySelector('.work-pin'), row = section.querySelector('.work-row');
  const items = [...row.children];
  const phone = matchMedia('(max-width: 809.98px)');
  const shots = [...row.querySelectorAll('.work-shot')].map((box) => ({ box, img: box.firstElementChild }));
  let travel = 0, x = 0, frame = 0, swipe = false;

  const parallax = () => {
    if (reducedMotion()) return;
    for (const { box, img } of shots) {
      const r = box.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100 || r.right < -100 || r.left > innerWidth + 100) continue;
      const px = clamp((innerWidth / 2 - r.left - r.width / 2) / innerWidth), py = clamp((innerHeight / 2 - r.top - r.height / 2) / (innerHeight + r.height));
      img.style.transform = `translate3d(${px * (img.offsetWidth - r.width - 2)}px, ${py * (img.offsetHeight - r.height - 2)}px, 0)`;
    }
  };
  const target = () => Math.max(0, Math.min(travel, -section.getBoundingClientRect().top));
  const tick = () => {
    const to = target();
    x += (to - x) * 0.22;
    if (Math.abs(to - x) < 0.3) x = to;
    row.style.transform = `translate3d(${-x}px, 0, 0)`;
    parallax();
    frame = x === to ? 0 : requestAnimationFrame(tick);
  };
  const wake = () => { if (swipe) parallax(); else if (!frame) frame = requestAnimationFrame(tick); };
  const measure = () => {
    swipe = phone.matches || reducedMotion();
    pin.classList.toggle('is-swipe', swipe);
    pin.classList.toggle('is-pinned', !swipe);
    if (swipe) { section.style.height = row.style.transform = ''; parallax(); return; }
    travel = row.offsetWidth - document.documentElement.clientWidth;
    section.style.height = `${pin.offsetHeight + travel}px`;
    x = target();
    wake();
  };
  /** Brings one project into view, for links such as /#new-home-hmm-real and for keyboard focus. */
  const show = (item) => {
    if (swipe) { row.scrollTo({ left: item.offsetLeft - items[0].offsetLeft }); section.scrollIntoView(); return; }
    scrollTo({ top: section.getBoundingClientRect().top + scrollY + Math.min(travel, item.offsetLeft - items[0].offsetLeft), behavior: 'instant' });
  };
  const fromHash = () => {
    const item = items.find((el) => el.id === decodeURIComponent(location.hash.slice(1)));
    if (item) show(item);
  };
  row.addEventListener('focusin', (e) => { if (!swipe && e.target.matches(':focus-visible')) show(e.target.closest('.work-item')); });
  row.addEventListener('scroll', wake, { passive: true });
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', measure);
  addEventListener('hashchange', fromHash);
  measure();
  fromHash();
  addEventListener('load', fromHash, { once: true });
}
