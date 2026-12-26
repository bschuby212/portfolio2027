import { reducedMotion } from '../motion/spring.js';

/** Client logos. The markup already repeats the set, so moving by one set loops cleanly. */
export function mount(row) {
  const logos = [...row.children];
  const first = logos[0].querySelector('img').getAttribute('src');
  const count = logos.findIndex((l, i) => i && l.querySelector('img').getAttribute('src') === first);
  const width = count * 188;                          // 100px logo + 88px gap
  if (reducedMotion() || count < 1) return;
  row.animate({ transform: ['translateX(0)', `translateX(${-width}px)`] }, { duration: (width / 27.5) * 1000, iterations: Infinity });
}
