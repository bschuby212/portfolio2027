// @ts-nocheck
/* ------------------------------------------------------------------
   PORTRAIT REVEAL
   Two stacked pictures. A soft-edged blob follows the pointer and shows
   the second one through the first; three circles trail each other, so it
   stretches as it moves. It only opens on hover; touch screens, which have no
   hover, get a smaller blob that drifts slowly. Reduced motion: no drift, and
   the blob simply sits under the pointer.
------------------------------------------------------------------- */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hover = matchMedia("(hover: hover)").matches;
  document.querySelectorAll("[data-reveal-mask]").forEach((box) => {
    const LAG = [0.22, 0.12, 0.07], SIZE = [1, 0.82, 0.6];
    const dots = LAG.map(() => ({ x: 0.5, y: 0.4 }));
    let tx = 0.5, ty = 0.4, r = 0, over = false, seen = false, raf = 0;
    const draw = () => dots.forEach((d, i) => {
      box.style.setProperty(`--x${i}`, (d.x * 100).toFixed(2) + "%");
      box.style.setProperty(`--y${i}`, (d.y * 100).toFixed(2) + "%");
      box.style.setProperty(`--r${i}`, (r * SIZE[i] * box.clientWidth).toFixed(1) + "px");
    });
    function tick(t) {
      raf = 0;
      if (!over && !hover) { tx = 0.5 + Math.sin(t / 2100) * 0.24; ty = 0.42 + Math.cos(t / 1700) * 0.2; }
      r += ((over ? 0.34 : hover ? 0 : 0.15) - r) * 0.08;
      if (hover && !over && r < 0.02) r = 0; // close fully, no dot left behind
      dots.forEach((d, i) => { const k = over || hover ? LAG[i] : 0.05 - i * 0.012; d.x += (tx - d.x) * k; d.y += (ty - d.y) * k; });
      draw();
      if (seen) raf = requestAnimationFrame(tick);
    }
    const at = (e) => { const b = box.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width; ty = (e.clientY - b.top) / b.height; };
    const still = () => { r = over ? 0.34 : 0; dots.forEach((d) => { d.x = tx; d.y = ty; }); draw(); };
    box.addEventListener("pointerenter", (e) => { over = true; at(e); if (reduce) still(); else if (r < 0.03) dots.forEach((d) => { d.x = tx; d.y = ty; }); });
    box.addEventListener("pointermove", (e) => { at(e); if (reduce) still(); });
    ["pointerleave", "pointercancel"].forEach((v) => box.addEventListener(v, () => { over = false; if (reduce) still(); }));
    if (reduce) { still(); return; }
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(tick); }).observe(box);
  });
})();

export {};
