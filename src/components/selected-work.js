import { reducedMotion } from '../motion/spring.js';

/** One project's row of screens: swipe or trackpad (native), mouse drag, arrow buttons and arrow keys. */
export function mount(item) {
  const row = item.querySelector('.work-shots');
  const [prev, next] = item.querySelectorAll('.work-arrows button');
  const shots = [...row.children];
  let goal = null;                                    // where a button press is heading, so quick presses add up
  const max = () => row.scrollWidth - row.clientWidth;
  const stops = () => shots.map((s) => Math.min(max(), s.offsetLeft - shots[0].offsetLeft));
  const buttons = () => {
    const x = goal ?? row.scrollLeft;
    prev.disabled = x < 2;
    next.disabled = x > max() - 2;
  };
  const step = (by) => {
    const x = goal ?? row.scrollLeft, all = stops();
    goal = by > 0 ? all.find((s) => s > x + 2) ?? max() : all.findLast((s) => s < x - 2) ?? 0;
    row.scrollTo({ left: goal, behavior: reducedMotion() ? 'auto' : 'smooth' });
    buttons();
  };
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  row.addEventListener('keydown', (e) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (by) { e.preventDefault(); step(by); }
  });

  let settle = 0;
  row.addEventListener('scroll', () => {
    clearTimeout(settle);
    settle = setTimeout(() => { goal = null; buttons(); }, 140);
    buttons();
  }, { passive: true });

  let from = null, dragged = false;
  row.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button) return;
    from = { x: e.clientX, left: row.scrollLeft };
    dragged = false;
    goal = null;
  });
  addEventListener('pointermove', (e) => {
    if (!from) return;
    const d = e.clientX - from.x;
    if (!dragged && Math.abs(d) < 5) return;
    dragged = true;
    row.classList.add('is-dragging');
    row.scrollLeft = from.left - d;
  });
  const drop = () => { from = null; row.classList.remove('is-dragging'); };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  row.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); dragged = false; } }, true);
  row.addEventListener('dragstart', (e) => e.preventDefault());

  new ResizeObserver(buttons).observe(row);
  buttons();
}
