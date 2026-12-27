/* Pictures of components in use: open menus, hover, focus, answers, sliders.  BASE=… node states.mjs <out folder> [scale] */
import { mkdirSync } from 'node:fs';
import { chromium, devices, BASE, pool } from './lib.mjs';
const [out, scale = '1'] = process.argv.slice(2); if (!process.env.BASE) throw new Error('Set BASE, so it is clear which build these pictures show'); mkdirSync(out, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const show = async (l) => { await l.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await wait(500); };
const NEXT = '[data-c="next-link"]:visible', INDEX = '[data-c="section-index"]:visible nav > *', FACE = '[data-c="testimonials"]:visible [aria-label*="Waseem"]';
const S = [
  ['nav-hover', 'index', 'd', async (p) => { await p.locator('.pn-link').nth(1).hover(); }],
  ['nav-focus', 'index', 'd', async (p) => { await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); }],
  ['skip-link', 'index', 'd', async (p) => { await p.keyboard.press('Tab'); }],
  ['music-open', 'index', 'd', async (p) => { await p.locator('.mp [aria-label="Expand music player"]').click(); await wait(600); }],
  ['email-copied', 'index', 'd', async (p) => { await p.locator('.pn-email-btn').click(); }],
  ['project-hover', 'index', 'd', async (p) => { const a = p.locator('.work-item .go').first(); await show(a); await a.hover(); }],
  ['project-focus', 'index', 'd', async (p) => { const a = p.locator('.work-item .go').first(); await show(a); await p.keyboard.press('Tab'); await a.focus(); }],
  ['toolkit-third', 'index', 'd', async (p) => { const b = p.locator('[data-c="toolkit"] nav button').nth(2); await show(b); await b.click(); await wait(900); }],
  ['faq-open', 'index', 'd', async (p) => { const q = p.locator('.framer-Wsd83:visible h3').first(); await show(q); await q.click(); }],
  ['menu-phone', 'index', 'p', async (p) => { await p.locator('[data-c="mobile-menu"]:visible').tap(); }],
  ['menu-phone-about', 'about', 'p', async (p) => { await p.locator('[data-c="mobile-menu"]:visible').tap(); }],
  ['faq-open-phone', 'index', 'p', async (p) => { const q = p.locator('.framer-Wsd83:visible h3').first(); await show(q); await q.tap(); }],
  ['next-open', 'vbss-2026', 'd', async (p) => { await p.locator(NEXT).first().click(); }],
  ['next-open-phone', 'vbss-2026', 'p', async (p) => { await p.locator(NEXT).first().tap(); }],
  ['index-open', 'healthy-mind-map', 'd', async (p) => { await p.locator(INDEX).first().click(); }],
  ['index-open-phone', 'healthy-mind-map', 'p', async (p) => { await p.locator(INDEX).first().tap(); }],
  ['quote-third', 'vbss-2026', 'd', async (p) => { const b = p.locator(FACE).first(); await show(b); await b.click(); }],
  ['compare-dragged', 'altrionconnect', 'd', async (p) => { const g = p.locator('.compare-range:visible').first(); await show(g); await g.focus(); for (let i = 0; i < 15; i++) await p.keyboard.press('ArrowRight'); }],
  ['album-open', 'about', 'd', async (p) => { const a = p.locator('[data-c="album"] > *').first(); await show(a); await a.click(); await wait(900); }],
  ['book-open', 'about', 'd', async (p) => { const b = p.locator('[data-framer-name^="Book "]:visible').nth(3); await show(b); await b.hover(); }],
  ['game-open', 'about', 'd', async (p) => { const g = p.locator('[data-c="game"]').nth(3); await show(g.locator(':scope > *').first()); await g.locator('xpath=../..').hover(); }],
  ['truth-answer', 'about', 'd', async (p) => { const c = p.locator('[data-c="truth-card"]').last(); await show(c); await c.locator('xpath=..').hover(); await wait(1200); }],
  ['buddy-hover', 'buddy', 'd', async (p) => { const c = p.locator('[data-c="buddy-card"]'); await show(c); await c.hover(); }],
  ['playground-focus', 'playground', 'd', async (p) => { await wait(400); for (let i = 0; i < 9; i++) await p.keyboard.press('Tab'); await wait(700); }],
];
const browser = await chromium.launch();
await pool(S, 3, async ([name, route, v, act]) => {
  const c = await browser.newContext(v === 'p' ? devices['iPhone 13'] : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: +scale, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await c.newPage(); p.setDefaultTimeout(6000);
  try { await p.goto(BASE + (route === 'index' ? '/' : `/${route}`)); await wait(700); await act(p); await wait(650); await p.screenshot({ path: `${out}/${name}.jpg`, quality: 82 }); } catch (e) { console.log(name, 'FAILED', e.message.split('\n')[0]); }
  await c.close();
});
await browser.close(); console.log(`${S.length} states`);
