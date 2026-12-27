/* Lighthouse, three runs per page on a simulated phone (slow 4G, 4x slower CPU) and on desktop; medians are what counts.
   PASS=… node perf.mjs [routes] [runs] [mobile,desktop]   Results are added to qa/data/<pass>/perf-runs-*.json, so it can be run in parts. */
import { launch } from 'chrome-launcher';
import lighthouse, { desktopConfig } from 'lighthouse';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { BASE, CONTENT, ROOT, path } from './lib.mjs';
import { BUILD, PASS } from './record.mjs';
const [r, n = '3', forms = 'mobile,desktop'] = process.argv.slice(2);
const routes = r && r !== 'all' ? r.split(',') : CONTENT.filter((x) => x !== 'test');
const dir = `${ROOT}/qa/data/${PASS}`, file = `${dir}/perf-runs-${process.pid}.json`;
mkdirSync(dir, { recursive: true });
const chrome = await launch({ chromePath: '/opt/pw-browsers/chromium', chromeFlags: ['--headless=new', '--no-sandbox', '--mute-audio'] });
for (const route of routes) for (const form of forms.split(',')) for (let i = 0; i < +n; i++) {
  try {
    const { lhr } = await lighthouse(BASE + path(route), { port: chrome.port, logLevel: 'error', output: 'json' }, form === 'desktop' ? desktopConfig : undefined);
    const a = lhr.audits, c = lhr.categories, num = (k) => Math.round((a[k]?.numericValue ?? NaN) * 1000) / 1000;
    const row = { route, form, at: lhr.fetchTime, build: BUILD, lighthouse: lhr.lighthouseVersion, error: lhr.runtimeError?.code,
      perf: Math.round((c.performance.score ?? NaN) * 100), a11y: Math.round(c.accessibility.score * 100), best: Math.round(c['best-practices'].score * 100), seo: Math.round(c.seo.score * 100),
      fcp: num('first-contentful-paint'), lcp: num('largest-contentful-paint'), tbt: num('total-blocking-time'), cls: num('cumulative-layout-shift'), si: num('speed-index'), bytes: num('total-byte-weight'),
      failed: Object.values(a).filter((x) => x.score !== null && x.score < 0.9 && !['informative', 'manual', 'notApplicable'].includes(x.scoreDisplayMode)).map((x) => `${x.id}${x.displayValue ? ` (${x.displayValue})` : ''}`) };
    const all = existsSync(file) ? JSON.parse(readFileSync(file)) : [];
    all.push(row); writeFileSync(file, JSON.stringify(all));
    console.log(route, form, i + 1, 'perf', row.perf, 'a11y', row.a11y, 'best', row.best, 'seo', row.seo, 'lcp', Math.round(row.lcp), 'cls', row.cls, 'tbt', Math.round(row.tbt), `${Math.round(row.bytes / 1024)}KB`);
  } catch (e) { console.log(route, form, 'ERROR', e.message); }
}
await chrome.kill();
