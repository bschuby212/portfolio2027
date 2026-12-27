/* Every picture on every page: is it there, is it sharp enough for the screen, is its shape right, is it described?
   Reads the real pixel size of the file the browser picked, because naturalWidth is adjusted when srcset is used. */
import { createRequire } from 'node:module';
import { chromium, CONTENT, BASE, ROOT, path, pool, settle } from './lib.mjs';
import { recorder, slug } from './record.mjs';
import { writeFileSync, statSync, existsSync } from 'node:fs';
const out = recorder('assets', 'Chromium: real file size against drawn size');
const VIEWS = [['desktop', 1440, 900, 2], ['large', 1920, 1080, 1], ['phone', 390, 844, 3]];
const browser = await chromium.launch();
const seen = new Map(), files = new Map();
await pool(CONTENT.flatMap((r) => VIEWS.map((v) => [r, v])), 4, async ([route, [name, width, height, dpr]]) => {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr, isMobile: name === 'phone', hasTouch: name === 'phone' });
  const page = await context.newPage();
  await page.goto(BASE + path(route), { waitUntil: 'load' });
  await settle(page, { step: 0.9, wait: 70 });
  await page.waitForTimeout(500);
  const rows = await page.evaluate(async () => {
    const list = [];
    for (const i of document.images) {
      if (!i.checkVisibility({ visibilityProperty: true }) || !i.offsetWidth) continue;
      const src = i.currentSrc || i.src, real = new Image();
      if (!src || src.startsWith('data:')) continue;
      real.src = src; try { await real.decode(); } catch { /* reported as broken */ }
      const fit = getComputedStyle(i).objectFit, w = i.offsetWidth, h = i.offsetHeight, rw = real.naturalWidth, rh = real.naturalHeight;
      const scale = !rw ? 0 : fit === 'cover' ? Math.max(w / rw, h / rh) : fit === 'contain' ? Math.min(w / rw, h / rh) : w / rw;
      let area = ''; for (let p = i; p && !area; p = p.parentElement) area = p.dataset?.framerName || p.id || p.dataset?.c || '';
      list.push({ src: new URL(src).pathname, w, h, rw, rh, scale, fit, loading: i.loading, alt: i.alt, hidden: !!i.closest('[aria-hidden="true"]'), srcset: i.srcset ? i.srcset.split(',').length : 0, sized: !!(i.getAttribute('width') && i.getAttribute('height')), area: area.slice(0, 40), top: Math.round(i.getBoundingClientRect().top + scrollY) });
    }
    return list;
  });
  for (const r of rows) {
    const key = `${route}|${name}|${r.src}`;
    if (!seen.has(key) || seen.get(key).w < r.w) seen.set(key, { ...r, route, view: name, dpr });
    if (!files.has(r.src)) files.set(r.src, { file: r.src, pixels: `${r.rw}×${r.rh}`, kb: existsSync(`${ROOT}/public${r.src}`) ? Math.round(statSync(`${ROOT}/public${r.src}`).size / 1024) : null, format: r.src.split('.').pop(), shape: +(r.rw / r.rh).toFixed(3), uses: [] });
    files.get(r.src).uses.push({ route, view: name, drawn: `${r.w}×${r.h}`, screen: `${dpr}x`, area: r.area, loading: r.loading, variants: r.srcset, alt: r.alt, decorative: r.hidden });
  }
  await context.close();
});
await browser.close();
const N = new Map();
for (const r of seen.values()) {
  const base = `${slug(r.route)}-IMG-${slug(r.src.replace(/^\/img\//, '').replace(/\.\w+$/, '').replace(/-(1024|1600|3840)$/, ''))}-${slug(r.view)}`;
  if (N.has(base)) continue; N.set(base, 1);
  const density = r.scale ? 1 / r.scale : 0, need = Math.min(r.dpr, 2), vector = r.src.endsWith('.svg');
  const add = (key, requirement, status, finding) => out.add({ id: `${base}-${key}`, category: 'Images and assets', route: path(r.route), component: r.src, viewport: { width: { desktop: 1440, large: 1920, phone: 390 }[r.view], density: r.dpr }, browser: 'Chromium', requirement, status, finding });
  add('SHARP', `At least ${need * 0.9} file pixels per CSS pixel`, vector || density >= need * 0.9, vector ? 'Vector' : `${r.rw}×${r.rh} drawn at ${r.w}×${r.h} (${r.fit}): ${density.toFixed(2)}x on a ${r.dpr}x screen`);
  add('LOADS', 'File loads and is not distorted', !!r.rw && !(r.fit === 'fill' && r.w > 8 && Math.abs(r.w / r.h / (r.rw / r.rh) - 1) > 0.03), r.rw ? `Shape ${(r.w / r.h).toFixed(2)} from ${(r.rw / r.rh).toFixed(2)}` : 'Did not load');
}
writeFileSync(`${ROOT}/qa/data/asset-inventory.json`, JSON.stringify([...files.values()].sort((a, b) => a.file.localeCompare(b.file)), null, 1));
const all = out.save();
console.log(files.size, 'files in use');
const soft = {}; all.filter((r) => r.status === 'FAIL').forEach((r) => (soft[r.component] ||= []).push(`${r.route} ${r.finding}`));
Object.entries(soft).forEach(([k, v]) => console.log(k, v.length, '|', v.slice(0, 2).join(' | ')));
