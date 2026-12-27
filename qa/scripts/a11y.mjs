/* Accessibility: axe (WCAG 2.2 A and AA) at two sizes, then the things axe cannot judge: headings, landmarks, names, keyboard, focus, zoom.  */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { chromium, CONTENT, EMBEDS, BASE, path, pool, settle } from './lib.mjs';
import { recorder, slug } from './record.mjs';
const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const routes = process.argv[2] ? process.argv[2].split(',') : [...CONTENT, ...EMBEDS, '404'];
const out = recorder('a11y', 'axe-core and scripted checks in Chromium');
const browser = await chromium.launch();
const AREAS = { 'color-contrast': 'Text contrast is at least 4.5:1 (3:1 when large)', 'image-alt': 'Pictures have alternative text', 'button-name': 'Buttons have a name', 'link-name': 'Links have a name', 'frame-title': 'Frames have a title', 'aria-hidden-focus': 'Hidden content cannot take focus', 'nested-interactive': 'No control inside another control', 'target-size': 'Targets are 24px or spaced (WCAG 2.2)', 'meta-viewport': 'Zoom is not blocked', 'scrollable-region-focusable': 'Scrolling areas work from the keyboard', label: 'Fields have labels', list: 'Lists use list markup' };

await pool(routes, 4, async (route) => {
  for (const width of [390, 1000, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, bypassCSP: true });
    const page = await context.newPage();
    await page.goto(BASE + path(route), { waitUntil: 'load' });
    await settle(page, { step: 1, wait: 40 });
    await page.waitForTimeout(700);
    const add = (key, requirement, status, finding, category = 'Accessibility') => out.add({ id: `${slug(route)}-A11Y-W${width}-${key}`, category, route: path(route), component: 'Page', viewport: { width, height: 900 }, browser: 'Chromium', requirement, status, finding });
    await page.addScriptTag({ content: axe });
    const found = await page.evaluate(() => axe.run({ iframes: false, exclude: [['iframe']] }, { iframes: false, runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'], resultTypes: ['violations'] }).then((r) => r.violations.map((v) => ({ id: v.id, impact: v.impact, tags: v.tags, n: v.nodes.length, nodes: v.nodes.slice(0, 5).map((x) => `${x.target.join(' ')} ${(x.any[0]?.message || x.all[0]?.message || x.none[0]?.message || '').slice(0, 130)}`) }))));
    const rules = new Map(found.map((v) => [v.id, v]));
    for (const [rule, text] of Object.entries(AREAS)) { const v = rules.get(rule); rules.delete(rule); add(`AXE-${slug(rule)}`, text, !v, v ? `${v.n}: ${v.nodes.join(' | ')}` : ''); }
    const rest = [...rules.values()];
    add('AXE-OTHER', 'No other axe finding (all WCAG A/AA and best practice rules)', !rest.length, rest.map((v) => `${v.id} (${v.impact}) ${v.n}: ${v.nodes.slice(0, 2).join(' | ')}`).join(' || '));

    const m = await page.evaluate(() => {
      const shown = (e) => e.checkVisibility({ visibilityProperty: true }) && e.getClientRects().length;
      const heads = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(shown).map((h) => [+h.tagName[1], h.innerText.trim().replace(/\s+/g, ' ').slice(0, 60)]);
      return { heads, main: document.querySelectorAll('main').length, nav: [...document.querySelectorAll('nav')].filter(shown).length, lang: document.documentElement.lang,
        alts: [...document.images].filter((i) => shown(i) && !i.closest('[aria-hidden="true"]') && i.offsetWidth > 150 && !i.alt.trim() && !i.closest('a, button')?.innerText.trim() /* named by its own text */ && !i.closest('[role="group"][aria-label]') /* named by its group */).map((i) => i.currentSrc.split('/').pop()) };
    });
    if (!EMBEDS.includes(route)) {
      const h1 = m.heads.filter(([l]) => l === 1);
      add('H1', 'One descriptive main heading', h1.length === 1, h1.length === 1 ? h1[0][1] : `${h1.length} main headings${h1.length ? `: ${h1.map((h) => h[1]).join(' / ')}` : ''}`);
      const jumps = m.heads.filter(([l], i) => l > (i ? m.heads[i - 1][0] : 0) + 1).map(([l, t]) => `h${l} "${t}"`);
      add('HEADINGS', 'Heading levels do not skip', !jumps.length, jumps.join('; '));
      add('MAIN', 'Main content is marked as main', m.main === 1, `${m.main} main elements`);
      add('ALT', 'Large pictures are described', !m.alts.length, m.alts.length ? `${m.alts.length} without a description: ${m.alts.slice(0, 6).join(', ')}` : '');
    }
    const frames = await page.evaluate(() => [...document.querySelectorAll('iframe')].filter((f) => !f.title.trim() && !f.closest('[aria-hidden="true"]')).map((f) => f.src));
    add('FRAMES', 'Every embedded page has a name', !frames.length, frames.join(', '));
    add('LANG', 'Page language is set', m.lang === 'en', m.lang);

    if (width !== 1000 && !EMBEDS.includes(route)) {
      await page.evaluate(() => { scrollTo(0, 0); document.activeElement?.blur(); });
      const trail = [], seen = new Set(); let unseen = [], hidden = [], stuck = false;
      for (let i = 0; i < 90; i++) {
        await page.keyboard.press('Tab');
        const f = await page.evaluate(() => {
          const e = document.activeElement; if (!e || e === document.body) return null;
          e.dataset.qaTab ||= String(Math.random());
          const s = getComputedStyle(e), r = e.getBoundingClientRect(), ring = (x) => { const c = getComputedStyle(x); return (c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0) || /inset|rgb/.test(c.boxShadow); };
          return { key: e.dataset.qaTab, frame: e.tagName === 'IFRAME', name: (e.getAttribute('aria-label') || e.innerText || e.title || e.querySelector('img')?.alt || '').trim().replace(/\s+/g, ' ').slice(0, 40), tag: e.tagName.toLowerCase(), ring: ring(e) || ring(e.parentElement) || (e.firstElementChild && ring(e.firstElementChild)), shown: s.visibility !== 'hidden' && r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth };
        });
        if (!f) break;
        if (f.frame) continue;
        if (seen.has(f.key)) { stuck = i < 2; break; }
        seen.add(f.key); trail.push(`${f.tag}:${f.name}`);
        if (!f.ring) unseen.push(`${f.tag} "${f.name}"`);
        if (!f.shown) hidden.push(`${f.tag} "${f.name}"`);
      }
      add('KEYS', 'Everything can be reached with Tab and nothing traps focus', trail.length > 0 && !stuck, `${trail.length} stops: ${trail.slice(0, 8).join(', ')}`);
      add('FOCUS', 'Focus is always visible', !unseen.length, unseen.slice(0, 6).join('; '));
      add('FOCUSHIDDEN', 'Focus never lands on something off screen or hidden', !hidden.length, hidden.slice(0, 6).join('; '));
      const first = trail[0] || '';
      add('SKIP', 'First stop is a skip link', /skip to/i.test(first), first);
    }
    await context.close();
  }
});
// 200% and 400% zoom are the same as a window half and a quarter as wide.
await browser.close();
const all = out.save(), fails = {};
all.filter((r) => r.status === 'FAIL').forEach((r) => { (fails[`${r.id.split(/-W\d+-/)[1]}`] ||= []).push(`${r.route}@${r.viewport.width} ${r.finding.slice(0, +process.env.LONG || 170)}`); });
Object.entries(fails).forEach(([k, v]) => { console.log(`\n${k} ×${v.length}`); v.slice(0, +process.env.MAX || 9).forEach((x) => console.log('   ', x)); });
