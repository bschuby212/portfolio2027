/* Every page at every width in the brief plus both sides of each CSS breakpoint: sideways scroll, cut text, colliding text,
   squashed pictures, tiny text and small touch targets.   PASS=pass1 node layout.mjs [routes] */
import { chromium, CONTENT, BASE, path, pool, settle } from './lib.mjs';
import { recorder, slug } from './record.mjs';

const WIDTHS = [320, 360, 375, 390, 393, 414, 430, 480, 600, 767, 768, 809, 810, 820, 834, 1024, 1180, 1199, 1200, 1280, 1366, 1439, 1440, 1536, 1728, 1920, 2560, 3440];
const HEIGHTS = { 320: 568, 390: 844, 768: 1024, 1280: 800, 1440: 900, 1920: 1080, 2560: 1440, 3440: 1440 };
const routes = process.argv[2] ? process.argv[2].split(',') : [...CONTENT, '404'];
const out = recorder('layout', 'Chromium, page resized to this width and measured');

const measure = () => {
  const vw = document.documentElement.clientWidth;
  const name = (el) => { const t = (el.innerText || el.alt || '').trim().replace(/\s+/g, ' ').slice(0, 50); return `${el.tagName.toLowerCase()}${el.className && el.className.baseVal === undefined ? `.${String(el.className).split(' ')[0]}` : ''}${t ? ` "${t}"` : ''}`; };
  const shown = (el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && el.getClientRects().length;
  // Things that move, scroll or spin on purpose
  const MOVING = '.pn-slot, .pn-sr, .skip-link, .sr-only, .pg-root, [data-c="lets-talk"], [data-c="marquee"], .marquee, [data-c="logo-row"], .work-shots, [data-c="covers"] ul, [data-c="showcase"], .helix, [data-c="helix"], .pg-wall, [data-c="book"], [data-c="game"], [data-c="album"], [data-c="toolkit"], [data-flip-card], [data-c="section-index"], .buddy-card, [data-c="buddy-card"], .pn-music, [aria-hidden="true"], .go-label';
  const texts = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) {
    const el = n.parentElement;
    if (!n.data.trim() || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName) || el.closest(MOVING) || !shown(el)) continue;
    // Word by word, so the spaces that hang off the end of a wrapped line are not counted as text
    const range = document.createRange(), rects = [];
    for (const w of n.data.matchAll(/\S+/g)) { range.setStart(n, w.index); range.setEnd(n, w.index + w[0].length); rects.push(...[...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1)); }
    if (rects.length) texts.push({ el, n, rects, box: { l: Math.min(...rects.map((r) => r.left)), r: Math.max(...rects.map((r) => r.right)), t: Math.min(...rects.map((r) => r.top)), b: Math.max(...rects.map((r) => r.bottom)) } });
  }
  const cut = [];
  for (const t of texts) {
    if (t.box.r > vw + 1 || t.box.l < -1) { cut.push(`${name(t.el)} runs ${Math.round(Math.max(t.box.r - vw, -t.box.l))}px off screen`); continue; }
    for (let p = t.el; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.overflowX === 'visible' && s.overflowY === 'visible') { if (s.position === 'fixed') break; continue; }
      const r = p.getBoundingClientRect();
      if (t.box.r > r.right + 2 || t.box.l < r.left - 2 || t.box.b > r.bottom + 5 || t.box.t < r.top - 5) { cut.push(`${name(t.el)} is cut by ${name(p).split(' "')[0]}`); break; }
      if (s.position === 'fixed') break;   // nothing above a fixed box can clip it
    }
  }
  const blocks = new Map();
  for (const t of texts) {
    let b = t.el; while (b.parentElement && ['inline', 'contents'].includes(getComputedStyle(b).display)) b = b.parentElement;
    if (!blocks.has(b)) blocks.set(b, []); blocks.get(b).push(...t.rects);
  }
  const list = [...blocks].filter(([b]) => { for (let p = b; p; p = p.parentElement) if (/fixed|sticky/.test(getComputedStyle(p).position)) return false; return true; });
  const hits = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    if (list[i][0].contains(list[j][0]) || list[j][0].contains(list[i][0])) continue;
    if (list[i][1].some((a) => list[j][1].some((b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > Math.max(5, 0.3 * Math.min(a.height, b.height))))) hits.push(`${name(list[i][0])} and ${name(list[j][0])}`);
  }
  const squashed = [...document.images].filter((i) => shown(i) && i.naturalWidth && getComputedStyle(i).objectFit === 'fill').filter((i) => { const a = i.offsetWidth / i.offsetHeight, b = i.naturalWidth / i.naturalHeight; return i.offsetWidth > 8 && Math.abs(a / b - 1) > 0.03; }).map((i) => `${i.currentSrc.split('/').pop()} ${i.offsetWidth}×${i.offsetHeight}`);
  const tiny = [...new Set(texts.filter((t) => parseFloat(getComputedStyle(t.el).fontSize) < 12).map((t) => `${name(t.el)} ${getComputedStyle(t.el).fontSize}`))];
  // WCAG 2.2 target size: 24px, or enough space around it. Links inside a sentence are exempt.
  const targets = [...document.querySelectorAll('a[href], button, input, [role="button"], [tabindex="0"]')].filter((el) => shown(el) && !el.closest('[inert]') && getComputedStyle(el).pointerEvents !== 'none').map((el) => ({ el, r: el.getBoundingClientRect() })).filter(({ r }) => r.width && r.height && r.right > 0 && r.left < vw);
  const small = targets.filter(({ el, r }) => (r.width < 24 || r.height < 24) && !(el.tagName === 'A' && el.closest('p') && el.closest('p').innerText.trim() !== el.innerText.trim())
    && targets.some((o) => o.el !== el && !o.el.contains(el) && !el.contains(o.el) && Math.hypot((o.r.left + o.r.right - r.left - r.right) / 2, (o.r.top + o.r.bottom - r.top - r.bottom) / 2) < 24)).map(({ el, r }) => `${name(el)} ${Math.round(r.width)}×${Math.round(r.height)}`);
  const wide = [];
  if (document.documentElement.scrollWidth > vw) document.querySelectorAll('body *').forEach((e) => { const r = e.getBoundingClientRect(); if (r.right > vw + 1 && wide.length < 4) wide.push(name(e)); });
  return { over: document.documentElement.scrollWidth - vw, wide, cut: [...new Set(cut)], hits: [...new Set(hits)], squashed: [...new Set(squashed)], tiny, small: [...new Set(small)], broken: [...document.images].filter((i) => shown(i) && i.complete && !i.naturalWidth).map((i) => i.src) };
};

