/** Two truths and a lie: white blinds close, then slide open on the answer. */
const DELAYS = [100, 150, 50, 350, 0, 250];

export function mount(card) {
  const { on, off } = card.dataset;
  const answer = card.querySelector('[data-reveal]');
  const cover = card.querySelector('[data-framer-name="Cover"]');
  const bars = [...cover.children];
  const set = (show) => {
    if (card.classList.contains(on) === show) return;
    const full = bars.map((b) => b.getBoundingClientRect());
    card.classList.toggle(on, show);
    card.classList.toggle(off, !show);
    answer.hidden = !show;
    answer.style.opacity = 1;
    cover.style.opacity = show ? 1 : 0;
    cover.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    if (!show) { cover.animate({ opacity: [1, 0] }, { duration: 350, easing: 'ease-in' }); return; }
    bars.forEach((bar, i) => {
      const now = bar.getBoundingClientRect(), was = full[i];
      const dx = was.x + was.width / 2 - (now.x + now.width / 2), dy = was.y + was.height / 2 - (now.y + now.height / 2);
      bar.animate({ transform: [`translate(${dx}px, ${dy}px) scale(${was.width / now.width}, ${was.height / now.height})`, 'none'] },
        { duration: 750, delay: DELAYS[i % DELAYS.length], easing: 'cubic-bezier(.5,0,.2,1)', fill: 'backwards' });
    });
  };
  const zone = card.parentElement;
  zone.addEventListener('pointerenter', () => set(true));
  zone.addEventListener('pointerleave', () => set(false));
}
