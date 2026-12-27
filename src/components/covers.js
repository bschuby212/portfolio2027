/** "What I'm Listening To": swipe, arrows and dots. The number of dots follows how many screens the albums fill. */
export function mount(section) {
  const row = section.querySelector('ul');
  const [prev, next] = section.querySelectorAll('fieldset > button');
  const bar = section.querySelector('[aria-label^="Scroll to page"]').parentElement;
  const makeDot = bar.firstElementChild.cloneNode(true);
  const PADS = [...bar.children].map((d) => d.style.padding);
  const items = row.children.length;
  let pages = 0;
  const end = () => row.scrollWidth - row.clientWidth;
  const go = (i) => row.scrollTo({ left: (i * end()) / (pages - 1), behavior: 'smooth' });
  const mask = 'linear-gradient(to right, rgb(0 0 0 / var(--fade-l)) 0%, #000 25%, #000 75%, rgb(0 0 0 / var(--fade-r)) 100%)';
  row.style.webkitMaskImage = row.style.maskImage = mask;

  const build = () => {
    let count = Math.ceil(row.scrollWidth / row.clientWidth) || pages;
    if (count / items > 0.65) count = items;
    if (count === pages || count < 2) return;
    pages = count;
    bar.replaceChildren(...Array.from({ length: pages }, (_, i) => {
      const dot = makeDot.cloneNode(true);
      dot.ariaLabel = `Scroll to page ${i + 1}`;
      dot.style.padding = i === 0 ? PADS[0] : i === pages - 1 ? PADS.at(-1) : PADS[1];
      dot.addEventListener('click', () => go(i));
      return dot;
    }));
  };
  const update = () => {
    const at = row.scrollLeft, page = Math.min(pages - 1, Math.floor((at / end()) * pages));
    [...bar.children].forEach((d, i) => { d.firstElementChild.style.opacity = i === page ? 1 : 0.5; });
    [[prev, at > 1, '--fade-l'], [next, at < end() - 1, '--fade-r']].forEach(([b, more, side]) => {
      b.style.opacity = more ? 1 : 0;
      b.style.pointerEvents = more ? 'auto' : 'none';
      b.style.cursor = more ? 'pointer' : 'default';
      b.disabled = !more;
      row.style.setProperty(side, more ? 0.5 : 1);
    });
  };
  // Stepping always moves a whole page on from the one you are looking at.
  const step = (by) => go(Math.max(0, Math.min(pages - 1, Math.round((row.scrollLeft / end()) * (pages - 1)) + by)));
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  row.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(() => { build(); update(); }).observe(row);
  build();
  update();
}