const browser = await chromium.launch();
await pool(routes, 4, async (route) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + path(route), { waitUntil: 'load' });
  await page.addStyleTag({ content: '[data-appear],[data-appear-inview]{opacity:1!important;transform:none!important}' });
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: HEIGHTS[width] || 900 });
    await settle(page, { step: 3, wait: 12 });
    const m = await page.evaluate(measure);
    const add = (key, category, requirement, bad, note = '') => out.add({ id: `${slug(route)}-W${width}-${key}`, category, route: path(route), component: 'Page', viewport: { width, height: HEIGHTS[width] || 900 }, browser: 'Chromium', requirement, status: !bad.length, finding: bad.slice(0, 6).join('; ') + note });
    add('SCROLLX', 'Responsive design', 'No sideways scroll', m.over > 0 ? [`${m.over}px wider than the screen`, ...m.wide] : []);
    add('CUT', 'Responsive design', 'No text cut off or running out of its box', m.cut);
    add('OVERLAP', 'Responsive design', 'No text on top of other text', m.hits);
    add('SQUASH', 'Images and assets', 'No stretched or squashed pictures', m.squashed);
    add('BROKEN', 'Images and assets', 'No broken pictures', m.broken);
    add('TINY', 'Visual design', 'No text under 12px', m.tiny);
    if (width < 1200) add('TOUCH', 'Mobile usability', 'Touch targets are 24px or have room around them', m.small);
  }
  await page.close();
});
await browser.close();
const all = out.save();
const fails = {};
all.filter((r) => r.status === 'FAIL').forEach((r) => { const k = `${r.route} ${r.id.split('-').pop()} ${r.finding}`; (fails[k] ||= []).push(r.viewport.width); });
Object.entries(fails).sort().forEach(([k, w]) => console.log(`[${w.length > 6 ? `${w[0]}…${w.at(-1)} ×${w.length}` : w}]`, k.slice(0, 330)));
