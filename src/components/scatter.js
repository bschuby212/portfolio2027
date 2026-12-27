import { reducedMotion } from '../motion/spring.js';

const RADIUS = 130, FORCE = 0.45, HOLD = 400, STIFFNESS = 200, DAMPING = 28;

/** Words that push away from the cursor, then drift back into the sentence. */
export function mount(line) {
  if (reducedMotion()) return;
  const words = [...line.children].map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, timer: 0 }));
  let frame = 0, last = 0, seen = 0;

  const step = (now) => {
    let left = Math.min(0.05, (now - last) / 1000), moving = false;
    last = now;
    for (; left > 0; left -= 0.004) {
      const dt = Math.min(left, 0.004);
      for (const w of words) {
        w.vx += (STIFFNESS * (w.tx - w.x) - DAMPING * w.vx) * dt; w.x += w.vx * dt;
        w.vy += (STIFFNESS * (w.ty - w.y) - DAMPING * w.vy) * dt; w.y += w.vy * dt;
      }
    }
    for (const w of words) {
      const still = Math.hypot(w.tx - w.x, w.ty - w.y) < 0.02 && Math.hypot(w.vx, w.vy) < 0.5;
      if (still) { w.x = w.tx; w.y = w.ty; w.vx = w.vy = 0; } else moving = true;
      w.el.style.transform = w.x || w.y ? `translate(${w.x.toFixed(2)}px, ${w.y.toFixed(2)}px)` : 'none';
    }
    frame = moving ? requestAnimationFrame(step) : 0;
  };

  addEventListener('mousemove', (e) => {
    if (e.timeStamp - seen < 16) return;
    seen = e.timeStamp;
    const box = line.getBoundingClientRect();
    if (!box.width || e.clientX < box.left - RADIUS || e.clientX > box.right + RADIUS || e.clientY < box.top - RADIUS || e.clientY > box.bottom + RADIUS) return;
    let hit = false;
    const spots = words.map((w) => w.el.getBoundingClientRect());
    words.forEach((w, i) => {
      const dx = spots[i].left + spots[i].width / 2 - e.clientX, dy = spots[i].top + spots[i].height / 2 - e.clientY;
      const far = Math.hypot(dx, dy);
      if (far >= RADIUS) return;
      const push = ((RADIUS - far) / RADIUS) * FORCE * 100, angle = Math.atan2(dy, dx);
      w.tx = Math.cos(angle) * push;
      w.ty = Math.sin(angle) * push;
      hit = true;
      clearTimeout(w.timer);
      w.timer = setTimeout(() => { w.tx = w.ty = 0; wake(); }, HOLD);
    });
    if (hit) wake();
  }, { passive: true });

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  }
}
