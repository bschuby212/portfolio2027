import '@fontsource-variable/geist';
import '@fontsource/instrument-serif';
import './style.css';
import './nav/nav.js';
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
