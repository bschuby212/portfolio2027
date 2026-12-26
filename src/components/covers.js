/** "What I'm Listening To": two albums a page, arrows and dots. */
export function mount(section) {
  const row = section.querySelector('ul');
  const [prev, next] = section.querySelectorAll('fieldset > button');
  const dots = [...section.querySelectorAll('[aria-label^="Scroll to page"]')];
  const per = () => row.clientWidth;
  const page = () => Math.round(row.scrollLeft / per());
  const last = () => Math.max(0, Math.ceil((row.scrollWidth - per()) / per() - 0.01));
  const go = (i) => row.scrollTo({ left: i * per(), behavior: 'smooth' });
  const update = () => {
    const at = page();
    dots.forEach((d, i) => { d.firstElementChild.style.opacity = i === at ? 1 : 0.5; });
    [[prev, at > 0], [next, row.scrollLeft < row.scrollWidth - per() - 4]].forEach(([b, on]) => {
      b.style.opacity = on ? 1 : 0;
      b.style.pointerEvents = on ? 'auto' : 'none';
      b.style.cursor = on ? 'pointer' : 'default';
    });
  };
  [prev, next].forEach((b) => { b.style.transition = 'opacity .3s'; });
  prev.addEventListener('click', () => go(Math.max(0, page() - 1)));
  next.addEventListener('click', () => go(Math.min(last(), page() + 1)));
  dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
  row.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}
