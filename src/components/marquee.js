import { reducedMotion } from '../motion/spring.js';

/** Endless image row. data-dir: 1 moves right, -1 moves left. data-speed is px per second. Drag to push it. */
export function mount(section) {
  const list = section.querySelector('ul');
  const originals = [...list.children];
  const speed = +(section.dataset.speed || 80), dir = +(section.dataset.dir || 1);
  let width = 0, x = 0, last = 0, drag = null, visible = false;

  const measure = () => {
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    width = originals.reduce((sum, li) => sum + li.getBoundingClientRect().width + gap, 0);
    if (!width) return;
    const copies = Math.ceil(section.clientWidth / width) + 2;
    while (list.children.length < originals.length * copies) originals.forEach((li) => {
      const copy = li.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelectorAll('img').forEach((img) => { img.alt = ''; });
      list.append(copy);
    });
    list.style.left = dir > 0 ? `${-width}px` : '';
  };
  const draw = () => {
    if (!width) return;
    x = dir > 0 ? ((x % width) + width) % width : -(((-x % width) + width) % width);
    list.style.transform = `translateX(${x}px)`;
  };
  const tick = (now) => {
    if (!visible) return;
    if (!drag && !reducedMotion()) x += dir * speed * Math.min(0.1, (now - last) / 1000);
    last = now;
    draw();
    requestAnimationFrame(tick);
  };

  section.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { drag = { at: e.clientX, x }; section.setPointerCapture(e.pointerId); section.style.cursor = 'grabbing'; } });
  section.addEventListener('pointermove', (e) => { if (drag) { x = drag.x + e.clientX - drag.at; draw(); } });
  const drop = () => { drag = null; section.style.cursor = 'grab'; };
  section.addEventListener('pointerup', drop);
  section.addEventListener('pointercancel', drop);
  section.addEventListener('dragstart', (e) => e.preventDefault());

  new ResizeObserver(() => { measure(); draw(); }).observe(section);
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting === visible) return;
    visible = e.isIntersecting;
    if (visible) { last = performance.now(); requestAnimationFrame(tick); }
  }, { rootMargin: '200px' }).observe(section);
}
