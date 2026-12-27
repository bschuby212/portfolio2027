/* Saves the visible text, links and images of every page, in order, at three layouts.  BASE=… node text.mjs <out.json> [routes] */
import { writeFileSync } from 'node:fs';
import { chromium, CONTENT, EMBEDS, BASE, path, pool, settle } from './lib.mjs';
const [out, r] = process.argv.slice(2);
const routes = r ? r.split(',') : [...CONTENT, ...EMBEDS];
const browser = await chromium.launch();
const result = {};
await pool(routes.flatMap((x) => [1440, 1000, 390].map((w) => [x, w])), 5, async ([route, width]) => {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  try {
    const res = await page.goto(BASE + path(route), { waitUntil: 'load', timeout: 45000 });
    await page.waitForTimeout(800);
    await settle(page, { wait: 30 });
    result[`${route}@${width}`] = { status: res.status(), ...(await page.evaluate(() => {
      const shown = (el) => el.checkVisibility({ visibilityProperty: true }) && el.getClientRects().length;
      const text = [], walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const block = (n) => { let e = n.parentElement; while (e && ['inline', 'inline-block', 'contents'].includes(getComputedStyle(e).display)) e = e.parentElement; return e; };
      let last = null;
      for (let n; (n = walker.nextNode());) {
        if (!n.data.trim() || !shown(n.parentElement) || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentElement.tagName)) continue;
        const b = block(n);
        if (b === last) text[text.length - 1] += n.data; else text.push(n.data);
        last = b;
      }
      return {
        text: text.map((t) => t.replace(/\s+/g, ' ').trim()),
        links: [...document.querySelectorAll('a[href]')].filter(shown).map((a) => [a.innerText.trim().replace(/\s+/g, ' ').slice(0, 60), a.href, a.target, a.rel]),
        images: [...document.images].filter(shown).map((i) => (i.currentSrc || i.src).split('?')[0].split('/').pop()),
        media: [...document.querySelectorAll('video, iframe')].filter(shown).map((v) => v.currentSrc || v.src),
        title: document.title, description: document.querySelector('meta[name=description]')?.content,
        og: Object.fromEntries([...document.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"]')].map((m) => [m.getAttribute('property') || m.name, m.content])),
        height: document.documentElement.scrollHeight,
      };
    })) };
  } catch (e) { result[`${route}@${width}`] = { error: e.message.split('\n')[0] }; }
  await page.close();
});
await browser.close();
writeFileSync(out, JSON.stringify(result, null, 1));
console.log(Object.keys(result).length, 'layouts,', Object.values(result).filter((x) => x.error).length, 'failed');
