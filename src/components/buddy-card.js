import { depthScan } from './depth-scan.js';

/** Buddy's trading card: grows on hover, the text lifts off, and the photo drifts against the pointer. */
export function mount(card) {
  const wrap = card.querySelector('[data-framer-name="Content Wrap"]');
  const text = card.querySelector('.framer-1cbatoo');
  const photo = card.querySelector('[data-parallaxfloating]');
  wrap.style.transition = text.style.transition = 'transform .45s cubic-bezier(.3,1.2,.5,1)';
  photo.style.transition = 'transform .2s ease-out';
  depthScan(card.querySelector('canvas'), photo);
  const set = (on) => {
    card.classList.toggle('hover', on);
    wrap.style.transform = on ? 'scale(1.05)' : 'none';
    text.style.transform = `translateZ(${on ? 45 : 20}px)`;
    if (!on) photo.style.transform = 'none';
  };
  card.addEventListener('pointerenter', () => set(true));
  card.addEventListener('pointerleave', () => set(false));
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    photo.style.transform = `translate(${(r.x + r.width / 2 - e.clientX) * 0.0208}px, ${(r.y + r.height / 2 - e.clientY) * 0.0336}px)`;
  });
}
