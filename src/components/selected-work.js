import { reducedMotion } from '../motion/spring.js';

// A wheel gesture belongs to whatever it started on, so scrolling down the page never gets stuck on a row.
let owner = null, lastWheel = 0;
addEventListener('wheel', (e) => {
  if (e.timeStamp - lastWheel > 160) owner = e.target.closest?.('.work-shots') ?? null;
  lastWheel = e.timeStamp;
}, { capture: true, passive: true });

/** One project's row of screens: swipe or trackpad (native), mouse wheel, mouse drag, arrow buttons and arrow keys. */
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
    halt();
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

  // Wheel down moves the row sideways. At either end the page scrolls on as usual.
  let to = 0, frame = 0;
  const glide = () => {
    const d = to - row.scrollLeft;
    if (Math.abs(d) < 1) { row.scrollLeft = to; frame = 0; return; }
    row.scrollLeft += Math.sign(d) * Math.max(1, Math.abs(d) * 0.22);
    frame = requestAnimationFrame(glide);
  };
  row.addEventListener('wheel', (e) => {
    if (owner !== row || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const by = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? row.clientWidth : 1);
    if (!frame) to = row.scrollLeft;
    if (by > 0 ? to >= max() - 1 : to <= 1) return;
    e.preventDefault();
    goal = null;
    to = Math.max(0, Math.min(max(), to + by));
    if (reducedMotion()) row.scrollLeft = to;
    else if (!frame) frame = requestAnimationFrame(glide);
  }, { passive: false });
  const halt = () => { cancelAnimationFrame(frame); frame = 0; };

  let from = null, dragged = false;
  row.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button) return;
    from = { x: e.clientX, left: row.scrollLeft };
    dragged = false;
    goal = null;
    halt();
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
