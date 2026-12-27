/* Follows every link on every page at three layouts: page exists, section exists, new-tab links are safe, outside addresses answer. */
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chromium, CONTENT, EMBEDS, BASE, path, pool } from './lib.mjs';
import { recorder, slug } from './record.mjs';
const out = recorder('links', 'Playwright collects every link, then each address is requested');
const browser = await chromium.launch();
const links = new Map(), anchors = new Map(), frames = new Map();
await pool([...CONTENT, ...EMBEDS, '404'], 5, async (route) => {
  const page = await browser.newPage();
  for (const width of [1440, 1000, 390]) {
    await page.setViewportSize({ width, height: 900 }); await page.goto(BASE + path(route), { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(400);
    for (const m of ['[data-c="mobile-menu"]:visible', '[data-c="next-link"]:visible']) { const b = page.locator(m).first(); if (await b.count()) await b.click({ timeout: 1500 }).catch(() => {}); }
    const got = await page.evaluate(() => ({ ids: [...document.querySelectorAll('[id]')].map((e) => e.id), frames: [...document.querySelectorAll('iframe[src]')].map((f) => f.src),
      links: [...document.querySelectorAll('a')].filter((a) => a.checkVisibility() && a.getClientRects().length && !a.closest('[aria-hidden="true"]')).map((a) => ({ raw: a.getAttribute('href'), href: a.href, target: a.target, rel: a.rel, role: a.getAttribute('role'), name: (a.getAttribute('aria-label') || a.innerText.trim() || a.textContent.trim() || [...a.querySelectorAll('img, svg')].map((i) => i.alt || i.getAttribute('aria-label') || i.querySelector?.('title')?.textContent || '').join(' ')).trim().replace(/\s+/g, ' ') })) }));
    anchors.set(`${route}@${width}`, new Set(got.ids)); got.frames.forEach((f) => { frames.set(f, (frames.get(f) || new Set()).add(route)); });
    for (const l of got.links) { const k = `${route}|${l.raw}`; const o = links.get(k) || { route, ...l, names: new Set(), widths: new Set(), rels: new Set() }; o.names.add(l.name); o.widths.add(width); if (l.target === '_blank') o.rels.add(l.rel); links.set(k, o); }
  }
  await page.close();
});
await browser.close();
const status = new Map();
const ask = (url) => status.get(url) || status.set(url, url.startsWith(BASE) ? fetch(url, { redirect: 'manual' }).then((r) => r.status) : new Promise((done) => execFile('curl', ['-sIL', '-o', '/dev/null', '-m', '15', '-A', 'Mozilla/5.0', '-w', '%{http_code} %{http_connect}', url], (e, so) => { const [a, c] = String(so).trim().split(' '); done(c === '403' ? 'refused here' : +a || 'no answer'); }))).get(url);
const add = (o) => out.add({ category: 'Navigation', browser: 'HTTP and Chromium', viewport: 'All layouts', ...o });
for (const l of links.values()) {
  const id = `${slug(l.route)}-${slug(l.raw || 'none').slice(0, 40)}-${createHash('md5').update(String(l.raw)).digest('hex').slice(0, 4).toUpperCase()}`, base = { route: path(l.route), component: `Link to ${l.raw}` };
  if (l.role === 'button') continue;
  if (!l.raw || l.raw === '#') { add({ ...base, id: `LINK-${id}`, requirement: 'Every link has a destination', status: false, finding: `“${[...l.names][0]}” goes nowhere` }); continue; }
  add({ ...base, id: `NAME-${id}`, category: 'Accessibility', requirement: 'Every link has a name', status: ![...l.names].includes(''), finding: [...l.names].includes('') ? 'A link with this address has no name for screen readers' : '' });
  if (l.rels.size) add({ ...base, id: `REL-${id}`, category: 'Security', requirement: 'Links that open a new tab carry rel="noopener" or "noreferrer"', status: [...l.rels].every((r) => /noopener|noreferrer/.test(r)) });
  if (/^(mailto|tel):/.test(l.raw)) { add({ ...base, id: `LINK-${id}`, requirement: 'The address is right', status: l.raw.includes('blakeschubertux@gmail.com') }); continue; }
  const u = new URL(l.href), s = await ask(u.href.split('#')[0]);
  add({ ...base, id: `LINK-${id}`, requirement: 'The page exists', status: s === 200 ? true : s === 'refused here' ? 'BLOCKED' : [403, 405, 429, 999].includes(s) ? 'NOT_VERIFIED' : false, finding: s === 200 ? 'Answers 200' : s === 'refused here' ? 'This environment’s network does not allow the host' : `Answers ${s}` });
  if (u.origin === BASE && u.hash) {
    const want = decodeURIComponent(u.hash.slice(1)), to = u.pathname.slice(1) || 'index';
    const missing = [...l.widths].filter((w) => !anchors.get(`${to}@${w}`)?.has(want));
    add({ ...base, id: `SECTION-${id}`, requirement: 'The section it points to exists', status: !missing.length, finding: missing.length ? `There is no #${want} on ${u.pathname}` : '' });
  }
}
for (const [src, on] of frames) { const s = await ask(src); add({ id: `EMBED-${slug(src.replace('https://', '')).slice(0, 50)}-${createHash('md5').update(src).digest('hex').slice(0, 4).toUpperCase()}`, route: [...on].map(path).join(' '), component: 'Embedded page', requirement: 'The embedded address answers', status: s === 200 ? true : s === 'refused here' ? 'BLOCKED' : false, finding: s === 'refused here' ? `${new URL(src).host} is not reachable from this environment` : `Answers ${s}` }); }
out.save().filter((r) => r.status === 'FAIL').forEach((r) => console.log(r.id, '–', r.finding));
