/* Full page and first screen pictures.  BASE=… node shots.mjs <out folder> [widths] [routes] */
import { mkdirSync } from 'node:fs';
import { chromium, CONTENT, BASE, path, pool, settle } from './lib.mjs';
const [out, w = '390,768,1280,1440,1920', r] = process.argv.slice(2);
const HEIGHT = { 320: 568, 390: 844, 768: 1024, 1280: 800, 1440: 900, 1920: 1080 };
const routes = r ? r.split(',') : [...CONTENT, '404'];
if (!process.env.BASE) throw new Error('Set BASE, so it is clear which build these pictures show');
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const jobs = routes.flatMap((route) => w.split(',').map((width) => [route, +width]));
await pool(jobs, 4, async ([route, width]) => {
  const context = await browser.newContext({ viewport: { width, height: HEIGHT[width] || 900 }, hasTouch: width < 810, isMobile: width < 810 });
  const page = await context.newPage();
  try {
    await page.goto(BASE + path(route), { waitUntil: 'load', timeout: 45000 });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${out}/${route}-${width}-fold.jpg`, quality: 80, type: 'jpeg' });
    await settle(page);
    await page.screenshot({ path: `${out}/${route}-${width}-full.jpg`, quality: 78, type: 'jpeg', fullPage: true });
  } catch (e) { console.log(route, width, e.message.split('\n')[0]); }
  await context.close();
});
await browser.close();
console.log(`${jobs.length * 2} pictures in ${out}`);
