import { hover } from '../motion/hover.js';

const REST = 'framer-v-1mmeiog', ACTIVE = 'framer-v-1b08gc3';

/** A game case turns to show its cover, title and year on hover (or tap), and the shelf opens up to fit it. */
export function mount(game) {
  const box = game.querySelector('[data-framer-name="Box"]');
  const shine = game.querySelector('[data-framer-name="Highlight"]');
  const text = game.querySelector('[data-framer-name="Text"]');
  const slot = game.parentElement, zone = slot.parentElement;
  const rest = { box: box.style.transform, shine: shine.style.background };
  const set = (on) => {
    if (game.classList.contains(ACTIVE) === on) return;
    game.classList.toggle(ACTIVE, on);
    game.classList.toggle(REST, !on);
    slot.style.width = on ? '175px' : '';
    box.style.transform = on ? 'perspective(2000px) rotateX(-33deg) rotateY(-70deg)' : rest.box;
    shine.style.background = on ? 'linear-gradient(90deg, rgba(255, 255, 255, 0.32) 0%, rgba(255, 255, 255, 0.82) 100%)' : rest.shine;
    text.hidden = !on;
    if (on) text.animate({ opacity: [0, 1] }, { duration: 300, delay: 100, fill: 'backwards' });
  };
  hover(zone, set);
}
