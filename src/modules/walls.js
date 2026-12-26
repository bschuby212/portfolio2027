// @ts-nocheck
/* Underlay rows: a slow sideways drift, every other row the other way. No load-in. Still for reduced motion. */
document.querySelectorAll("[data-under]").forEach((win) => {
  const wall = win.querySelector(".under-wall"), still = matchMedia("(prefers-reduced-motion: reduce)"), SPEED = 14;   // px a second
  let rows = [], on = false, last = 0;
  function lay() {
    rows = [...wall.children].map((el, i) => {
      const gap = parseFloat(getComputedStyle(el).columnGap), set = [...el.children].filter((c) => !c.dataset.copy); [...el.children].forEach((c) => c.dataset.copy && c.remove());
      const w = el.getBoundingClientRect().width + gap;                          // one full set, so the loop has no seam
      for (let n = Math.ceil(innerWidth / w); n > 0; n--) set.forEach((c) => { const k = c.cloneNode(); k.dataset.copy = 1; k.alt = ""; el.append(k); });
      return { el, w, dir: i % 2 ? 1 : -1, x: rows[i] ? rows[i].x : [.06, .05, .62][i] * w };
    });
    put();
  }
  const put = () => rows.forEach((r) => { r.x = ((r.x % r.w) + r.w) % r.w; r.el.style.transform = `translate3d(${-r.x}px,0,0)`; });
  function tick(t) { if (!on) return; const dt = Math.min((t - last) / 1000, .1); last = t; rows.forEach((r) => { r.x -= r.dir * SPEED * dt; }); put(); requestAnimationFrame(tick); }
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; wall.classList.toggle("is-on", on); if (on && !was && !still.matches) { last = performance.now(); requestAnimationFrame(tick); } }, { rootMargin: "20% 0px" }).observe(win);
  addEventListener("resize", lay); lay();
});

export {};
