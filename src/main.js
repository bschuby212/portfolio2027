/* Finds every [data-c="name"] on the page and hands it to its component. */
import { appear } from './motion/appear.js';
import './components/nav/pill-nav.css';
import './components/nav/music-player.css';
import './components/nav/nav-embed.css';

appear();

const COMPONENTS = {
  nav: () => import('./components/nav/nav.js'),
  'mobile-menu': () => import('./components/mobile-menu.js'),
  'copy-email': () => import('./components/copy-email.js'),
  button: () => import('./components/button.js'),
  'next-link': () => import('./components/next-menu.js'),
  'section-index': () => import('./components/section-index.js'),
  marquee: () => import('./components/marquee.js'),
  'logo-row': () => import('./components/logo-row.js'),
  toolkit: () => import('./components/toolkit.js'),
  projects: () => import('./components/projects.js'),
  faq: () => import('./components/faq.js'),
  compare: () => import('./components/compare.js'),
  testimonials: () => import('./components/testimonials.js'),
  'loop-video': () => import('./components/loop-video.js'),
  'selected-work': () => import('./components/selected-work.js'),
  showcase: () => import('./components/showcase.js'),
  flip: () => import('./components/flip.js'),
  covers: () => import('./components/covers.js'),
  album: () => import('./components/album.js'),
  book: () => import('./components/book.js'),
  game: () => import('./components/game.js'),
  'truth-card': () => import('./components/truth-card.js'),
  helix: () => import('./components/helix.js'),
  'buddy-card': () => import('./components/buddy-card.js'),
};

for (const [name, load] of Object.entries(COMPONENTS)) {
  const found = document.querySelectorAll(`[data-c="${name}"]`);
  if (found.length) load().then(({ mount }) => found.forEach((el) => mount(el)));
}

// Phone, tablet and desktop each have their own Playground section; the nav link goes to whichever one is showing.
const playgrounds = [...document.querySelectorAll('[data-playground]')];
if (playgrounds.length) {
  const place = () => {
    const id = 'new-home-playground', to = playgrounds.find((s) => s.offsetWidth);
    if (!to || to.id === id) return false;
    playgrounds.forEach((s) => { if (s.id === id) s.removeAttribute('id'); });
    to.id = id;
    return true;
  };
  if (place() && location.hash === '#new-home-playground') document.getElementById('new-home-playground').scrollIntoView();
  addEventListener('resize', place);
}

// A section that holds still under the next one needs to know its own height, so it stops at its end and not its start.
document.querySelectorAll('[data-layer~="hold"]').forEach((el) => {
  new ResizeObserver(() => el.style.setProperty('--own', `${el.offsetHeight}px`)).observe(el, { box: 'border-box' });
});
