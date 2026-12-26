import { viewCursor } from './view-cursor.js';

const RATIO = 696 / 448.533;                          // card shape
const ARROW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"></path></svg>';

/** "Building My Toolkit": the section pins, and scrolling turns the cards and moves the list.
    To add a tool, add a <button> to the nav and a card to the wheel in partials/toolkit.html. */
export function mount(section) {
  const [pin] = section.children;
  const grid = pin.firstElementChild;
  const copy = grid.firstElementChild;
  const wheel = section.querySelector('[role="region"]');
  const rows = [...section.querySelectorAll('nav button')];
  const cards = [...wheel.children];
  const runway = section.children[1]?.tagName === 'DIV' ? section.children[1] : pin.insertAdjacentElement('afterend', document.createElement('div'));
  const names = rows.map((r) => r.children[1].textContent);
  let active = -1, cardHeight = 0, step = 0, start = 0;

  const paint = () => {
    rows.forEach((row, i) => {
      const on = i === active, slot = row.lastElementChild;
      row.setAttribute('aria-pressed', on);
      row.style.margin = on ? `${i ? 8 : 0}px 0 ${i < rows.length - 1 ? 8 : 0}px` : '0';
      row.style.background = on ? 'rgb(246, 246, 246)' : 'none';
      row.style.opacity = on ? 1 : 0.64;
      row.firstElementChild.style.opacity = on ? 0.7 : 0.88;
      slot.style.cssText = on ? 'display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;background:rgb(32, 33, 36);color:rgb(255, 255, 255)' : '';
      slot.innerHTML = on ? ARROW : '';
    });
    cards.forEach((card, i) => {
      const d = i - active, far = Math.abs(d), on = d === 0;
      card.style.width = on ? '100%' : '94%';
      card.style.height = `${cardHeight}px`;
      card.style.transform = `translate3d(-50%, calc(-50% + ${d * cardHeight * 0.76}px), ${far * -54}px) rotateX(${Math.sign(d) * -54}deg) scale(${on ? 1 : 0.74})`;
      card.style.opacity = on ? 1 : far === 1 ? 0.92 : 0;
      card.style.zIndex = 10 - far;
      card.style.pointerEvents = far < 2 ? 'auto' : 'none';
      card.style.boxShadow = on ? 'none' : 'rgba(20, 22, 25, 0.08) 0px 12px 32px';
      card.setAttribute('aria-hidden', far > 1);
      card.firstElementChild.tabIndex = on ? 0 : -1;
    });
  };

  const follow = () => {
    const i = Math.max(0, Math.min(rows.length - 1, Math.round((scrollY - start) / step)));
    if (i !== active) { active = i; paint(); }
  };

  const measure = () => {
    if (!section.offsetWidth) return;
    cardHeight = wheel.clientWidth / RATIO;
    const wheelHeight = cardHeight * 1.62;
    wheel.style.height = `${wheelHeight}px`;
    grid.style.minHeight = copy.style.minHeight = `${wheelHeight + 64}px`;
    step = Math.max(innerHeight * 0.55, innerHeight * 0.75 - wheelHeight * 0.2 - 57.666);
    runway.style.cssText = `width:100%;height:${step * (rows.length - 1)}px;flex:none`;
    const fits = Math.max(72, innerHeight - copy.offsetHeight - 16);  // keeps the last row on short screens
    const top = Math.min(144, fits, Math.max(0, (innerHeight - wheelHeight - 64) / 2 + 64));
    pin.style.top = `${top}px`;
    start = section.getBoundingClientRect().top + scrollY + 80 - top;
    active = -1;
    follow();
  };
  const go = (i) => scrollTo({ top: start + i * step, behavior: 'smooth' });

  rows.forEach((row, i) => row.addEventListener('click', (e) => {
    if (i === active && e.target.closest('span[style*="50%"]')) return open(cards[i].firstElementChild.href);
    go(i);
  }));
  cards.forEach((card, i) => card.addEventListener('click', (e) => { if (i !== active) { e.preventDefault(); go(i); } }));
  wheel.addEventListener('keydown', (e) => {
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (by) { e.preventDefault(); go(Math.max(0, Math.min(rows.length - 1, active + by))); }
  });
  cards.forEach((card, i) => card.firstElementChild.setAttribute('aria-label', `Open ${names[i]}`));

  viewCursor(wheel.parentElement, '[role="region"] a');
  addEventListener('scroll', follow, { passive: true });
  addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);
  measure();
}
