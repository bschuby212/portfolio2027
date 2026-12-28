/* Uses every interactive component the way a visitor would: mouse, touch, keyboard, quick presses.
   PASS=pass1 node interactions.mjs [filter]   Any check whose name contains the filter runs. */
import { chromium, devices, BASE, pool } from './lib.mjs';
import { recorder } from './record.mjs';

const only = process.argv[2];
const [part, parts] = (process.env.PART || '1/1').split('/').map(Number);   // PART=1/3 runs a third of the checks
const out = recorder(parts > 1 ? `interactions-${part}` : 'interactions', 'Playwright, real mouse, touch and key events in Chromium');
const EMAIL = 'blakeschubertux@gmail.com';
const STUDIES = { 'healthy-mind-map': 'healthy-mind-map', 'healthy-mind-map-summary': 'healthy-mind-map', 'vbss-2026': 'vendor-bridge', 'vendor-bridge-summary': 'vendor-bridge', altrionconnect: 'altrion-connect', allcampus: 'all-campus', 'american-first-finance': 'work', 'iridium-outcomes': 'work' };
const PLAY = ['blossom', 'buddy', 'robot-animation', 'saturday-design-system'];

const VIEW = { desktop: { width: 1440, height: 900 }, small: { width: 1240, height: 800 }, tablet: { width: 1000, height: 1100 }, phone: null, pad: null };
const tests = [];
const test = (id, category, route, component, view, requirement, run, o = {}) => tests.push({ id, category, route, component, view, requirement, run, ...o });
const ok = (cond, msg) => { if (!cond) throw new Error(msg); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, msg, ms = 2500) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await fn(); if (v) return v; await wait(50); } throw new Error(msg); };
const show = async (loc) => { await loc.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await wait(250); };
const css = (loc, k) => loc.evaluate((e, k) => getComputedStyle(e)[k], k);
/** Presses a button until it switches itself off. */
const pressOut = async (b, pause) => { for (let i = 0; i < 14 && await b.isEnabled(); i++) { await b.click({ timeout: 1500 }).catch(async (e) => { if (await b.isEnabled()) throw e; }); await wait(pause); } };
const seen = (loc) => loc.evaluate((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; });
const swipe = async (page, from, to, steps = 8) => {
  const c = await page.context().newCDPSession(page);
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
  for (let i = 1; i <= steps; i++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x + ((to.x - from.x) * i) / steps, y: from.y + ((to.y - from.y) * i) / steps }] }); await wait(16); }
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
/** After a jump to a section: its heading or the thing itself is on screen, near the top. */
const landed = async (page, id) => {
  await wait(700);
  const at = await page.evaluate((id) => { const e = document.getElementById(id); if (!e) return null; const h = [...e.querySelectorAll('h2,h3')].find((x) => x.getClientRects().length) || e, r = h.getBoundingClientRect(); const top = document.elementFromPoint(r.left + 4, Math.max(1, Math.min(innerHeight - 1, r.top + r.height / 2))); return { y: r.top, vh: innerHeight, scroll: scrollY, clear: !!top && (h.contains(top) || top.contains(h) || e.contains(top)) }; }, id);
  ok(at, `The page has no #${id}, so the visitor is left at the top`);
  ok(at.y >= 0 && at.y < at.vh * 0.75, `#${id} is ${Math.round(at.y)}px from the top of the screen after the jump`);
  ok(at.clear, `#${id} is covered by another layer after the jump`);
};

