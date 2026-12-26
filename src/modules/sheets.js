// @ts-nocheck
/* Section stacking, from the Fable Creative site (js/parallax.js).
   Each .sheet is a page: as it leaves the top of the screen it moves slower than the scroll and the next
   one slides over it. The slow-down is worked out from the blank padding under each sheet, so a sheet only
   ever covers blank page, never content. Whole device pixels only, which keeps text sharp. */
const DEPTH = 0.28;  // a leaving sheet moves at 1 - DEPTH times the scroll
const CLEAR = 24;    // px always left between content and the next sheet

const sheets = [...document.querySelectorAll('#main > .sheet')].filter((s) => !s.nextElementSibling?.matches('.ink-end'));
if (sheets.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const docTop = (el) => { let t = 0; for (let n = el; n; n = n.offsetParent) t += n.offsetTop; return t; }; // ignores transforms
  let boxes = [];
  const frame = () => {
    const dpr = devicePixelRatio || 1;
    for (const b of boxes) {
      const gone = Math.min(Math.max(scrollY - b.start, 0), b.end - b.start);
      const lag = Math.round(gone * b.depth * dpr) / dpr;
      if (lag === b.lag) continue;
      b.lag = lag;
      b.el.style.transform = lag ? `translate3d(0, ${lag}px, 0)` : '';
    }
  };
  const measure = () => {
    boxes = sheets.map((el, i) => {
      const top = docTop(el), end = top + el.offsetHeight, start = Math.max(top, end - innerHeight);
      const blank = parseFloat(getComputedStyle(el).paddingBottom) - 28; // the next sheet starts tucked 28px over this one
      return { el, start, end, depth: Math.min(DEPTH, Math.max(0, blank - CLEAR) / (end - start)), lag: boxes[i]?.lag ?? 0 };
    });
    frame();
  };
  addEventListener('scroll', frame, { passive: true });
  addEventListener('resize', measure);
  const ro = new ResizeObserver(measure);
  document.querySelectorAll('#main > *').forEach((s) => ro.observe(s));
  measure();
}

export {};
