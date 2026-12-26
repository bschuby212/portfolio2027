import { reducedMotion, spring } from './spring.js';

/** data-appear="y x scale type bounce duration delay ease": plays once when the page opens.
    data-appear-inview="100": rises the first time it scrolls into view. */
export function appear() {
  const play = (el, { y = 0, x = 0, scale = 1, bounce = 0.2, duration = 0.4, delay = 0, ease } = {}) => {
    el.classList.add('is-in');
    if (reducedMotion()) return;
    const timing = { duration: duration * 1000, delay: delay * 1000, fill: 'backwards' };
    el.animate({ opacity: [0.001, 1] }, { ...timing, easing: 'ease-out' });
    el.animate({ transform: [`translate(${x}px, ${y}px) scale(${scale})`, 'none'] }, { ...timing, easing: ease || spring(bounce, duration) });
  };

  document.querySelectorAll('[data-appear]').forEach((el) => {
    const [y, x, scale, type, bounce, duration, delay, ease] = el.dataset.appear.split(' ');
    play(el, { y: +y, x: +x, scale: +scale, bounce: +(bounce || 0), duration: +(duration || 0.4), delay: +delay, ease: type === 'tween' && ease ? `cubic-bezier(${ease.split('/')})` : undefined });
  });

  const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    seen.unobserve(e.target);
    play(e.target, { y: +e.target.dataset.appearInview, bounce: 0.2, duration: 0.6 });
  }), { threshold: 0.1 });
  document.querySelectorAll('[data-appear-inview]').forEach((el) => seen.observe(el));
}