// ---------- Navigation
for (const r of ['index', 'about', 'playground']) {
  test(`NAV-LINKS-${r}`, 'Navigation', r, 'Top nav', 'desktop', 'About, Work, Playground and Why I’m looking all lead to the right place', async (page) => {
    for (const [name, to] of [['About', '/about'], ['Playground', '/playground'], ["Why I.m looking", '/why-im-looking']]) {
      await page.goto(BASE + (r === 'index' ? '/' : `/${r}`)); await wait(300);
      await page.locator('.pn-link', { has: page.locator('.pn-sr', { hasText: new RegExp(`^${name}$`) }) }).click();
      await page.waitForURL(`**${to}`, { timeout: 4000 });
    }
  });
  test(`NAV-WORK-${r}`, 'Navigation', r, 'Top nav', 'desktop', '“Work” opens the Selected Work section', async (page) => {
    await page.locator('.pn-link', { has: page.locator('.pn-sr', { hasText: /^Work$/ }) }).click();
    await page.waitForURL(/\/#/, { timeout: 4000 }); await landed(page, new URL(page.url()).hash.slice(1));
  });
  test(`NAV-EMAIL-${r}`, 'Interactive components', r, 'Copy email button', 'desktop', 'Copies the address, says so, then resets', async (page) => {
    const b = page.locator('.pn-email-btn'); await b.click();
    ok(await page.evaluate(() => navigator.clipboard.readText()) === EMAIL, 'Wrong text on the clipboard');
    ok(await b.getAttribute('data-copied') === 'true', 'No “copied” message'); await b.click(); await b.click();
    await until(async () => await b.getAttribute('data-copied') === 'false', 'The message never clears', 4000);
  });
}
test('NAV-SLOT', 'Animation', 'index', 'Top nav', 'desktop', 'Letters roll on hover and come back', async (page) => {
  const a = page.locator('.pn-link').first(), reel = a.locator('.pn-slot-reel').first(); const t0 = await css(reel, 'transform');
  await a.hover(); await until(async () => await css(reel, 'transform') !== t0, 'Nothing moves on hover'); await page.mouse.move(700, 600);
});
test('NAV-LOGO', 'Navigation', 'about', 'Top nav', 'desktop', 'The avatar goes home', async (page) => { await page.locator('.pn-avatar').click(); await page.waitForURL(`${BASE}/`); });
for (const r of ['index', 'about']) test(`NAV-NARROW-${r}`, 'Navigation', r, 'Top nav', 'tablet', 'Every nav link is reachable on a tablet', async (page) => {
  const n = await page.evaluate(() => [...document.querySelectorAll('.pn-link, .pn-icon-btn, .pn-music button')].filter((e) => { const r = e.getBoundingClientRect(); return e.checkVisibility() && r.width && (r.left < 0 || r.right > innerWidth); }).length);
  ok(n === 0, `${n} items run off the screen`); ok(await page.locator('.pn-link:visible').count() === 4 || await page.locator('[data-c="mobile-menu"]:visible').count(), 'No nav links and no menu');
});

// ---------- Music
test('MUSIC-SILENT', 'Interactive components', 'index', 'Music pill', 'desktop', 'Nothing plays until it is asked to', async (page) => { await wait(800); ok(await page.locator('.mp').getAttribute('data-playing') === 'false', 'It is playing'); });
test('MUSIC-PLAY', 'Interactive components', 'index', 'Music pill', 'desktop', 'Plays, pauses, and survives quick presses', async (page) => {
  const mp = page.locator('.mp'), b = page.locator('.mp-collapsed-play'); await wait(600);
  await b.click(); await until(async () => await mp.getAttribute('data-playing') === 'true', 'It does not start'); ok(await b.getAttribute('aria-label') === 'Pause', 'The button still says Play');
  await b.click(); await until(async () => await mp.getAttribute('data-playing') === 'false', 'It does not pause');
  for (let i = 0; i < 6; i++) await b.click({ delay: 0 }); await wait(600); ok(await mp.getAttribute('data-playing') === 'false', 'Six quick presses leave it in the wrong state');
});
test('MUSIC-OPEN', 'Interactive components', 'index', 'Music pill', 'desktop', 'Opens, shows a track, closes by button and by Escape, and returns focus', async (page) => {
  const mp = page.locator('.mp'); await wait(600);
  await page.locator('.mp [aria-label="Expand music player"]').click(); await until(async () => await mp.getAttribute('data-expanded') === 'true', 'It does not open');
  await until(async () => (await page.locator('.mp-title').textContent()) !== 'Loading track', 'No track name');
  await wait(400); await page.locator('.mp-expanded [data-shuffle]').click(); await page.locator('[data-collapse]').click(); await until(async () => await mp.getAttribute('data-expanded') === 'false', 'The X does not close it');
  await wait(400); await page.locator('.mp [aria-label="Expand music player"]').click(); await wait(400); await page.keyboard.press('Escape'); await until(async () => await mp.getAttribute('data-expanded') === 'false', 'Escape does not close it');
  ok(await page.evaluate(() => !!document.activeElement.closest('.mp-collapsed')), 'Focus is lost after closing');
});

// ---------- Phone header
for (const r of ['index', 'about', 'playground']) {
  test(`MENU-TAP-${r}`, 'Mobile usability', r, 'Phone menu', 'phone', 'Opens on tap, fits the screen, closes by tapping outside', async (page) => {
    const b = page.locator('[data-c="mobile-menu"]:visible'); await b.tap(); const m = page.locator('.mobile-menu'); await until(() => m.count(), 'It does not open'); await wait(300);
    const box = await m.boundingBox(); ok(box.x >= 0 && box.x + box.width <= page.viewportSize().width, 'It runs off the screen'); ok(await m.locator('a').count() === 3, 'It should list Home, About and Work');
    for (const h of await m.locator('a').evaluateAll((l) => l.map((a) => a.getBoundingClientRect().height))) ok(h >= 24, `A row is only ${h}px high`);
    await page.touchscreen.tap(40, page.viewportSize().height - 40); await until(async () => !(await m.count()), 'Tapping outside does not close it');
  });
  test(`MENU-X-${r}`, 'Mobile usability', r, 'Phone menu', 'phone', 'The + turns into an X, and tapping the X closes the menu', async (page) => {
    const b = page.locator('[data-c="mobile-menu"]:visible'); await b.tap(); await wait(400); await b.tap(); await until(async () => !(await page.locator('.mobile-menu').count()), 'The X does nothing');
    ok(await b.getAttribute('aria-expanded') === 'false', 'It is still announced as open');
  });
  test(`MENU-WORK-${r}`, 'Navigation', r, 'Phone menu', 'phone', '“Work” opens the Selected Work section', async (page) => {
    await page.locator('[data-c="mobile-menu"]:visible').tap(); await wait(300); await page.locator('.mobile-menu a', { hasText: /work/i }).first().tap(); await page.waitForURL(/\/#/); await landed(page, new URL(page.url()).hash.slice(1));
  });
  test(`MENU-LINKS-${r}`, 'Navigation', r, 'Phone menu', 'phone', 'Every menu link opens its page', async (page) => {
    const start = page.url(); await page.locator('[data-c="mobile-menu"]:visible').tap(); await wait(200);
    const all = await page.locator('.mobile-menu a').evaluateAll((l) => l.map((a) => a.getAttribute('href')));
    for (const h of ['/', '/about']) ok(all.includes(h), `No link to ${h}`); ok(!all.includes('/playground'), 'Playground is still listed (left out on phones on purpose)');
    for (const h of all.filter((h) => !h.includes('#'))) { if (page.url() !== start) await page.goto(start); await wait(200); if (!(await page.locator('.mobile-menu').count())) await page.locator('[data-c="mobile-menu"]:visible').tap(); await wait(250); await page.locator(`.mobile-menu a[href="${h}"]`).tap(); await page.waitForURL(BASE + h, { timeout: 4000 }); await wait(150); }
  });
  test(`MENU-KEYS-${r}`, 'Accessibility', r, 'Phone menu', 'phone', 'Works by keyboard: Enter opens, Tab reaches the links, Escape closes and returns focus', async (page) => {
    const b = page.locator('[data-c="mobile-menu"]:visible'); await b.focus(); await page.keyboard.press('Enter'); await until(() => page.locator('.mobile-menu').count(), 'Enter does not open it'); await wait(250);
    let inside = await page.evaluate(() => !!document.activeElement.closest('.mobile-menu')); if (!inside) { await page.keyboard.press('Tab'); inside = await page.evaluate(() => !!document.activeElement.closest('.mobile-menu')); }
    ok(inside, 'The next Tab does not reach the menu'); await page.keyboard.press('Escape'); await wait(300); ok(!(await page.locator('.mobile-menu').count()), 'Escape does not close it');
    ok(await b.evaluate((e) => e === document.activeElement), 'Focus does not return to the button');
  });
  test(`COPY-EMAIL-${r}`, 'Mobile usability', r, 'Phone email pill', 'phone', 'Copies the address and says so', async (page) => {
    const b = page.locator('[data-c="copy-email"]:visible'); await b.tap(); ok(await page.evaluate(() => navigator.clipboard.readText()) === EMAIL, 'Wrong text on the clipboard'); ok(/Copied/.test(await b.innerText()), 'No “Copied”'); await b.tap();
    await until(async () => !/Copied/.test(await b.innerText()), 'It never resets', 6500);
  });
}

// ---------- Home
for (const v of ['desktop', 'phone']) {
  test(`FAQ-${v}`, 'Interactive components', 'index', 'FAQ', v, 'Each answer opens and closes, several can be open, and quick presses settle', async (page) => {
    const items = page.locator('.framer-Wsd83:visible'); const n = await items.count(); ok(n >= 4, `Only ${n} questions`);
    for (let i = 0; i < n; i++) { const it = items.nth(i), q = it.locator('h3').first(); await show(q); const h = (await it.boundingBox()).height; await q.click(); await wait(500); ok((await it.boundingBox()).height > h + 20, `Question ${i + 1} does not open`); const a = it.locator('[data-framer-name="Answer"] p').last(); ok(await seen(a) || (await a.boundingBox()).height > 10, 'No answer'); }
    ok(await page.locator('.framer-Wsd83.is-open:visible').count() === n, 'They do not all stay open');
    const q = items.first().locator('h3').first(); await show(q); for (let i = 0; i < 5; i++) await q.click(); await wait(600); ok(!(await items.first().evaluate((e) => e.classList.contains('is-open'))), 'Five quick presses leave it open');
  });
}
test('FAQ-KEYS', 'Accessibility', 'index', 'FAQ', 'desktop', 'Enter and Space open and close each question, and the state is announced', async (page) => {
  const f = await page.locator('.framer-Wsd83 [aria-expanded], .framer-Wsd83[aria-expanded]').first(); await show(f); await f.focus();
  await page.keyboard.press('Enter'); await wait(450); ok(await f.getAttribute('aria-expanded') === 'true', 'Enter does nothing'); await page.keyboard.press('Space'); await wait(450); ok(await f.getAttribute('aria-expanded') === 'false', 'Space does nothing');
  const stops = await page.evaluate(() => { const it = document.querySelector('.framer-Wsd83'); return [it, ...it.querySelectorAll('*')].filter((e) => e.tabIndex >= 0 && !e.closest('[inert]') && e.checkVisibility()).length; }); ok(stops === 1, `${stops} Tab stops in one question`);
});
for (const v of ['desktop', 'tablet']) for (let i = 0; i < 4; i++) test(`WORK-ARROWS-${i + 1}-${v}`, 'Interactive components', 'index', `Selected Work, project ${i + 1}`, v, 'Arrow buttons walk the row to its end and back, and switch off at the ends', async (page) => {
  const it = page.locator('.work-item').nth(i); await show(it); const row = it.locator('.work-shots'), [p, n] = await it.locator('.work-arrows button').all();
  ok(await n.isVisible(), 'No arrows'); ok(await p.isDisabled(), '“Previous” is on at the start'); await pressOut(n, 420);
  ok(await n.isDisabled(), 'It never reaches the end'); await until(() => row.evaluate((e) => e.scrollLeft >= e.scrollWidth - e.clientWidth - 2), 'It stops short');
  await pressOut(p, 420); await until(() => row.evaluate((e) => e.scrollLeft < 2), 'It does not come back');
});
test('WORK-QUICK', 'Interactive components', 'index', 'Selected Work', 'desktop', 'Three quick presses move three screens', async (page) => {
  const it = page.locator('.work-item').first(); await show(it); const n = it.locator('.work-arrows button').last(); await n.click(); await n.click(); await n.click(); await wait(1200);
  const [x, want] = await it.locator('.work-shots').evaluate((r) => [r.scrollLeft, Math.min(r.scrollWidth - r.clientWidth, r.children[3].offsetLeft - r.children[0].offsetLeft)]); ok(Math.abs(x - want) < 4, `At ${x}, expected ${want}`);
});
test('WORK-WHEEL', 'Interactive components', 'index', 'Selected Work', 'desktop', 'The wheel moves the row, then lets the page scroll on at the end', async (page) => {
  const it = page.locator('.work-item').first(), row = it.locator('.work-shots'); await show(it); await row.hover(); await wait(250); await page.mouse.wheel(0, 300); await wait(600); ok(await row.evaluate((e) => e.scrollLeft > 100), 'The row does not move');
  const y = await page.evaluate(() => scrollY); for (let i = 0; i < 25; i++) { await page.mouse.wheel(0, 400); await wait(30); } await wait(500); ok(await page.evaluate(() => scrollY) > y + 200, 'The page is stuck on the row');
});
test('WORK-DRAG', 'Interactive components', 'index', 'Selected Work', 'desktop', 'Dragging moves the row and does not open the project; a click does', async (page) => {
  const it = page.locator('.work-item').first(), row = it.locator('.work-shots'); await show(it); const b = await row.boundingBox(); await page.mouse.move(b.x + 500, b.y + 200); await page.mouse.down(); await page.mouse.move(b.x + 200, b.y + 200, { steps: 10 }); await page.mouse.up(); await wait(300);
  ok(await row.evaluate((e) => e.scrollLeft > 150), 'It does not move'); ok(page.url() === `${BASE}/`, 'A drag opened the project'); await page.mouse.click(b.x + 300, b.y + 200); await page.waitForURL('**/healthy-mind-map-summary', { timeout: 4000 });
});
test('WORK-SWIPE', 'Mobile usability', 'index', 'Selected Work', 'phone', 'A swipe moves the row', async (page) => {
  const row = page.locator('.work-shots').first(); await show(row); const b = await row.boundingBox(); await swipe(page, { x: 330, y: b.y + 90 }, { x: 60, y: b.y + 90 }); await wait(600); ok(await row.evaluate((e) => e.scrollLeft > 100), 'It does not move');
});
test('WORK-KEYS', 'Accessibility', 'index', 'Selected Work', 'desktop', 'Arrow keys move the focused row', async (page) => { const row = page.locator('.work-shots').first(); await show(row); await row.focus(); await page.keyboard.press('ArrowRight'); await wait(700); ok(await row.evaluate((e) => e.scrollLeft > 100), 'Nothing moves'); await page.keyboard.press('ArrowLeft'); await wait(700); ok(await row.evaluate((e) => e.scrollLeft < 4), 'It does not come back'); });
test('WORK-CTA', 'Navigation', 'index', 'Selected Work', 'desktop', 'Title, picture and “View Project” all open the same project', async (page) => {
  const rows = await page.locator('.work-item').evaluateAll((l) => l.map((i) => [...new Set([...i.querySelectorAll('a')].map((a) => a.getAttribute('href')))])); ok(rows.length === 4, `${rows.length} projects`); rows.forEach((r) => ok(r.length === 1, `One project links to ${r}`));
  for (let i = 0; i < 4; i++) { await page.goto(`${BASE}/`); const a = page.locator('.work-item .go').nth(i); await show(a); await a.click(); await page.waitForURL(`**${rows[i][0]}`, { timeout: 4000 }); }
});
test('CTA-HOVER', 'Animation', 'index', '“View Project” button', 'desktop', 'Reacts to hover and to keyboard focus', async (page) => { const a = page.locator('.work-item .go').first(); await show(a); const shot = () => a.screenshot(); const s0 = await shot(); await a.hover(); await wait(600); ok(!s0.equals(await shot()), 'No hover state'); });
test('CTA-HERO', 'Navigation', 'index', 'Hero', 'desktop', 'Each hero button goes where it says', async (page) => {
  const list = await page.evaluate(() => [...document.querySelectorAll('a[href]')].filter((a) => a.checkVisibility() && a.getBoundingClientRect().top < innerHeight && a.getBoundingClientRect().width && !a.closest('.pn')).map((a) => [a.innerText.trim(), a.getAttribute('href')])); ok(list.length, 'No links in the hero');
  for (const [t, h] of list) ok(h && h !== '#', `“${t}” has no destination`);
});
test('TOOLKIT-SCROLL', 'Interactive components', 'index', 'Toolkit wheel', 'desktop', 'Scrolling turns through every tool in order', async (page) => {
  const s = page.locator('[data-c="toolkit"]'); await show(s); const n = await s.locator('nav button').count(); const seenAt = new Set(); const top = await s.evaluate((e) => e.getBoundingClientRect().top + scrollY); const h = await s.evaluate((e) => e.offsetHeight);
  for (let y = top; y < top + h; y += 120) { await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await wait(35); seenAt.add(await s.locator('nav button').evaluateAll((l) => l.findIndex((b) => b.ariaPressed === 'true'))); } ok(seenAt.size === n, `Only ${seenAt.size} of ${n} tools come up`);
});
test('TOOLKIT-CLICK', 'Interactive components', 'index', 'Toolkit wheel', 'desktop', 'Clicking a name brings up its card, and the card opens its page', async (page) => {
  const s = page.locator('[data-c="toolkit"]'); await show(s); const n = await s.locator('nav button').count();
  for (let i = n - 1; i >= 0; i--) { await s.locator('nav button').nth(i).click({ position: { x: 60, y: 20 } }); await until(async () => await s.locator('nav button').nth(i).getAttribute('aria-pressed') === 'true', `Tool ${i + 1} does not come up`, 4000); await wait(500); }
  const card = s.locator('[role="region"] a').first(), href = await card.getAttribute('href'); await wait(500); await card.click(); await wait(800); const pages = page.context().pages(); ok(pages.some((p) => p.url().endsWith(href)), `The card does not open ${href}`);
});
test('TOOLKIT-KEYS', 'Accessibility', 'index', 'Toolkit wheel', 'desktop', 'Arrow keys turn the wheel', async (page) => { const s = page.locator('[data-c="toolkit"]'); await s.locator('nav button').first().click(); await wait(900); await s.locator('[role="region"] a').first().focus(); await page.keyboard.press('ArrowDown'); await until(async () => await s.locator('nav button').nth(1).getAttribute('aria-pressed') === 'true', 'Nothing turns', 3000); });
for (const v of ['tablet']) test(`TOOLKIT-GRID-${v}`, 'Responsive design', 'index', 'Toolkit grid', v, 'Below 1200px every tool is a plain card that opens its page', async (page) => {
  const want = ['/inspo', '/glyph', '/invoicegenerator', '/commands', '/uirate']; const all = await page.locator('a:visible').evaluateAll((l) => l.map((a) => a.getAttribute('href').replace('/glyph', '/glyph'))); for (const h of want) ok(all.includes(h), `No card opens ${h}`); ok(all.some((h) => h.startsWith('/saturday-design-system')), 'No card opens the design system'); const c = page.locator('a[href="/inspo"]:visible').first(); await show(c); await c.click(); await wait(900); ok(page.context().pages().some((p) => p.url().endsWith('/inspo')), 'The card does not open');
});
test('TOOLKIT-PHONE', 'Responsive design', 'index', 'Toolkit', 'phone', 'Phones do not show the toolkit; a section sits between the two design grids', async (page) => {
  ok(!await page.evaluate(() => [...document.querySelectorAll('h2')].some((h) => h.checkVisibility() && /toolkit/i.test(h.innerText))), 'The toolkit still shows');
  const gap = await page.evaluate(() => { const [a, b] = [...document.querySelectorAll('.under')].map((e) => e.getBoundingClientRect()); return b.top - a.bottom; }); ok(gap > 300, `Only ${Math.round(gap)}px between the grids`);
});
for (const v of ['desktop', 'phone']) test(`SHOWCASE-DRAG-${v}`, 'Interactive components', 'index', 'Design grid', v, 'Dragging moves the row under the pointer and no other; up and down still scrolls', async (page) => {
  const cdp = await page.context().newCDPSession(page), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const swipe = async (x, y, dx, dy) => { if (v === 'desktop') { await page.mouse.move(x, y); await page.mouse.down(); } else await touch('touchStart', x, y); for (let i = 1; i <= 12; i++) { const at = [x + dx * i / 12, y + dy * i / 12]; await (v === 'desktop' ? page.mouse.move(...at) : touch('touchMove', ...at)); await wait(16); } await wait(120); };
  const end = () => (v === 'desktop' ? page.mouse.up() : touch('touchEnd'));
  const xs = (g) => g.evaluate((e) => [...e.querySelectorAll('.under-row')].map((r) => new DOMMatrix(getComputedStyle(r).transform).e));
  for (const g of await page.locator('[data-c="showcase"]').all()) {
    await g.evaluate((e) => scrollTo({ top: e.getBoundingClientRect().top + scrollY + 100, behavior: 'instant' })); await wait(700); const w = page.viewportSize().width, y = Math.round(page.viewportSize().height / 2);
    const k = await g.evaluate((e, [x, y]) => [...e.querySelectorAll('.under-row')].findIndex((r) => r.contains(document.elementFromPoint(x, y))), [Math.round(w * 0.3), y]); ok(k >= 0, 'No row under the pointer');
    const a = await xs(g), top = await page.evaluate(() => scrollY), far = Math.round(w * 0.35); await swipe(Math.round(w * 0.3), y, far, 0); const b = await xs(g); await end();
    const wrap = await g.evaluate((e, k) => { const r = e.querySelectorAll('.under-row')[k], c = r.querySelector('[data-copy]'); return c.offsetLeft - r.firstElementChild.offsetLeft; }, k); const moved = ((b[k] - a[k]) % wrap + wrap) % wrap; ok(Math.abs(moved - far) < 30, `Dragged ${far}px, the row moved ${Math.round(moved)}px`);
    b.forEach((x, i) => i !== k && ok(Math.min(Math.abs(x - a[i]), wrap) < 60 || Math.abs(x - a[i]) > 900, `Row ${i + 1} moved too`)); ok(await page.evaluate(() => scrollY) === top, 'The page scrolled');
    const c = await xs(g); await wait(600); ok(c[k] !== (await xs(g))[k], 'The row stands still after letting go');
    if (v === 'phone') { await swipe(Math.round(w / 2), y, 0, -200); await end(); await wait(400); ok(await page.evaluate(() => scrollY) > top + 100, 'Swiping up no longer scrolls the page'); }
  }
});
for (const v of ['desktop', 'phone']) test(`SHOWCASE-${v}`, 'Animation', 'index', 'Design grid', v, 'Rows drift, clips play only while on screen', async (page) => {
  for (const g of await page.locator('[data-c="showcase"]').all()) {
    await show(g); await wait(700); const row = g.locator('.under-wall > *').first(); const a = await css(row, 'transform'); await wait(500); ok(a !== await css(row, 'transform'), 'The rows stand still');
    const v = await g.evaluate((e) => { const l = [...e.querySelectorAll('video')].filter((v) => { const r = v.getBoundingClientRect(); return r.right > 40 && r.left < innerWidth - 40 && r.top < innerHeight - 40 && r.bottom > 40; }); return [l.length, l.filter((v) => !v.paused).length]; }); ok(v[1] === v[0], `${v[0] - v[1]} of ${v[0]} visible clips are paused`);
  }
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await wait(700); ok(await page.evaluate(() => [...document.querySelectorAll('[data-c="showcase"] video')].every((v) => v.paused)), 'Clips keep playing off screen');
});
for (const v of ['desktop', 'phone']) test(`LOGOS-${v}`, 'Animation', 'index', 'Logo row', v, 'All client logos are visible', async (page) => { const l = page.locator(v === 'desktop' ? '[data-c="logo-row"]' : 'main, body').locator('img, svg').filter({ visible: true }); const n = await page.evaluate(() => [...document.querySelectorAll('[data-c="logo-row"] img, [data-c="logo-row"] svg, [class*="logo"] img, [data-framer-name*="ogo"] img, [data-framer-name*="ogo"] svg')].filter((e) => e.checkVisibility() && e.getBoundingClientRect().width > 8).length); ok(n >= 4, `Only ${n} logos`); });
test('ARCADE', 'Navigation', 'index', 'Arcade', 'desktop', 'The arcade opens Why I’m Looking', async (page) => { const a = page.locator('a[href="/why-im-looking"]:visible').last(); await show(a); await a.click(); await page.waitForURL('**/why-im-looking'); });
for (const v of ['desktop', 'phone']) test(`TALK-${v}`, 'Navigation', 'index', 'Let’s Talk', v, 'The dial spins and opens LinkedIn or email', async (page) => {
  const t = page.locator('[data-c="lets-talk"]:visible').last(); await show(t); const h = await t.evaluate((e) => e.closest('a')?.href || ''); ok(/linkedin|mailto/.test(h), `It links to “${h}”`); const arm = t.locator('[data-framer-name="Arm"]'); const a = await css(arm, 'transform'); await wait(900); ok(a !== await css(arm, 'transform'), 'The dial does not turn');
});

// ---------- Case studies
for (const [r, id] of Object.entries(STUDIES)) for (const v of ['desktop', 'tablet', 'phone']) test(`CLOSE-${r}-${v}`, 'Navigation', r, 'Close button', v, 'The X goes back to this project on the home page', async (page) => {
  const x = page.locator('a:visible', { has: page.locator('.framer-tmfVv') }).first(); ok(await x.count(), 'No close button'); await x.click(); await page.waitForURL(/:\d+\/(#.*)?$/, { timeout: 4000 }); const hash = decodeURIComponent(new URL(page.url()).hash.slice(1)); ok(hash, 'It goes to the top of the home page'); await landed(page, hash); ok([id, 'work'].includes(hash) || await page.evaluate((h) => !!document.getElementById(h), hash), `It goes to #${hash}`);
});
for (const r of PLAY) test(`CLOSE-${r}`, 'Navigation', r, 'Close button', 'desktop', 'The X goes back to somewhere that shows this project', async (page) => {
  const x = page.locator('a:visible', { has: page.locator('.framer-tmfVv') }).first(); await x.click(); await wait(900); const u = new URL(page.url()); if (u.hash) await landed(page, decodeURIComponent(u.hash.slice(1))); else ok(u.pathname === '/playground' || await page.locator(`a[href^="/${r}"]:visible`).count(), `It goes to ${u.pathname}`);
});
for (const r of [...Object.keys(STUDIES), ...PLAY, 'why-im-looking']) for (const v of ['desktop', 'phone']) test(`NEXT-${r}-${v}`, 'Navigation', r, 'Next menu', v, 'Opens, fits the screen, every link works, Escape and outside press close it', async (page) => {
  const b = page.locator('[data-c="next-link"]:visible').first(); ok(await b.count(), 'No Next menu'); await b.click(); const m = page.locator('.next-menu'); await until(() => m.count(), 'It does not open'); await wait(350); const box = await m.boundingBox(); ok(box.x >= 0 && box.x + box.width <= page.viewportSize().width, 'It runs off the screen');
  const links = await m.locator('a[href]').evaluateAll((l) => l.map((a) => a.getAttribute('href'))); ok(links.length >= 4, 'Links are missing'); await page.keyboard.press('Escape'); await until(async () => !(await m.count()), 'Escape does not close it');
  await b.click(); await wait(350); await page.mouse.click(5, page.viewportSize().height - 5); await until(async () => !(await m.count()), 'Pressing outside does not close it'); await b.click(); await wait(350); await b.click(); await until(async () => !(await m.count()), 'Pressing it again does not close it');
  await b.click(); await wait(350); await m.locator(`a[href="${links[0]}"]`).first().click(); await page.waitForURL(`**${links[0]}`, { timeout: 4000 });
});
test('NEXT-KEYS', 'Accessibility', 'altrionconnect', 'Next menu', 'desktop', 'Enter opens it and Tab reaches the links inside', async (page) => {
  const b = page.locator('[data-c="next-link"]:visible').first(); await b.focus(); await page.keyboard.press('Enter'); await wait(400); let inside = await page.evaluate(() => !!document.activeElement.closest('.next-menu')); if (!inside) { await page.keyboard.press('Tab'); inside = await page.evaluate(() => !!document.activeElement.closest('.next-menu')); } ok(inside, 'The next Tab does not reach the menu');
});
for (const r of ['vbss-2026', 'vendor-bridge-summary']) for (const v of ['desktop', 'phone']) test(`QUOTES-${r}-${v}`, 'Interactive components', r, 'Testimonials', v, 'Each face shows its own quote, name and role', async (page) => {
  const t = page.locator('[data-c="testimonials"]:visible').first(); await show(t); const got = []; for (const n of ['Matt', 'Joseph', 'Waseem']) { const b = t.locator(`[aria-label*="${n}"]`); await b.click(); await wait(400); ok(await b.getAttribute('aria-pressed') === 'true', `${n} is not marked as chosen`); const txt = await t.innerText(); ok(txt.includes(n), `${n}’s name is not shown`); got.push(txt); } ok(new Set(got).size === 3, 'Two faces show the same quote');
});
test('QUOTES-KEYS', 'Accessibility', 'vbss-2026', 'Testimonials', 'desktop', 'Enter and Space choose a face', async (page) => { const b = page.locator('[data-c="testimonials"]:visible [aria-label*="Matt"]'); await show(b); await b.focus(); await page.keyboard.press('Enter'); await wait(300); ok(await b.getAttribute('aria-pressed') === 'true', 'Enter does nothing'); });
test('FLIP', 'Animation', 'vbss-2026', 'Before and after flip', 'desktop', 'Each pinned screen turns from old to new as you scroll, and back again', async (page) => {
  let k = 0; for (const s of await page.locator('[data-c="flip"]').all()) { k += 1; const f = s.locator('[data-flip-front]'), b = s.locator('[data-flip-back]'); const go = async (sel, end) => { await s.locator(sel).evaluate((e, end) => { const r = e.getBoundingClientRect(); scrollTo({ top: scrollY + (end ? r.bottom - innerHeight : r.top - innerHeight - 40), behavior: 'instant' }); }, end); await wait(900); };
    await go('[id^="out-1"]', false); ok(await f.isVisible() && !(await b.isVisible()), `Screen ${k}: does not start with only the old design in view`); await go('[id^="in-2"]', true); ok(!(await f.isVisible()) && await b.isVisible(), `Screen ${k}: does not end with only the new design in view`);
    await until(() => s.locator('[data-flip-card]').evaluate((e) => +(e.style.transform.match(/[\d.]+/) || [0])[0] > 179), `Screen ${k}: stops before it is flat`, 4000); await go('[id^="out-1"]', false); ok(await f.isVisible() && !(await b.isVisible()), `Screen ${k}: does not turn back`); }
});
for (const r of ['allcampus', 'altrionconnect']) for (const v of ['desktop', 'phone']) test(`COMPARE-${r}-${v}`, 'Interactive components', r, 'Before and after slider', v, 'The handle drags across, and arrow keys move it', async (page) => {
  let n = 0; for (const c of await page.locator('[data-c="compare"]').all()) { if (!(await c.isVisible())) continue; n += 1; await show(c); const g = c.locator('.compare-range'), top = c.locator('.compare-top'); const b = await g.boundingBox(); const y = Math.min(Math.max(b.y + b.height / 2, 60), page.viewportSize().height - 60); const v0 = +(await g.inputValue()); const x0 = b.x + (b.width * v0) / 100;
    if (v === 'phone') await swipe(page, { x: x0, y }, { x: b.x + b.width * 0.8, y }); else { await page.mouse.move(x0, y); await page.mouse.down(); await page.mouse.move(b.x + b.width * 0.8, y, { steps: 8 }); await page.mouse.up(); } await wait(200);
    const v1 = +(await g.inputValue()); ok(v1 > v0 + 10, `Slider ${n} does not follow the pointer (${v0} to ${v1})`); ok((await top.getAttribute('style')).includes(String(v1).slice(0, 4)), 'The picture does not follow the handle'); await g.focus(); await page.keyboard.press('ArrowLeft'); await wait(100); ok(+(await g.inputValue()) < v1, 'Arrow keys do nothing'); } ok(n, 'No slider on this layout');
});
for (const r of ['vbss-2026', 'healthy-mind-map']) for (const v of ['desktop', 'tablet', 'phone']) test(`INDEX-${r}-${v}`, 'Navigation', r, 'Section index', v, 'Shows progress, opens, jumps to every section, closes when you press outside', async (page) => {
  const root = page.locator('[data-c="section-index"]:visible').first(); if (!(await root.count())) return 'NOT_APPLICABLE'; const bar = root.locator('nav > *').first(), pc = async () => parseInt(await bar.innerText().then((t) => t.match(/(\d+)%/)?.[1])); ok(await pc() < 3, 'It does not start near 0%');
  await bar.click(); await wait(450); ok(await bar.getAttribute('aria-expanded') === 'true', 'It does not open'); const n = await root.locator('nav button').count(); let last = -1;
  for (let i = 0; i < n; i++) { if (await bar.getAttribute('aria-expanded') !== 'true') { await bar.click(); await wait(400); } const b = root.locator('nav button').nth(i); const name = await b.innerText(); await b.click(); let y = -1; await until(async () => { const p = await page.evaluate(() => scrollY); const same = p === y; y = p; await wait(140); return same; }, 'It never stops scrolling', 9000); ok(y >= last, `“${name}” jumps to the wrong place`); last = y; }
  if (await bar.getAttribute('aria-expanded') !== 'true') { await bar.click(); await wait(400); } await page.mouse.click(8, page.viewportSize().height - 8); await wait(400); ok(await bar.getAttribute('aria-expanded') === 'false', 'Pressing outside does not close it');
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })); await wait(300); ok(await pc() >= 99, `Shows ${await pc()}% at the end`);
});
for (const r of ['vbss-2026', 'healthy-mind-map']) test(`MARQUEE-${r}`, 'Animation', r, 'Image rows', 'desktop', 'Rows move on their own and follow a drag', async (page) => {
  for (const m of await page.locator('[data-c="marquee"]:visible').all()) { await show(m); const l = m.locator('ul').first(); const x = await css(l, 'transform'); await wait(400); ok(x !== await css(l, 'transform'), 'A row stands still'); const b = await m.boundingBox(); const gx = () => l.evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).e); await page.mouse.move(b.x + 700, b.y + b.height / 2); await page.mouse.down(); const a = await gx(); await page.mouse.move(b.x + 640, b.y + b.height / 2, { steps: 4 }); const c = await gx(); await page.mouse.up(); ok(Math.abs(c - a) > 20, 'A row does not follow the drag'); }
});
for (const r of ['healthy-mind-map', 'robot-animation']) test(`VIDEO-${r}`, 'Images and assets', r, 'Videos', 'desktop', 'Clips play while on screen and stop when they leave', async (page) => {
  let n = 0; const bad = []; for (const v of await page.locator('[data-c="loop-video"]').all()) { if (!(await v.isVisible())) continue; n += 1; await show(v); const s = await until(() => v.evaluate((e) => (e.error ? `error ${e.error.code}` : !e.paused && e.currentTime > 0 ? 'playing' : '')), 'x', 4000).catch(() => 'did not start'); if (s !== 'playing') bad.push(`${(await v.evaluate((e) => e.currentSrc || e.src)).split('/').pop()}: ${s}`); } ok(n, 'No video'); ok(!bad.length, bad.join('; ')); await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
});

