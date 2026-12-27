const CLOSED = 'framer-v-1i75ir2', OPEN = 'framer-v-12temxj';

/** Each question opens and closes on its own; several can be open at once. The whole row takes a click,
    the button in it is what a keyboard or screen reader uses. */
export function mount(root) {
  root.querySelectorAll('.framer-Wsd83').forEach((item) => {
    const button = item.querySelector('button');
    item.addEventListener('click', () => {
      const from = item.offsetHeight;
      const open = item.classList.toggle('is-open');
      item.classList.toggle(OPEN, open);
      item.classList.toggle(CLOSED, !open);
      button.setAttribute('aria-expanded', open);
      item.animate({ height: [`${from}px`, `${item.offsetHeight}px`] }, { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1)' });
    });
  });
}
