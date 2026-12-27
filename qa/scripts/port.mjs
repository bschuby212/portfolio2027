/* Case studies next to the live Framer site: the same text, pictures, order, sizes and type styles?
   Differences we made on purpose are listed, not hidden.   BASE=… PASS=… node port.mjs [routes] */
import { readFileSync } from 'node:fs';
import { chromium, BASE, ROOT, path, pool, settle } from './lib.mjs';
import { recorder, slug } from './record.mjs';
const LIVE = 'https://blakeschubert.com';
const ALL = ['healthy-mind-map', 'healthy-mind-map-summary', 'vbss-2026', 'vendor-bridge-summary', 'altrionconnect', 'allcampus', 'american-first-finance', 'iridium-outcomes', 'blossom', 'buddy', 'robot-animation', 'saturday-design-system'];
const routes = process.argv[2] ? process.argv[2].split(',') : ALL, WIDTHS = [1440, 1000, 390];
const out = recorder(process.env.PART ? `port-${process.env.PART}` : 'port', 'Live Framer page and this build opened side by side');
const intended = JSON.parse(readFileSync(`${ROOT}/qa/data/intended-copy.json`));
const read = () => {
  const items = [], shown = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && e.getClientRects().length;
  const SKIP = '.sr-only, .skip-link, script, style, noscript, [data-c="next-link"], .next-menu, [data-c="lets-talk"], [data-c="section-index"], #__framer-badge-container, iframe';
  for (const e of document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,img,video,.go-label')) {
    if (e.closest(SKIP) || !shown(e)) continue; const r = e.getBoundingClientRect(), s = getComputedStyle(e), at = { y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left) };
    if (/IMG|VIDEO/.test(e.tagName)) { const src = (e.currentSrc || e.src || '').split('?')[0].split('/').pop(); if (r.width > 20) items.push({ kind: 'picture', key: src.replace(/\.\w+$/, '').replace(/-\d{3,4}$/, ''), row: !!e.closest('li'), ...at }); }
    else { if (e.tagName === 'LI' && e.querySelector('p')) continue; const t = e.innerText.replace(/\s+/g, ' ').trim(); if (!t) continue; let k = e; while (k.firstElementChild && k.children.length === 1 && k.firstElementChild.textContent.trim() === k.textContent.trim()) k = k.firstElementChild; const c = getComputedStyle(k); const g = document.createRange(); g.selectNodeContents(e); const q = g.getBoundingClientRect(); at.x = Math.round(q.left); at.w = Math.round(q.width); items.push({ kind: 'text', key: t, style: [c.fontFamily.split(',')[0].replace(/"/g, ''), c.fontSize, c.fontWeight, c.lineHeight, c.letterSpacing, c.textAlign].join(' '), color: c.color, ...at }); }
  }
  // drifting rows repeat their pictures to fill the width; one of each is enough
  const once = new Set(); const kept = items.filter((x) => { if (/^(Next|Let.s Talk)$/.test(x.key)) return false; if (!x.row) return true; if (once.has(x.key)) return false; once.add(x.key); return true; });
  return { items: kept, height: document.documentElement.scrollHeight };
};
/** Where this build differs from Framer on purpose. The difference stays in the record next to the reason. */
const ON_PURPOSE = {
  'BUDDY-(1440|1000|390)-(CONTENT|EXTRA)': 'The dot between “PET” and “CUDDLER” was a Japanese character that needs a system font; it is now a normal middle dot',
  'VENDOR-BRIDGE-SUMMARY-1000-EXTRA': 'Tablet had no way to the full case study; it now has the same button as desktop',
  'BUDDY-390-HEIGHT': 'The trading card was cut off on both sides on phones; it now fits, so the page is shorter',
  'BLOSSOM-1000-TYPE': 'Workflow labels were 11px on tablet, below the smallest size in the type scale; now 12px',
  'HEALTHY-MIND-MAP-1000-(HEIGHT|ORDER|CONTENT|SIZE|EXTRA)': 'On Framer’s tablet page “The Starting Point” was cut off by the section below it, “Your Collection & Progress” was missing, and there was a blank gap where a second copy of the clip failed to show; both sections are readable and the clip is there once',
  'HEALTHY-MIND-MAP-SUMMARY-1000-(CONTENT|ORDER|EXTRA)': 'Framer’s tablet page still had an older introduction without a link to the full case study; tablet now has the same introduction and button as desktop',
  'HEALTHY-MIND-MAP-390-ORDER': 'On Framer’s phone page “Beyond Gamification” came before gamification was introduced; it now sits where desktop has it',
  'HEALTHY-MIND-MAP-(1440|1000)-PLACE': 'On Framer the first line of the roadmap list was missing its bullet; it now lines up with the rest of the list',
  'HEALTHY-MIND-MAP-1440-EXTRA': 'The clip is on the live page too, but Framer loads it from a service this test machine cannot reach',
  '(HEALTHY-MIND-MAP|VENDOR-BRIDGE)-SUMMARY-(1440|390)-(TYPE|PLACE)': 'The case study button uses the button style of the new home page',
  '(ALTRIONCONNECT|AMERICAN-FIRST-FINANCE|IRIDIUM-OUTCOMES)-1000-(CONTENT|ORDER|EXTRA|PLACE)': 'Framer’s tablet page showed the All Campus introduction by mistake; it now shows the right project',
};

const why = (id) => Object.entries(ON_PURPOSE).find(([k]) => new RegExp(`^PORT-${k}$`).test(id))?.[1];
const browser = await chromium.launch();
const norm = (t) => t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/[\u00a0\s]+/g, ' ').replace(/^• ?/, '').trim();
const fixed = (t) => { let s = norm(t); for (const c of intended.changed) if (c.from && s.includes(norm(c.from))) s = s.split(norm(c.from)).join(norm(c.to)); return s; };
const words = (t) => new Set(norm(t).toLowerCase().match(/[a-z0-9]+/g) || []); const near = (a, b) => { const A = words(a), B = words(b); let n = 0; for (const x of A) if (B.has(x)) n += 1; return n / Math.max(A.size, B.size, 1); };
await pool(routes.flatMap((r) => WIDTHS.map((w) => [r, w])), 4, async ([route, width]) => {
  const got = {};
  for (const [name, base] of [['live', LIVE], ['mine', BASE]]) for (let tryNo = 0; tryNo < 3; tryNo++) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    try { await page.goto(base + path(route), { waitUntil: 'load', timeout: 40000 }); await page.waitForTimeout(1200); await settle(page, { step: 0.7, wait: 70 }); await page.waitForTimeout(900); got[name] = await page.evaluate(read); await page.close(); if (got[name].items.length > 4) break; } catch (e) { got[name] = { items: [], height: 0, error: e.message.split('\n')[0] }; await page.close(); }
  }
  const add = (o) => { const r = o.status === false && why(o.id); out.add(r ? { ...o, status: true, finding: `Different on purpose. ${r}. (${o.finding})` } : o); };
  const base = { category: 'Migration fidelity', route: path(route), viewport: `${width}×900`, browser: 'Chromium' }, id = `PORT-${slug(route)}-${width}`, { live, mine } = got;
  if (live.error || mine.error || live.items.length < 5) { out.add({ ...base, id: `${id}-OPEN`, component: 'Page', requirement: 'The live page opens for comparison', status: 'NOT_VERIFIED', finding: live.error || mine.error || 'The live page came back nearly empty' }); return; }
  const left = [...mine.items.entries()], missing = [], style = [], size = [], order = [], place = [];
  const pairs = [];
  for (const a of live.items) {
    let i = left.findIndex(([, b]) => b.kind === a.kind && (a.kind === 'picture' ? b.key === a.key : norm(b.key) === fixed(a.key)));
    if (i < 0 && a.kind === 'text') { let best = 0; left.forEach(([, b], j) => { if (b.kind === 'text') { const n = near(fixed(a.key), b.key); if (n > best) { best = n; if (n >= 0.6) i = j; } } }); }
    if (i < 0 && a.kind === 'text' && mine.items.some((b) => norm(b.key).includes(fixed(a.key)))) continue;   // two lines that are now one heading
    if (i < 0) { missing.push(`${a.kind} “${a.key.slice(0, 60)}”`); continue; }
    const [[, b]] = left.splice(i, 1);
    if (a.kind === 'text' && a.style !== b.style) style.push(`“${a.key.slice(0, 28)}” ${a.style} → ${b.style}`);
    if (Math.abs(a.w - b.w) > Math.max(6, a.w * 0.03) && a.kind === 'picture') size.push(`${a.key.slice(0, 10)} ${a.w}×${a.h} → ${b.w}×${b.h}`);
    // same left edge, middle or right edge, so reworded text of another length still lines up
    const off = Math.min(Math.abs(a.x - b.x), Math.abs(a.x + a.w / 2 - b.x - b.w / 2), Math.abs(a.x + a.w - b.x - b.w)); if (!a.row && off > 12) place.push(`“${a.key.slice(0, 28)}” ${Math.round(off)}px to the side`);
    pairs.push([a, b]);
  }
  // order as a visitor sees it, top to bottom; things side by side (under 60px apart) may swap
  pairs.sort((p, q) => p[0].y - q[0].y);
  for (let i = 0; i < pairs.length; i++) for (let j = i + 1; j < pairs.length; j++) { const [a, b] = pairs[i], [c, d] = pairs[j]; if (c.y - a.y > 60 && b.y - d.y > 60) order.push(`“${a.key.slice(0, 28)}” now comes after “${c.key.slice(0, 28)}”`); }
  const say = (l, ok) => (l.length ? `${l.length}: ${l.slice(0, 8).join(' | ')}` : ok);
  const n = (k) => live.items.filter((x) => x.kind === k).length;
  add({ ...base, id: `${id}-CONTENT`, component: 'Text and pictures', requirement: 'Every text and picture on the Framer page is here', status: !missing.length, finding: say(missing, `${n('text')} texts and ${n('picture')} pictures, all present`) });
  add({ ...base, id: `${id}-ORDER`, component: 'Text and pictures', requirement: 'In the same order', status: !order.length, finding: say(order, 'Same order') });
  add({ ...base, id: `${id}-PLACE`, component: 'Text and pictures', requirement: 'At the same place across the page (within 12px)', status: !place.length, finding: say(place, 'Same places') });
  add({ ...base, id: `${id}-TYPE`, component: 'Text', requirement: 'Same font, size, weight, line height and alignment', status: !style.length, finding: say(style, 'Same type styles') });
  add({ ...base, id: `${id}-SIZE`, component: 'Pictures', requirement: 'Drawn at the same size (within 3%)', status: !size.length, finding: say(size, 'Same sizes') });
  add({ ...base, id: `${id}-HEIGHT`, component: 'Page', requirement: 'Page length within 2%', status: Math.abs(live.height - mine.height) / live.height <= 0.02, finding: `Framer ${live.height}px, here ${mine.height}px` });
  if (left.length) add({ ...base, id: `${id}-EXTRA`, component: 'Text and pictures', requirement: 'Nothing here that Framer does not have', status: false, finding: say(left.map(([, b]) => `${b.kind} “${b.key.slice(0, 40)}”`), '') });
});
await browser.close();
out.save().filter((r) => r.status !== 'PASS').sort((a, b) => a.id.localeCompare(b.id)).forEach((r) => console.log(r.id, r.status === 'FAIL' ? '' : r.status, '–', r.finding));
