/* Shared by every QA script: the routes, a prepared browser page and a small worker pool. */
import { createRequire } from 'node:module';
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
const require = createRequire(import.meta.url);
export const { chromium, devices } = require('playwright');
export const ROOT = resolve(import.meta.dirname, '../..');
export const BASE = process.env.BASE || 'http://localhost:5301';

/** /inspect shows the same tool as /glyph (the live site had both), so it points search engines there. */
export const SAME_AS = { inspect: 'glyph' };
export const EMBEDS = ['blossom-full', 'saturday-design-system-full', 'promentor', 'digital-bookshelf', 'retrotv', 'invoicegenerator', 'glyph', 'inspect', 'uirate', 'inspo', 'commands'];
export const ROUTES = readdirSync(`${ROOT}/pages`).filter((f) => f.endsWith('.html')).map((f) => f.replace('.html', '')).filter((r) => r !== '404');
export const CONTENT = ROUTES.filter((r) => !EMBEDS.includes(r));
export const path = (r) => (r === 'index' ? '/' : `/${r}`);

/** Things this machine's network refuses. They say nothing about the site, so they are reported apart from real failures. */
export const outside = (url) => !url.startsWith(BASE) && !url.startsWith('data:') && !url.startsWith('blob:');

export async function pool(items, size, work) {
  const queue = [...items.entries()], out = [];
  await Promise.all(Array.from({ length: size }, async () => { for (let n; (n = queue.shift());) out[n[0]] = await work(n[1], n[0]); }));
  return out;
}

/** Scrolls the page end to end so lazy images load and entrance animations play, then goes back up. */
export async function settle(page, { step = 0.8, wait = 60 } = {}) {
  await page.evaluate(async ({ step, wait }) => {
    const pause = (ms) => new Promise((r) => setTimeout(r, ms));
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * step) { scrollTo({ top: y, behavior: 'instant' }); await pause(wait);
      const late = [...document.images].filter((i) => { if (i.complete) return false; const r = i.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; });
      if (late.length) await Promise.race([Promise.all(late.map((i) => new Promise((r) => { i.onload = i.onerror = r; }))), pause(2500)]); }
    scrollTo({ top: 0, behavior: 'instant' });
    await Promise.race([Promise.all([...document.images].filter((i) => !i.complete && i.getClientRects().length && i.loading !== 'lazy').map((i) => new Promise((r) => { i.onload = i.onerror = r; }))), pause(4000)]);
    await document.fonts.ready;
    await pause(300);
  }, { step, wait });
}
