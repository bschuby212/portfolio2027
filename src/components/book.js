const SPINE = { rest: 'rotateY(-30deg)', open: 'rotateY(-65deg)' };
const COVER = { rest: 'rotateY(81deg)', open: 'rotateY(30deg)' };

/** A book on the shelf turns to show its cover on hover (or tap). */
export function mount(book) {
  const spine = book.querySelector('[data-book-spine]'), cover = book.querySelector('[data-book-cover]');
  const rest = { left: book.style.marginLeft, right: book.style.marginRight };
  const set = (open) => {
    spine.style.transform = open ? SPINE.open : SPINE.rest;
    cover.style.transform = open ? COVER.open : COVER.rest;
    book.style.marginLeft = open ? '-28.8691px' : rest.left;
    book.style.marginRight = open ? '-26.7949px' : rest.right;
  };
  const zone = book.parentElement;
  zone.addEventListener('pointerenter', () => set(true));
  zone.addEventListener('pointerleave', () => set(false));
}
