import { reducedMotion } from './spring.js';

const DEPTH = 0.28;                                   // a leaving sheet moves at 72% of the scroll
const CLEAR = 24;                                     // px always left between content and the next sheet

/** Section layering, from the Fable Creative site. The slow-down comes from the blank page under a sheet,
    so the next sheet only ever covers blank page, never content. */
export function layers() {
  const sheets = [...document.querySelectorAll('[data-layer="deep"]')];
  if (reducedMotion()) return;
  const docTop = (el) => { let t = 0; for (let n = el; n; n = n.offsetParent) t += n.offsetTop; return t; };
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
    boxes = sheets.filter((el) => el.offsetHeight).map((el) => {
      const top = docTop(el), end = top + el.offsetHeight, start = Math.max(top, end - innerHeight);
      const blank = parseFloat(getComputedStyle(el, '::after').height) - 28;
      return { el, start, end, depth: Math.min(DEPTH, Math.max(0, blank - CLEAR) / (end - start)), lag: -1 };
    });
    frame();
  };
  addEventListener('scroll', frame, { passive: true });
  addEventListener('resize', measure);
  const ro = new ResizeObserver(measure);
  sheets.forEach((s) => ro.observe(s));
  ro.observe(document.body);
  measure();
}