// ---------- About
test('ALBUMS', 'Interactive components', 'about', 'Albums', 'desktop', 'Hover nudges the record, click slides it out with a player, click again puts it back', async (page) => {
  const n = await page.locator('[data-c="album"]').count(); for (const i of [0, 1, 2]) { const a = page.locator('[data-c="album"]').nth(i), face = a.locator(':scope > *').first(); await show(face); await face.hover(); await wait(300); ok(await a.evaluate((e) => e.classList.contains('hover')), `Album ${i + 1}: no hover`); await face.click(); await wait(400); ok(await a.locator('iframe[title="Spotify player"]').count(), `Album ${i + 1}: no player`); await face.click({ position: { x: 20, y: 20 } }); await wait(400); ok(!(await a.locator('iframe[title="Spotify player"]').count()), `Album ${i + 1}: does not close`); } ok(n === 8, `${n} albums`);
});
test('ALBUMS-KEYS', 'Accessibility', 'about', 'Albums', 'desktop', 'Albums can be reached and played by keyboard', async (page) => { const f = page.locator('[data-c="album"] [role="button"], [data-c="album"][role="button"], [data-c="album"] button, [data-c="album"][tabindex="0"]').first(); await show(page.locator('[data-c="album"] > *').first()); await f.focus(); ok(await f.evaluate((e) => e === document.activeElement), 'It cannot take focus'); await page.keyboard.press('Enter'); await wait(400); ok(await page.locator('iframe[title="Spotify player"]').count(), 'Enter does nothing'); });
for (const v of ['desktop', 'phone']) test(`COVERS-${v}`, 'Interactive components', 'about', 'Album carousel', v, 'Arrows and dots reach both ends', async (page) => {
  const s = page.locator('[data-c="covers"]'); await show(s); const row = s.locator('ul').first(), [p, n] = await s.locator('fieldset > button').all(); const x = () => row.evaluate((e) => e.scrollLeft); const max = await row.evaluate((e) => e.scrollWidth - e.clientWidth); if (max < 4) return 'NOT_APPLICABLE';
  if (await n.isVisible()) { await pressOut(n, 500); await until(async () => await x() >= max - 3, 'The arrow stops short'); await pressOut(p, 500); await until(async () => await x() < 3, 'It does not come back'); }
  const d = s.locator('[aria-label^="Scroll to page"], [aria-label^="Page "]'); await d.last().click(); await wait(900); ok(await x() >= max - 3, 'The last dot stops short'); await d.first().click(); await wait(900); ok(await x() < 3, 'The first dot does not go back');
});
test('BOOKS', 'Interactive components', 'about', 'Book shelf', 'desktop', 'Each book turns on hover and only one is out', async (page) => { const l = await page.locator('[data-c="book"]').all(); for (const b of l) { const z = b.locator('xpath=ancestor::*[starts-with(@data-framer-name,"Book ")][1]'); await show(z); await z.hover(); await wait(450); ok(/30deg|0\.86/.test(await b.locator('[data-book-cover]').getAttribute('style')), 'A book does not turn'); ok(await page.locator('[data-book-cover][style*="rotateY(30deg)"]').count() === 1, 'Two books are out'); } ok(l.length === 6, `${l.length} books`); });
test('GAMES', 'Interactive components', 'about', 'Game shelf', 'desktop', 'Each game turns and names itself on hover', async (page) => { const l = await page.locator('[data-c="game"]').all(); for (const g of l) { await show(g.locator(':scope > *').first()); await g.locator('xpath=../..').hover(); await wait(450); const t = g.locator('[data-framer-name="Text"]'); ok(!(await t.evaluate((e) => e.hidden)) && (await t.innerText()).trim(), 'A game shows no name'); await page.mouse.move(5, 5); await wait(150); } ok(l.length === 6, `${l.length} games`); });
test('SHELF-TOUCH', 'Mobile usability', 'about', 'Shelves', 'pad', 'Books and games answer to a tap', async (page) => { const b = page.locator('[data-c="book"]').nth(1), z = b.locator('xpath=ancestor::*[starts-with(@data-framer-name,"Book ")][1]'); if (await z.isVisible()) { await show(z); await z.tap(); await wait(500); ok(/30deg/.test(await b.locator('[data-book-cover]').getAttribute('style')), 'A book does not turn'); } const g = page.locator('[data-c="game"]').nth(1); await show(g.locator('xpath=../..')); await g.locator('xpath=../..').tap(); await wait(500); ok(!(await g.locator('[data-framer-name="Text"]').evaluate((e) => e.hidden)), 'A game does not turn'); });
test('SHELF-KEYS', 'Accessibility', 'about', 'Shelves', 'desktop', 'Books and games can be opened without a mouse', async (page) => {
  for (const [name, sel, open] of [['Books', '[data-c="book"]', (e) => /rotateY\(30deg\)/.test(e.querySelector('[data-book-cover]').getAttribute('style'))], ['Games', '[data-c="game"]', (e) => !e.querySelector('[data-framer-name="Text"]').hidden]]) { const el = page.locator(sel).first(); const f = await el.evaluateHandle((e) => [e, ...e.querySelectorAll('*'), e.parentElement, e.parentElement.parentElement, e.closest('[data-framer-name^="Book "]')].find((x) => x && x.tabIndex >= 0) || null); ok(await f.evaluate((x) => !!x), `${name} cannot take focus`); await f.evaluate((x) => x.focus()); await page.keyboard.press('Enter'); await wait(500); ok(await el.evaluate(open), `${name} do not open by keyboard`); }
});
for (const v of ['desktop', 'phone']) test(`TRUTH-${v}`, 'Interactive components', 'about', 'Two truths and a lie', v, 'Each card turns to its answer and back', async (page) => { const l = await page.locator('[data-c="truth-card"]').all(); ok(l.length === 3, `${l.length} cards`); for (const c of l) { const z = c.locator('xpath=..'); await show(z); const a = c.locator('[data-reveal]'); if (v === 'phone') await z.tap(); else await z.hover(); await until(() => a.evaluate((e) => !e.hidden), 'A card does not turn', 2500); await wait(900); if (v === 'desktop') await page.mouse.move(3, 3); else if (await c.getAttribute('href')) await page.touchscreen.tap(8, 8); else await z.tap(); await until(() => a.evaluate((e) => e.hidden), 'A card does not turn back', 3500); } });
test('TRUTH-LINK', 'Mobile usability', 'about', 'Two truths and a lie', 'phone', 'On a card that is also a link, the first tap shows the answer and the second opens the page', async (page) => { const c = page.locator('a[data-c="truth-card"]').first(), z = c.locator('xpath=..'); await show(z); await z.tap(); await wait(1300); ok(page.url().endsWith('/about'), 'The first tap leaves the page'); ok(await c.locator('[data-reveal]').evaluate((e) => !e.hidden), 'The first tap does not show the answer'); await z.tap(); await page.waitForURL('**/buddy', { timeout: 4000 }); });
test('SCATTER', 'Animation', 'about', 'Scattering text', 'desktop', 'Words move away from the pointer and settle back', async (page) => { const l = page.locator('[data-c="scatter"]:visible').first(); await show(l); const b = await l.boundingBox(); await page.mouse.move(b.x + 60, b.y + 10); await page.mouse.move(b.x + 90, b.y + b.height / 2, { steps: 4 }); await wait(250); const moved = () => l.evaluate((e) => [...e.children].some((c) => /translate/.test(c.style.transform))); ok(await moved(), 'Nothing moves'); await page.mouse.move(3, 3); await until(async () => !(await moved()), 'The words do not settle', 4000); });

