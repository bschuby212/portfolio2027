const CLOSED = 'framer-v-1i75ir2', OPEN = 'framer-v-12temxj';

/** Each question opens and closes on its own; several can be open at once. */
export function mount(root) {
  root.querySelectorAll('.framer-Wsd83').forEach((item) => {
    const toggle = () => {
      const from = item.offsetHeight;
      const open = item.classList.toggle('is-open');
      item.classList.toggle(OPEN, open);
      item.classList.toggle(CLOSED, !open);
      item.setAttribute('aria-expanded', open);
      item.animate({ height: [`${from}px`, `${item.offsetHeight}px`] }, { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1)' });
    };
    item.setAttribute('role', 'button');
    item.setAttribute('aria-expanded', 'false');
    item.addEventListener('click', toggle);
    item.addEventListener('keydown', (e) => { if (e.target === item && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(); } });
  });
}
