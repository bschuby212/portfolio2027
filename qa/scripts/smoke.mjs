/* The quick check to run after any change (under a minute): npm test, from qa/. Exits with 1 when something is broken.
   Every page at phone, tablet and desktop width: loads, no script errors, nothing broken, no sideways scroll, no invisible
   blocks, one h1, one main, its own title. Then every internal link and anchor, and the controls people rely on. */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { chromium, EMBEDS, ROUTES, ROOT, path, pool, settle } from './lib.mjs';
if (!existsSync(`${ROOT}/dist/index.html`)) { console.log('Build the site first: npm run build'); process.exit(1); }
const PORT = 5390, BASE = `http://localhost:${PORT}`;
const server = spawn('node', [`${ROOT}/qa/scripts/serve.mjs`, PORT, `${ROOT}/dist`], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 700));
const browser = await chromium.launch(), bad = [], titles = {}, links = new Set(), ids = {};
const fail = (where, what) => bad.push(`${where}: ${what}`);
let checks = 0;
const open = async (route, width, options = {}) => {
  const context = await browser.newContext({ viewport: { width, height: 900 }, ...options }), page = await context.newPage();
  page.on('pageerror', (e) => fail(`${route}@${width}`, `script error: ${e.message}`));
  page.on('response', (r) => { if (r.url().startsWith(BASE) && r.status() >= 400 && !r.url().includes('/api/')) fail(`${route}@${width}`, `${r.status()} ${r.url().replace(BASE, '')}`); });
  await page.goto(BASE + path(route), { waitUntil: 'load' });
  return { page, context };
};
await pool(ROUTES.flatMap((r) => (EMBEDS.includes(r) ? [1440] : [390, 1000, 1440]).map((w) => [r, w])), 4, async ([route, width]) => {
  const { page, context } = await open(route, width); checks++;
  await settle(page, { step: 1, wait: 40 }); await page.waitForTimeout(500);
  const m = await page.evaluate(() => {
    const shown = (e) => e.checkVisibility({ visibilityProperty: true }) && e.getClientRects().length;
    return { over: document.documentElement.scrollWidth - innerWidth, title: document.title, description: document.querySelector('meta[name=description]')?.content || '', main: document.querySelectorAll('main').length,
      h1: [...document.querySelectorAll('h1')].filter(shown).length, broken: [...document.images].filter((i) => shown(i) && i.complete && !i.naturalWidth).map((i) => i.src.split('/').pop()),
      blank: [...document.querySelectorAll('[data-appear],[data-appear-inview]')].filter((e) => shown(e) && +getComputedStyle(e).opacity < 0.9).length,
      ids: [...document.querySelectorAll('[id]')].filter(shown).map((e) => e.id), all: [...document.querySelectorAll('[id]')].map((e) => e.id), links: [...document.querySelectorAll('a[href]')].filter(shown).map((a) => a.getAttribute('href')) };
  });
  const at = `${route}@${width}`;
  if (m.over > 0) fail(at, `${m.over}px of sideways scroll`);
  if (m.main !== 1) fail(at, `${m.main} main elements`);
  if (m.h1 !== 1) fail(at, `${m.h1} main headings`);
  if (m.broken.length) fail(at, `broken pictures ${m.broken}`);
  if (m.blank) fail(at, `${m.blank} blocks stay invisible`);
  if (m.description.length < 50) fail(at, 'no real description');
  const twice = m.all.filter((x, i) => m.all.indexOf(x) !== i); if (twice.length) fail(at, `ids used twice: ${[...new Set(twice)]}`);
  titles[m.title] ||= new Set(); titles[m.title].add(route);
  (ids[path(route)] ||= new Set()); m.all.forEach((x) => ids[path(route)].add(x));
  m.links.filter((h) => h.startsWith('/') || h.startsWith('#')).forEach((h) => links.add(`${h.startsWith('#') ? path(route) : ''}${h} from ${at}`));
  await context.close();
});
Object.entries(titles).forEach(([t, r]) => { if (r.size > 1) fail([...r].join(', '), `share the title “${t}”`); });
for (const l of links) { const [href, from] = l.split(' from '), [p, hash] = decodeURIComponent(href).split('#'); checks++;
  const r = await fetch(BASE + (p || '/'), { method: 'HEAD' }); if (r.status !== 200) fail(from, `${href} answers ${r.status}`);
  if (hash && ids[p || '/'] && !ids[p || '/'].has(hash)) fail(from, `${href} points at nothing`); }
const use = async (name, route, width, options, run) => { checks++; const { page, context } = await open(route, width, options); await page.waitForTimeout(600); try { const why = await run(page); if (why) fail(name, why); } catch (e) { fail(name, e.message.split('\n')[0]); } await context.close(); };
const vis = (page, s) => page.locator(`${s}:visible`).first();
await Promise.all([
  use('Phone menu', 'index', 390, { hasTouch: true, isMobile: true }, async (p) => { const b = vis(p, '[data-c="mobile-menu"]'); await b.tap(); await p.waitForTimeout(500); if (!await p.locator('.mobile-menu').count()) return 'does not open'; await b.tap(); await p.waitForTimeout(400); return await p.locator('.mobile-menu').count() ? 'the X does not close it' : ''; }),
  use('Next menu', 'altrionconnect', 1440, {}, async (p) => { const b = vis(p, '[data-c="next-link"]'); await b.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(400); if (!await p.evaluate(() => !!document.activeElement.closest('.next-menu'))) return 'does not open from the keyboard'; await p.keyboard.press('Escape'); await p.waitForTimeout(400); return await p.locator('.next-menu').count() ? 'Escape does not close it' : ''; }),
  use('FAQ', 'index', 1440, {}, async (p) => { const b = vis(p, '[data-c="faq"] button'); await b.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(500); return await b.getAttribute('aria-expanded') === 'true' ? '' : 'does not open from the keyboard'; }),
  use('Selected Work', 'index', 1440, {}, async (p) => { const i = vis(p, '.work-item'); await i.scrollIntoViewIfNeeded(); await i.locator('.work-arrows button').last().click(); await p.waitForTimeout(1200); return await i.locator('.work-shots').evaluate((e) => e.scrollLeft) > 100 ? '' : 'arrows do not move the row'; }),
  use('Testimonials', 'vbss-2026', 1440, {}, async (p) => { await vis(p, '[aria-label*="Matt"]').click(); await p.waitForTimeout(400); return /Matt/.test(await vis(p, '[data-c="testimonials"]').innerText()) ? '' : 'do not switch'; }),
  use('Old address', 'index', 1440, {}, async (p) => { await p.goto(`${BASE}/glpyh`); return p.url().endsWith('/glyph') ? '' : '/glpyh does not go to /glyph'; }),
]);
await browser.close(); server.kill();
console.log(bad.length ? `${bad.length} problems in ${checks} checks:\n  ${[...new Set(bad)].join('\n  ')}` : `All ${checks} checks pass.`);
process.exit(bad.length ? 1 : 0);