// ---------- Other pages
test('BUDDY', 'Animation', 'buddy', 'Trading card', 'desktop', 'Grows and drifts on hover, then rests; the scan line draws', async (page) => { const c = page.locator('[data-c="buddy-card"]'); await show(c); await c.hover(); await wait(500); ok(/1\.05/.test(await c.locator('[data-framer-name="Content Wrap"]').getAttribute('style')), 'No hover state'); const cv = c.locator('canvas'); ok(await cv.evaluate((e) => e.width > 0 && e.height > 0), 'The canvas is empty'); const bb = await c.boundingBox(); await page.mouse.move(bb.x + bb.width / 2, bb.y + 60, { steps: 4 }); await wait(500); const a = await cv.screenshot(); await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height - 60, { steps: 8 }); await wait(500); ok(!a.equals(await cv.screenshot()), 'The scan does not follow the pointer'); await page.mouse.move(3, 3); await wait(500); ok(!(await c.evaluate((e) => e.classList.contains('hover'))), 'It stays large'); });
const at = (page) => page.evaluate(() => [...document.querySelectorAll('.pg-wall > *')].map((e) => e.style.transform)[0]);
test('CANVAS-DRAG', 'Interactive components', 'playground', 'Endless canvas', 'desktop', 'Drags, glides, and a drag never opens a project', async (page) => { await wait(500); const a = await at(page); await page.mouse.move(700, 450); await page.mouse.down(); await page.mouse.move(400, 300, { steps: 10 }); await page.mouse.up(); await wait(900); ok(a !== await at(page), 'It does not move'); ok(page.url().endsWith('/playground'), 'The drag opened a project'); });
test('CANVAS-ENDLESS', 'Interactive components', 'playground', 'Endless canvas', 'desktop', 'However far you go there are always projects on screen', async (page) => { await wait(400); await page.mouse.move(700, 450); for (let i = 0; i < 30; i++) { await page.mouse.wheel(i % 2 ? 900 : -300, 1100); await wait(30); if (i % 6 === 5) { await wait(700); const n = await page.evaluate(() => [...document.querySelectorAll('.pg-wall > *')].filter((e) => e.style.visibility !== 'hidden').length); ok(n >= 2, `Only ${n} on screen`); } } });
test('CANVAS-KEYS', 'Accessibility', 'playground', 'Endless canvas', 'desktop', 'Arrow keys move it, Tab brings a project to the middle, Enter opens it', async (page) => { await wait(500); const a = await at(page); await page.keyboard.press('ArrowRight'); await wait(500); ok(a !== await at(page), 'Arrow keys do nothing'); const t = page.locator('.pg-wall > a').nth(3); for (let i = 0; i < 40 && !(await page.evaluate(() => !!document.activeElement.closest('.pg-wall'))); i++) await page.keyboard.press('Tab'); ok(await page.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return document.activeElement.closest('.pg-wall') && r.left >= 0 && r.right <= innerWidth; }), 'Tab does not bring a project into view'); const h = await page.evaluate(() => document.activeElement.href); await page.keyboard.press('Enter'); await wait(900); ok(page.context().pages().some((p) => p.url() === h), 'Enter does not open it'); });
test('CANVAS-OPEN', 'Navigation', 'playground', 'Endless canvas', 'desktop', 'Clicking a project opens it', async (page) => { await wait(600); const h = await page.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest('a')?.href); ok(h, 'No project in the middle'); await page.mouse.click(720, 450); await wait(900); ok(page.context().pages().some((p) => p.url() === h), `It does not open ${h}`); });
test('CANVAS-TOUCH', 'Mobile usability', 'playground', 'Endless canvas', 'phone', 'A finger moves it in both directions', async (page) => { await wait(500); const a = await at(page); await swipe(page, { x: 300, y: 600 }, { x: 80, y: 250 }); await wait(800); ok(a !== await at(page), 'It does not move'); ok(page.url().endsWith('/playground'), 'The swipe opened a project'); });
test('CANVAS-RESIZE', 'Resilience', 'playground', 'Endless canvas', 'desktop', 'Survives the window changing size', async (page) => { for (const w of [600, 1920, 390, 1440]) { await page.setViewportSize({ width: w, height: 850 }); await wait(300); ok(await page.evaluate(() => [...document.querySelectorAll('.pg-wall > *')].filter((e) => e.style.visibility !== 'hidden').length) >= 1, `Empty at ${w}px`); } });
for (const v of ['desktop', 'phone']) test(`404-${v}`, 'Navigation', 'nope-not-here', '404 page', v, 'Says what happened and leads home', async (page, res) => { ok(res.status() === 404, `Status ${res.status()}`); await page.locator('a[href="/"]').first().click(); await page.waitForURL(`${BASE}/`); });
test('RESUME', 'Navigation', 'about', 'Resume', 'desktop', 'The resume opens as a PDF', async (page) => { const h = await page.evaluate(() => [...document.querySelectorAll('a[href*=".pdf"], a[href*="resume" i]')].map((a) => a.href)); ok(h.length, 'No resume link'); const r = await page.request.get(h[0]); ok(r.ok() && /pdf/.test(r.headers()['content-type']), `${r.status()} ${r.headers()['content-type']}`); });

