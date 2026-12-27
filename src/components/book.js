import { hover } from '../motion/hover.js';

const SPINE = { rest: 'rotateY(-30deg)', open: 'rotateY(-65deg)' };
const COVER = { rest: 'rotateY(81deg)', open: 'rotateY(30deg)' };
let openBook = null;

/** A book on the shelf turns to show its cover on hover (or tap). It stays out until you reach another one or leave the shelf. */
export function mount(book) {
  const spine = book.querySelector('[data-book-spine]'), cover = book.querySelector('[data-book-cover]');
  const rest = { left: book.style.marginLeft, right: book.style.marginRight };
  const set = (open) => {
    spine.style.transform = open ? SPINE.open : SPINE.rest;
    cover.style.transform = open ? COVER.open : COVER.rest;
    book.style.marginLeft = open ? '-28.8691px' : rest.left;
    book.style.marginRight = open ? '-26.7949px' : rest.right;
  };
  const zone = book.closest('[data-framer-name^="Book "]');
  const shut = hover(zone, (on) => {
    if (on) { if (openBook !== shut) openBook?.(); openBook = shut; }
    set(on);
  }, zone.parentElement);
}
