import { viewCursor } from './view-cursor.js';

/** "Beyond Product Design": filter chips, arrows and a snapping row. */
export function mount(root) {
  const row = root.querySelector('[aria-label="Projects"]');
  const [chips, arrows] = root.firstElementChild.children;
  const cards = [...row.children];
  const kinds = cards.map((c) => c.lastElementChild.lastElementChild.textContent);
  const buttons = [...chips.children];

  buttons.forEach((chip) => chip.addEventListener('click', () => {
    const kind = chip.firstElementChild.textContent;
    buttons.forEach((b) => {
      const on = b === chip;
      b.setAttribute('aria-pressed', on);
      b.style.background = on ? 'rgb(33, 35, 36)' : 'transparent';
      b.style.color = on ? 'rgb(255, 255, 255)' : 'rgb(33, 35, 36)';
      b.style.borderColor = on ? 'rgb(33, 35, 36)' : 'rgba(33, 35, 36, 0.18)';
      b.lastElementChild.style.opacity = on ? 0.76 : 0.56;
    });
    row.replaceChildren(...cards.filter((_, i) => kind === 'All' || kinds[i].includes(kind)));
    row.scrollTo({ left: 0 });
  }));

  const step = () => row.firstElementChild.offsetWidth + 32;
  const move = (by) => row.scrollTo({ left: (Math.round(row.scrollLeft / step()) + by) * step(), behavior: 'smooth' });
  arrows.children[0].addEventListener('click', () => move(-1));
  arrows.children[1].addEventListener('click', () => move(1));
  row.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1); } });

  // drag with the mouse; a drag must not open the project
  let drag = null;
  row.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0) drag = { at: e.clientX, left: row.scrollLeft, moved: false }; });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (Math.abs(e.clientX - drag.at) > 4) { drag.moved = true; row.style.scrollSnapType = 'none'; }
    if (drag.moved) row.scrollLeft = drag.left - (e.clientX - drag.at);
  });
  addEventListener('pointerup', () => {
    if (!drag) return;
    const { moved } = drag;
    drag = null;
    if (!moved) return;
    move(0);
    setTimeout(() => { row.style.scrollSnapType = 'x mandatory'; }, 400);
    const block = (e) => { if (row.contains(e.target)) e.preventDefault(); };
    addEventListener('click', block, true);
    setTimeout(() => removeEventListener('click', block, true), 0);
  });
  row.addEventListener('dragstart', (e) => e.preventDefault());

  viewCursor(root, 'article a');
}
