import { reducedMotion } from '../motion/spring.js';

/** Pins the section and turns vertical scroll into sideways movement, one pixel for one pixel. */
export function mount(section) {
  const pin = section.querySelector('.work-pin'), row = section.querySelector('.work-row');
  const items = [...row.children];
  const phone = matchMedia('(max-width: 809.98px)');
  let travel = 0, x = 0, frame = 0, swipe = false;

  const target = () => Math.max(0, Math.min(travel, -section.getBoundingClientRect().top));
  const tick = () => {
    const to = target();
    x += (to - x) * 0.22;
    if (Math.abs(to - x) < 0.3) x = to;
    row.style.transform = `translate3d(${-x}px, 0, 0)`;
    frame = x === to ? 0 : requestAnimationFrame(tick);
  };
  const wake = () => { if (!swipe && !frame) frame = requestAnimationFrame(tick); };
  const measure = () => {
    swipe = phone.matches || reducedMotion();
    pin.classList.toggle('is-swipe', swipe);
    pin.classList.toggle('is-pinned', !swipe);
    if (swipe) { section.style.height = row.style.transform = ''; return; }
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
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', measure);
  addEventListener('hashchange', fromHash);
  measure();
  fromHash();
  addEventListener('load', fromHash, { once: true });
}
