/** Hover swaps the icon to the other side of the label; both glide to their new spots. */
export function mount(button) {
  const zone = button.closest('a') || button;
  const set = (on) => {
    const parts = [...button.querySelectorAll('svg, [data-framer-component-type="RichTextContainer"]')].filter((el) => el.getClientRects().length);
    const from = parts.map((el) => el.getBoundingClientRect().x);
    button.classList.toggle('hover', on);
    parts.forEach((el, i) => {
      const dx = from[i] - el.getBoundingClientRect().x;
      if (Math.abs(dx) > 0.5) el.animate({ transform: [`translateX(${dx}px)`, 'none'] }, { duration: 300, easing: 'cubic-bezier(.3,1.1,.5,1)' });
    });
  };
  zone.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && set(true));
  zone.addEventListener('pointerleave', () => set(false));
}
