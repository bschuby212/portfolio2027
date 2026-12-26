import '@fontsource-variable/geist';
import '@fontsource/instrument-serif';
import './style.css';
import './nav/nav.js';
import './modules/transition.js';
import { mountTornado } from './helix/tornado';

// The tornado sets its own height, so it goes first: everything after it measures the page.
const tornado = document.querySelector<HTMLElement>('[data-tornado]');
if (tornado) mountTornado(tornado);

import('./modules/sidework.js');
import('./modules/walls.js');
import('./modules/sheets.js');
import('./modules/portrait.js');
import('./modules/ink.js');

// Hero scene plays once; reduced motion keeps the still.
const desk = document.querySelector<HTMLVideoElement>('.hero video');
if (desk && !matchMedia('(prefers-reduced-motion: reduce)').matches) desk.play().catch(() => {});

document.querySelector<HTMLButtonElement>('[data-copy-email]')?.addEventListener('click', async (e) => {
  const b = e.currentTarget as HTMLButtonElement;
  try { await navigator.clipboard.writeText(b.dataset.copyEmail!); b.textContent = 'Copied'; } catch { b.textContent = b.dataset.copyEmail!; }
  setTimeout(() => { b.textContent = 'Copy email'; }, 2400);
});

// Reduced motion: looping videos become stills with controls.
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll<HTMLVideoElement>('video[loop]').forEach((v) => { v.autoplay = false; v.pause(); v.controls = true; });
}

// Buddy's trading card tips toward the pointer.
document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((box) => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const set = (x: number, y: number) => { box.style.setProperty('--ry', `${x * 26}deg`); box.style.setProperty('--rx', `${-y * 20}deg`); };
  box.addEventListener('pointermove', (e) => { const r = box.getBoundingClientRect(); set((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5); });
  box.addEventListener('pointerleave', () => set(0, 0));
});
