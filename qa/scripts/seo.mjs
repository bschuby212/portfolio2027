/* Titles, descriptions, share cards, headings, canonical links, sitemap, robots and redirects, read from the served HTML. */
import { readFileSync, existsSync } from 'node:fs';
import { chromium, CONTENT, EMBEDS, SAME_AS, BASE, ROOT, path, pool } from './lib.mjs';
import { recorder, slug } from './record.mjs';
const out = recorder('seo', 'The served HTML and headers are read and checked');
const SITE = 'https://blakeschubert.com', HIDDEN = ['test'];
const add = (route, key, requirement, status, finding = '', component = 'Page head') => out.add({ id: `${slug(route)}-${key}`, category: 'SEO', route: path(route), component, viewport: 'Any', browser: 'HTTP and Chromium', requirement, status, finding });
const browser = await chromium.launch(), heads = {};
await pool([...CONTENT, ...EMBEDS], 6, async (route) => {
  const page = await browser.newPage(); const res = await page.goto(BASE + path(route), { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(200);
  heads[route] = { code: res.status(), ...(await page.evaluate(() => { const m = (s) => document.querySelector(s)?.content || ''; const shown = (e) => e.checkVisibility() && e.getClientRects().length; return { title: document.title, desc: m('meta[name="description"]'), canon: document.querySelector('link[rel=canonical]')?.href || '', lang: document.documentElement.lang, view: m('meta[name=viewport]'), robots: m('meta[name=robots]'), og: ['title', 'description', 'image', 'url', 'type'].map((k) => m(`meta[property="og:${k}"]`)), tw: m('meta[name="twitter:card"]'), alt: m('meta[property="og:image:alt"]'), h1: [...document.querySelectorAll('h1')].filter(shown).map((e) => e.innerText.trim()), icon: document.querySelector('link[rel~=icon]')?.href, ids: Object.entries([...document.querySelectorAll('[id]')].reduce((o, e) => ({ ...o, [e.id]: (o[e.id] || 0) + 1 }), {})).filter(([, n]) => n > 1).map(([k]) => k) }; })) };
  await page.close();
});
await browser.close();
const count = (k) => Object.values(heads).reduce((o, h) => ({ ...o, [h[k]]: (o[h[k]] || 0) + 1 }), {}), titles = count('title'), descs = count('desc');
const map = await (await fetch(`${BASE}/sitemap.xml`)).text(), robots = await (await fetch(`${BASE}/robots.txt`)).text();
for (const [route, h] of Object.entries(heads)) {
  const hidden = HIDDEN.includes(route) || /noindex/.test(h.robots);
  add(route, 'STATUS', 'The page answers 200', h.code === 200, `Answers ${h.code}`);
  add(route, 'TITLE', 'Its own title, 15 to 65 characters', h.title.length >= 15 && h.title.length <= 65 && titles[h.title] === 1, titles[h.title] > 1 ? `“${h.title}” is shared by ${titles[h.title]} pages` : `${h.title.length} characters: ${h.title}`);
  add(route, 'DESC', 'Its own description, 50 to 170 characters', h.desc.length >= 50 && h.desc.length <= 170 && descs[h.desc] === 1, descs[h.desc] > 1 ? `Shared by ${descs[h.desc]} pages, ${h.desc.length} characters` : `${h.desc.length} characters`);
  add(route, 'CANONICAL', 'Canonical link to its own address', h.canon.replace(/\/$/, '') === `${SITE}${path(SAME_AS[route] || route)}`.replace(/\/$/, ''), h.canon);
  add(route, 'SHARE', 'Share card has title, description, picture and address', h.og.every(Boolean) && !!h.tw && h.og[2].startsWith(SITE), h.og.every(Boolean) ? '' : `Missing: ${['title', 'description', 'image', 'url', 'type'].filter((_, i) => !h.og[i])}`);
  add(route, 'H1', 'Exactly one main heading', h.h1.length === 1, `${h.h1.length}: ${h.h1.join(' | ').slice(0, 120)}`, 'Headings');
  add(route, 'LANG', 'Language and mobile viewport are set, and zoom is allowed', h.lang === 'en' && /width=device-width/.test(h.view) && !/user-scalable=no|maximum-scale=1/.test(h.view));
  add(route, 'IDS', 'No id is used twice', !h.ids.length, h.ids.slice(0, 6).join(', '), 'Markup');
  const listed = map.includes(`<loc>${SITE}${path(route)}</loc>`);
  add(route, 'SITEMAP', 'Listed in the sitemap if public, left out and marked noindex if not', SAME_AS[route] ? !listed : hidden ? !listed && /noindex/.test(h.robots) : listed, hidden ? `Listed: ${listed}, robots: “${h.robots}”` : '');
}
const site = (key, req, status, finding, c = 'Site') => out.add({ id: `SITE-${key}`, category: 'SEO', route: 'All', component: c, viewport: 'Any', browser: 'HTTP', requirement: req, status, finding });
site('ROBOTS', 'robots.txt allows the site and names the sitemap', /Allow: \//.test(robots) && robots.includes(`${SITE}/sitemap.xml`), '');
const share = await fetch(`${BASE}/img/share.jpg`); site('SHAREPIC', 'The share picture loads', share.ok, `${share.status}, ${Math.round(+share.headers.get('content-length') / 1024)}KB`);
const icon = await fetch(heads.index.icon); site('ICON', 'The tab icon loads', icon.ok, `${icon.status}`);
const ico = await fetch(`${BASE}/favicon.ico`); site('FAVICO', '/favicon.ico answers, for search results and old browsers', ico.ok, `${ico.status}`);
const framer = JSON.parse(readFileSync(`${ROOT}/qa/data/framer-routes.json`));
for (const r of framer) { const x = await fetch(BASE + r); site(`OLD-${slug(r) || 'HOME'}`, `The Framer address ${r} still works`, x.ok, `${x.status}${x.redirected ? ` after a redirect to ${new URL(x.url).pathname}` : ''}`, 'Old addresses'); }
for (const [from, to] of [['/about.html', '/about'], ['/about/', '/about']]) { const x = await fetch(BASE + from, { redirect: 'manual' }); site(`REDIRECT-${slug(from)}`, `${from} redirects for good to ${to}`, [301, 308].includes(x.status) && new URL(x.headers.get('location'), BASE).pathname === to, `${x.status} ${x.headers.get('location')}`); }
const lost = await fetch(`${BASE}/this-page-does-not-exist`); site('404', 'An unknown address answers 404 with a helpful page', lost.status === 404 && /Back to home/.test(await lost.text()), `${lost.status}`);
out.save().filter((r) => r.status === 'FAIL').forEach((r) => console.log(r.id, '–', r.finding));