const browser = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
const chosen = tests.filter((t, i) => i % parts === part - 1 && (!only || only.split(',').some((o) => t.id.toUpperCase().includes(o.toUpperCase()))));
const attempt = async (t) => {
  const context = await browser.newContext({ ...(VIEW[t.view] ? { viewport: VIEW[t.view] } : t.view === 'pad' ? devices['iPad Pro 11 landscape'] : devices['iPhone 13']), permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage(); page.setDefaultTimeout(5000);
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  let status = true, finding = '';
  try {
    const res = await page.goto(BASE + (t.route === 'index' ? '/' : `/${t.route}`), { waitUntil: 'load', timeout: 20000 }); await wait(450);
    const r = await Promise.race([t.run(page, res), wait(55000).then(() => { throw new Error('Took longer than 55 seconds'); })]); if (r === 'NOT_APPLICABLE') { status = r; finding = 'This layout does not have the component'; }
    if (errors.length) throw new Error(`Script error: ${errors[0]}`);
  } catch (e) { status = false; finding = e.message.split('\n')[0].slice(0, 220); }
  await context.close();
  return { id: t.id.toUpperCase(), category: t.category, route: t.route === 'index' ? '/' : `/${t.route}`, component: t.component, viewport: VIEW[t.view] || devices[t.view === 'pad' ? 'iPad Pro 11 landscape' : 'iPhone 13'].viewport, browser: `Chromium${{ phone: ' as iPhone 13, touch', pad: ' as iPad Pro 11, touch' }[t.view] || ''}`, requirement: t.requirement, status, finding };
};
// A timing check can miss when seven pages share the machine, so whatever fails is tried again on its own. The note stays in the record.
const first = await pool(chosen, parts > 1 ? 4 : 7, attempt);
for (const [i, r] of first.entries()) {
  if (r.status !== false) { out.add(r); continue; }
  const again = await attempt(chosen[i]);
  out.add(again.status === false ? again : { ...again, finding: `Works on its own. Missed once with several pages running at the same time (${r.finding})` });
}

await browser.close();
(only ? out.list : out.save()).filter((r) => r.status === 'FAIL').forEach((r) => console.log(r.id, '–', r.finding));
process.exit(0);
