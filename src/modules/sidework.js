// @ts-nocheck
/* Sideways work: turns scrolling down into a slow sideways move. SLOW is how many pixels of scrolling move the row one pixel.
   The move starts and ends gently, so the change of direction is soft. Inside each card the picture lags a little: a subtle sideways
   parallax, worked out from where the card is, so it can't shake. From the Fable Creative site. */
(() => {
  const el = document.querySelector("[data-sidework]"); if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const SLOW = 1.6, SOFT = .6, BACK = .022, stage = el.firstElementChild, row = el.querySelector(".sw-row");
  const cards = [...row.querySelectorAll(".case")].map((c) => ({ c, back: c.querySelector(".case-back"), mid: 0, w: 0 }));
  const curve = (p) => p - SOFT * Math.sin(p * 6.28318) / 6.28318;
  let far = 0, x = 0, on = false, last = 0, wide = 0;
  const goal = () => far && curve(Math.min(Math.max(-el.getBoundingClientRect().top / (far * SLOW), 0), 1)) * far;
  function put() {
    row.style.transform = `translate3d(${-x.toFixed(2)}px,0,0)`;
    for (const k of cards) { const t = Math.min(Math.max((k.mid - x - wide / 2) / wide, -1.2), 1.2); k.back.style.setProperty("--back", (-t * BACK * k.w).toFixed(2) + "px"); }
  }
  function lay() { wide = innerWidth; far = Math.max(0, row.offsetWidth - wide); cards.forEach((k) => { k.w = k.c.offsetWidth; k.mid = k.c.offsetLeft + k.w / 2; }); el.style.height = far * SLOW + stage.offsetHeight + "px"; x = goal(); put(); }
  function tick(t) { if (!on) return; const dt = Math.min((t - last) / 1000, .05); last = t; x += (goal() - x) * (1 - Math.exp(-dt * 13)); put(); requestAnimationFrame(tick); }   // a little weight, so wheel steps read as one glide
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(tick); } else if (!on) { x = goal(); put(); } }, { rootMargin: "20% 0px" }).observe(el);
  row.addEventListener("focusin", (e) => {   // tabbing to a card brings it on screen
    stage.scrollLeft = 0; const k = cards.find((k) => k.c.contains(e.target)); if (!k || !e.target.matches(":focus-visible")) return;
    const to = Math.min(Math.max(k.mid - wide / 2, 0), far) / far; let a = 0, b = 1; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; curve(m) < to ? a = m : b = m; }
    scrollTo({ top: scrollY + el.getBoundingClientRect().top + a * far * SLOW, behavior: "instant" });
  });
  const touch = matchMedia("(pointer: coarse)");
  addEventListener("resize", () => { if (touch.matches && innerWidth === wide) return; lay(); });   // a phone's address bar sliding away is not a new size
  lay(); document.fonts?.ready.then(lay);
})();

export {};
