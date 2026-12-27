import { hover } from '../motion/hover.js';
import { spring, reducedMotion } from '../motion/spring.js';

// [delay, duration] of each blind, on the way in and on the way out
const IN = [[150, 600], [200, 500], [100, 700], [300, 400], [50, 600], [250, 600]];
const OUT = [...IN.slice(0, 5), [50, 600]];
const FADE = { duration: 400, easing: spring(0.2, 0.4), fill: 'forwards' };
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/** Two truths and a lie: the card whites out, then blinds open on the answer. Leaving plays it backwards. */
export function mount(card) {
  const { on, off } = card.dataset;
  const answer = card.querySelector('[data-reveal]');
  const cover = card.querySelector('[data-framer-name="Cover"]');
  const bars = [...cover.children];
  let inside = false, busy = false, shown = false;

  const fade = (to) => cover.animate({ opacity: to }, FADE);
  const blinds = (heights, times) => bars.forEach((bar, i) => {
    const [delay, duration] = times[i];
    bar.animate({ height: heights }, { delay, duration, easing: spring(0, duration / 1000), fill: 'both' });
  });
  const flip = (show) => {
    card.classList.toggle(on, show);
    card.classList.toggle(off, !show);
    answer.hidden = !show;
    answer.style.opacity = 1;
  };
  const open = async () => {
    fade(1);
    await wait(260);
    flip(true);
    blinds(['100%', '1%'], IN);
    await wait(500);
  };
  const close = async () => {
    await wait(200);
    blinds(['1%', '100%'], OUT);
    await wait(700);
    flip(false);
    fade(0);
    await wait(150);
  };
  const run = async () => {
    if (busy) return;
    busy = true;
    while (inside !== shown) {
      shown = inside;
      if (reducedMotion()) flip(shown); else await (shown ? open() : close());
    }
    busy = false;
  };
  // A card that also links somewhere: the first tap shows the answer, the next one follows the link.
  let touch = false;
  card.addEventListener('pointerdown', (e) => { touch = e.pointerType === 'touch'; });
  card.addEventListener('click', (e) => { if (touch && !inside) e.preventDefault(); });
  hover(card.parentElement, (over) => { inside = over; run(); });
}
