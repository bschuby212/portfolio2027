/* Which font is really on screen? Asks the browser what it drew each piece of text with, including open menus,
   and checks that the rolling letters in the nav are not cut off at the bottom. */
import { chromium, BASE, CONTENT, path, pool, settle } from './lib.mjs';
import { recorder, slug } from './record.mjs';
const out = recorder('type', 'Chromium: fonts used for drawing, per element');
const ON_PURPOSE = /^"?(Georgia|Arial)\b/;   // the quote marks on Home, the lettering on the licence plates
const browser = await chromium.launch();
await pool([...CONTENT, '404'].flatMap((r) => [1440, 1000, 390].map((w) => [r, w])), 4, async ([route, width]) => {
  const page = await browser.newPage({ viewport: { width, height: 900 } }); await page.goto(BASE + path(route)); await page.waitForTimeout(500);
  for (const s of ['[data-c="section-index"]:visible nav > *', '[data-c="mobile-menu"]:visible']) if (await page.locator(s).count()) await page.locator(s).first().click();
  await page.waitForTimeout(350); const c = await page.context().newCDPSession(page); await c.send('DOM.enable'); await c.send('CSS.enable');
  const about = await page.evaluate(() => { let n = 0; const o = []; for (const e of document.querySelectorAll('body *')) if (e.getClientRects().length && [...e.childNodes].some((x) => x.nodeType === 3 && x.textContent.trim())) { e.dataset.ff = n++; o.push([e.innerText.trim().slice(0, 24), getComputedStyle(e).fontFamily]); } return o; });
  const { root } = await c.send('DOM.getDocument', { depth: 0 }), { nodeIds } = await c.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-ff]' }); const bad = new Set();
  for (const [i, nodeId] of nodeIds.entries()) { const { fonts } = await c.send('CSS.getPlatformFontsForNode', { nodeId }); for (const f of fonts) if (!f.isCustomFont && !ON_PURPOSE.test(about[i][1])) bad.add(`“${about[i][0]}” in ${f.familyName}`); }
  const base = { category: 'Visual design', route: path(route), viewport: `${width}×900`, browser: 'Chromium' };
  out.add({ ...base, id: `TYPE-FONT-${slug(route)}-${width}`, component: 'Text', requirement: 'All text is drawn in the site’s own fonts, open menus included', status: !bad.size, finding: `${nodeIds.length} pieces of text. ${[...bad].slice(0, 5).join(', ')}` });
  const showing = await page.evaluate(() => [...document.querySelectorAll('[hidden]')].filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.dataset.framerName || e.className));
  out.add({ ...base, id: `TYPE-HIDDEN-${slug(route)}-${width}`, component: 'Hidden parts', requirement: 'Nothing that is marked hidden is displayed', status: !showing.length, finding: showing.join(', ') });
  const cut = await page.evaluate(() => [...document.querySelectorAll('.pn-slot-char')].filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).fontSize)));
  if (cut.length) out.add({ ...base, id: `TYPE-TAILS-${slug(route)}-${width}`, component: 'Top nav', requirement: 'The letter boxes are tall enough for y, g and p', status: Math.min(...cut) >= 1.2, finding: `Letter box ${Math.min(...cut).toFixed(2)} times the font size` });
  await page.close();
});
// text cut off by the box around it, at every common width; word by word, so an invisible space at a line end does not count. Cards on the Playground canvas run off the edge by design
await pool(CONTENT.flatMap((r) => [320, 360, 390, 430, 600, 768, 820, 1000, 1024, 1199, 1200, 1280, 1366, 1440, 1920].map((w) => [r, w])), 4, async ([route, width]) => {
  const page = await browser.newPage({ viewport: { width, height: 900 } }); await page.goto(BASE + path(route)); await page.waitForTimeout(300); await settle(page, { step: 1, wait: 25 });
  const cut = await page.evaluate(() => { const o = new Set(), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (walk.nextNode()) {
    const n = walk.currentNode, t = n.data, e = n.parentElement; if (!t.trim() || e.closest('.sr-only,.skip-link,.mp,.pn-link,[data-c="playground"],[aria-hidden="true"],script,style') || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    for (let a = e; a !== document.body; a = a.parentElement) { if (!/(clip|hidden|auto|scroll)/.test(getComputedStyle(a).overflowX)) continue; if (a.scrollWidth > innerWidth * 2) break;   // a drifting row
      const c = a.getBoundingClientRect(), g = document.createRange(); let by = 0;
      for (const m of t.matchAll(/\S+/g)) { g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); for (const q of g.getClientRects()) by = Math.max(by, c.left - q.left, q.right - c.right); }
      if (by > 1.5) { o.add(`“${t.trim().slice(0, 34)}” ${Math.round(by)}px`); break; } } } return [...o]; });
  out.add({ category: 'Responsive design', route: path(route), viewport: `${width}×900`, browser: 'Chromium', id: `TYPE-CUT-${slug(route)}-${width}`, component: 'Text', requirement: 'No text is cut off by the box around it', status: !cut.length, finding: cut.join(', ') });
  await page.close();
});
await browser.close();
out.save().filter((r) => r.status === 'FAIL').forEach((r) => console.log(r.id, '–', r.finding));
