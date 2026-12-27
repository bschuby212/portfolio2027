/* Every word on every page: nothing lost since Framer, no spelling mistakes, one way of writing each name.
   Differences from Framer are only allowed if they are written down in qa/data/intended-copy.json.  Needs aspell for the spelling check. */
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { chromium, CONTENT, EMBEDS, BASE, ROOT, path, pool, settle } from './lib.mjs';
import { recorder, slug } from './record.mjs';
const out = recorder('content', 'Text read from the rendered page at 1440, 1000 and 390px');
const framer = JSON.parse(readFileSync(`${ROOT}/qa/data/framer-reference.json`));
const intended = JSON.parse(readFileSync(`${ROOT}/qa/data/intended-copy.json`));
const allowed = new Set(readFileSync(`${ROOT}/qa/data/dictionary.txt`, 'utf8').split('\n').map((w) => w.trim().toLowerCase()));
const RULES = [
  ['QUOTES', 'Curly quotes and apostrophes throughout', /[A-Za-z]'[A-Za-z]|"[A-Za-z]|[A-Za-z.,]"/],
  ['SPACES', 'No double spaces, no space before punctuation, a space after a colon', / {2}|\w [,.;!?](?:\s|$)|[a-z]:[A-Z]/],
  ['REPEAT', 'No word twice in a row', /\b(\w+) \1\b/i],
  ['DOTS', 'No stray double full stops', /(?<!\.)\.\.(?!\.)/],
  ['DATES', 'Date ranges use an en dash without spaces', /\d{2,4} ?(?:-| [–—] ) ?(?:Current|Present|\d)/i],
  ['NAMES', 'Names are written the way their owners write them', /\bGithub\b|\bChat GPT\b|\bVendorbridge\b|\bVendor Bridge\b|\bjavascript\b|\bkling ai\b|\bux\/ui\b|\bux\b/],
  ['PLACEHOLDER', 'No template or placeholder text', /lorem ipsum|framer\.link|\(Delete\)|your text here|sample text|I'm going to (?:put|write)/i],
];
const norm = (t) => t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[\u00a0\s]+/g, ' ').replace(/\u200b/g, '').trim();
const browser = await chromium.launch(), got = {};
await pool([...CONTENT, ...EMBEDS, '404'].flatMap((x) => [1440, 1000, 390].map((w) => [x, w])), 6, async ([route, width]) => {
  const page = await browser.newPage({ viewport: { width, height: 900 } }); await page.goto(BASE + path(route), { waitUntil: 'load' }); await page.waitForTimeout(500); await settle(page, { step: 1.5, wait: 20 }); await page.waitForTimeout(600);
  got[`${route}@${width}`] = await page.evaluate(() => {
    const shown = (el) => el.checkVisibility({ visibilityProperty: true }) && el.getClientRects().length;
    const text = [], walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), block = (n) => { let e = n.parentElement; while (e && ['inline', 'inline-block', 'contents'].includes(getComputedStyle(e).display)) e = e.parentElement; return e; };
    let last = null;
    for (let n; (n = walker.nextNode());) { if (!n.data.trim() || !shown(n.parentElement) || n.parentElement.closest('.pn-slot, .skip-link, script, style, noscript')) continue; const b = block(n); if (b === last) text[text.length - 1] += n.data; else text.push(n.data); last = b; }
    return { text: text.map((t) => t.replace(/[\t\n\r ]+/g, ' ').trim()), hidden: [...document.querySelectorAll('[style*="opacity:0"], [style*="opacity: 0"]')].map((e) => e.textContent.trim()).filter(Boolean), images: [...document.images].filter(shown).map((i) => (i.currentSrc || i.src).split('/').pop().replace(/-(1024|1600|3840)(?=\.)/, '')) };
  });
  await page.close();
});
await browser.close();
const spell = (t) => [...new Set(execFileSync('aspell', ['list', '-l', 'en_US', '--encoding=utf-8'], { input: norm(t) }).toString().split('\n').filter((w) => w && !allowed.has(w.toLowerCase())))];
for (const route of [...CONTENT, ...EMBEDS, '404']) {
  const at = [1440, 1000, 390].map((w) => got[`${route}@${w}`]), add = (key, category, requirement, status, finding = '') => out.add({ id: `${slug(route)}-${key}`, category, route: path(route), component: 'Text', viewport: '1440, 1000, 390', browser: 'Chromium', requirement, status, finding });
  const lines = [...new Set(at.flatMap((p) => p.text))], every = [...lines, ...new Set(at.flatMap((p) => p.hidden))];
  for (const [key, need, rule] of RULES) { const bad = (key === 'PLACEHOLDER' ? every : lines).filter((t) => rule.test(t)); add(key, 'Content and copy', need, !bad.length, bad.slice(0, 5).map((t) => { const m = t.match(rule); return `“…${t.slice(Math.max(0, m.index - 22), m.index + 28)}…”`; }).join(' ') + (bad.length > 5 ? ` and ${bad.length - 5} more` : '')); }
  const typos = spell(lines.join('\n')); add('SPELLING', 'Content and copy', 'No spelling mistakes', !typos.length, typos.join(', '));
  for (const width of [1440, 1000, 390]) {
    const old = framer[`${route}@${width}`]; if (!old?.text) { if (width === 1440 && route !== '404') add('FIDELITY', 'Migration fidelity', 'Same words as the Framer page', 'NOT_APPLICABLE', 'This page does not exist on Framer'); continue; }
    const mine = norm(got[`${route}@${width}`].text.join(' ¶ ')); const gone = (intended.removed[route] || []);
    const bad = old.text.map(norm).filter((t) => t && !/^(\W|[A-Z]\s?){1,3}$/.test(t)).filter((t) => { let now = t; for (const c of intended.changed) now = now.split(norm(c.from)).join(norm(c.to)); return !mine.includes(t) && !mine.includes(now) && !gone.some((g) => g.text && norm(g.text) === t); });
    if (process.env.DUMP) console.log(JSON.stringify([route, width, bad]));
    add(`FIDELITY-${width}`, 'Migration fidelity', `Every Framer sentence is still here at ${width}px, or its change is written down`, !bad.length, bad.slice(0, 6).map((t) => `“${t.slice(0, 90)}”`).join('; ') + (bad.length > 6 ? ` and ${bad.length - 6} more` : ''));
    if (route !== 'index' && old.images?.length) { const have = new Set(at.flatMap((p) => p.images).map((i) => i.split('.')[0].slice(0, 12))); const lost = [...new Set(old.images.map((i) => i.split('.')[0].slice(0, 12)))].filter((i) => !have.has(i) && !gone.some((g) => g.picture && i.startsWith(g.picture))); add(`PICTURES-${width}`, 'Migration fidelity', `Every Framer picture is still here at ${width}px`, !lost.length, lost.slice(0, 5).join(', ')); }
  }
}
out.save().filter((r) => r.status === 'FAIL').forEach((r) => console.log(r.id, '–', r.finding));
