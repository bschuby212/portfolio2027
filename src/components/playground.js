import { reducedMotion } from '../motion/spring.js';

const PW = 1900, PH = 1500;       // the wall repeats after this much
const DRAG = 6;                   // px before a press counts as a drag and not a click
const START = 'saturday-design-system';

/** Endless canvas: drag, wheel or arrow keys move it in any direction, and every tile comes round again. */
export function mount(root) {
  const wall = root.querySelector('.pg-wall'), first = [...wall.children];
  const num = (el, k) => +el.style.getPropertyValue(k);
  let s = 1, w = 0, h = 0, tiles = [], x = 0, y = 0, vx = 0, vy = 0, frame = 0, last = 0, press = null, dragged = false;

  const draw = () => {
    const pw = PW * s, ph = PH * s;
    tiles.forEach((t) => {
      // the copy of this tile that is on screen, or closest to it
      const px = ((((t.x + x) % pw) + pw) % pw) + t.cx * pw, py = ((((t.y + y) % ph) + ph) % ph) + t.cy * ph;
      const at = [px > pw * t.nx - t.w ? px - pw * t.nx : px, py > ph * t.ny - t.h ? py - ph * t.ny : py];
      t.el.style.transform = `translate3d(${at[0]}px,${at[1]}px,0)`;
      t.el.style.visibility = at[0] < w && at[1] < h && at[0] > -t.w && at[1] > -t.h ? '' : 'hidden';
      t.at = at;
    });
    root.style.setProperty('--gx', `${x % 32}px`);
    root.style.setProperty('--gy', `${y % 32}px`);
  };

  /** Size everything for this screen. One of each tile is enough unless the screen is bigger than the wall. */
  const lay = () => {
    const mid = [(w / 2 - x) / s, (h / 2 - y) / s], was = w;
    w = root.clientWidth; h = root.clientHeight;
    s = w < 810 ? 0.72 : Math.max(1, Math.min(w / 1900, 1.6)) * (w < 1200 ? 0.8 : 1);
    root.style.setProperty('--s', s);
    wall.querySelectorAll('[data-copy]').forEach((c) => c.remove());
    tiles = [];
    const nx = Math.ceil(w / (PW * s) + 0.35), ny = Math.ceil(h / (PH * s) + 0.35);
    for (let cx = 0; cx < nx; cx++) for (let cy = 0; cy < ny; cy++) first.forEach((el) => {
      let e = el;
      if (cx || cy) { e = el.cloneNode(true); e.dataset.copy = ''; e.tabIndex = -1; e.setAttribute('aria-hidden', 'true'); wall.append(e); }
      tiles.push({ el: e, cx, cy, nx, ny, x: num(el, '--x') * s, y: num(el, '--y') * s });
    });
    tiles.forEach((t) => { t.w = t.el.offsetWidth; t.h = t.el.offsetHeight; });
    if (was) { x = w / 2 - mid[0] * s; y = h / 2 - mid[1] * s; } else {
      const t = tiles.find((i) => i.el.innerHTML.includes(START));
      x = (w - t.w) / 2 - t.x; y = (h - t.h) / 2 - t.y;
    }
    draw();
  };

  // Everything glides to a stop. Speeds are px per ms.
  const run = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  const tick = (now) => {
    const dt = Math.min(now - last, 40);
    last = now;
    x += vx * dt; y += vy * dt;
    const f = Math.exp(-dt / 260);
    vx *= f; vy *= f;
    draw();
    frame = Math.hypot(vx, vy) > 0.01 ? requestAnimationFrame(tick) : 0;
  };
  const halt = () => { cancelAnimationFrame(frame); frame = vx = vy = 0; };

  root.addEventListener('wheel', (e) => {
    if (e.ctrlKey) return;
    e.preventDefault();
    const k = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? h : 1;
    const side = e.shiftKey && !e.deltaX;
    const dx = (side ? e.deltaY : e.deltaX) * k, dy = (side ? 0 : e.deltaY) * k;
    if (reducedMotion()) { x -= dx; y -= dy; draw(); return; }
    vx -= dx / 260; vy -= dy / 260;       // travels as far as the wheel asked for, smoothly
    run();
  }, { passive: false });

  root.addEventListener('pointerdown', (e) => {
    if (e.button || press) return;
    halt();
    dragged = false;
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
  });
  addEventListener('pointermove', (e) => {
    if (!press || e.pointerId !== press.id) return;
    const dx = e.clientX - press.x, dy = e.clientY - press.y;
    if (!dragged) {
      if (Math.hypot(dx, dy) < DRAG) return;
      dragged = true;
      root.setPointerCapture(e.pointerId);
      root.classList.add('is-dragging');
    }
    const dt = Math.max(1, e.timeStamp - press.t);
    vx = vx * 0.6 + (dx / dt) * 0.4; vy = vy * 0.6 + (dy / dt) * 0.4;
    x += dx; y += dy;
    Object.assign(press, { x: e.clientX, y: e.clientY, t: e.timeStamp });
    draw();
  });
  const up = (e) => {
    if (!press || e.pointerId !== press.id) return;
    const still = e.timeStamp - press.t > 80;
    press = null;
    root.classList.remove('is-dragging');
    if (dragged && !still && !reducedMotion()) run(); else halt();
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  root.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); dragged = false; } }, true);
  root.addEventListener('dragstart', (e) => e.preventDefault());

  // Tab brings each project to the middle; arrow keys move the canvas.
  wall.addEventListener('focusin', (e) => {
    const t = tiles.find((i) => i.el === e.target);
    if (!t || !t.el.matches(':focus-visible')) return;
    halt();
    x += (w - t.w) / 2 - t.at[0]; y += (h - t.h) / 2 - t.at[1];
    draw();
  });
  addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!d || e.altKey || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    if (reducedMotion()) { x += d[0] * 120; y += d[1] * 120; draw(); return; }
    vx += d[0] * 0.46; vy += d[1] * 0.46;
    run();
  });
  root.addEventListener('scroll', () => { root.scrollTop = root.scrollLeft = 0; });   // the browser may scroll to a focused tile

  new ResizeObserver(lay).observe(root);
  document.fonts?.ready.then(lay);
  lay();
}
