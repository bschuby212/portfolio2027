/* One full QA pass: node qa/scripts/run.mjs <pass name>   Results go to qa/data/<pass name>/.
   Builds the site, serves it like Vercel, and runs every suite in groups small enough not to slow each other down.
   Lighthouse runs last, two pages at a time, because anything else running would spoil its numbers. SKIP=perf,engines leaves some out. */
import { execSync, spawn } from 'node:child_process';
import { CONTENT, ROOT } from './lib.mjs';
const pass = process.argv[2]; if (!pass) { console.log('Name the pass, for example: node qa/scripts/run.mjs pass4'); process.exit(1); }
const port = process.env.PORT || 5302, skip = (process.env.SKIP || '').split(',');
if (!skip.includes('build')) execSync('npm run build', { cwd: ROOT, stdio: 'inherit' });
const server = spawn('node', ['qa/scripts/serve.mjs', port, 'dist'], { cwd: ROOT, stdio: 'ignore' });
const env = { ...process.env, PASS: pass, BASE: `http://localhost:${port}`, DIST: `${ROOT}/dist` };
const run = (script, args = [], more = {}) => new Promise((done) => {
  const start = Date.now(), p = spawn('node', [`qa/scripts/${script}.mjs`, ...args], { cwd: ROOT, env: { ...env, ...more } }); let text = '';
  p.stdout.on('data', (d) => { text += d; }); p.stderr.on('data', (d) => { text += d; });
  p.on('close', () => { console.log(`\n── ${script} ${args.join(' ')} (${Math.round((Date.now() - start) / 1000)}s)\n${text.trim()}`); done(); });
});
const half = (list) => { const a = list.filter((_, i) => i % 2 === 0), b = list.filter((_, i) => i % 2); return [a.join(','), b.join(',')]; };
const groups = [
  () => [run('layout')],
  () => [run('seo'), run('links'), run('engineering')],
  () => [run('a11y'), run('content'), run('type')],
  () => [run('assets'), run('resilience')],
  () => [run('interactions', [], { PART: '1/2' }), run('interactions', [], { PART: '2/2' })],
  () => half(['healthy-mind-map', 'healthy-mind-map-summary', 'vbss-2026', 'vendor-bridge-summary', 'altrionconnect', 'allcampus', 'american-first-finance', 'iridium-outcomes', 'blossom', 'buddy', 'robot-animation', 'saturday-design-system']).map((r, i) => run('port', [r], { PART: `${i + 1}` })),
  ...(skip.includes('engines') ? [] : [() => half(CONTENT).flatMap((r, i) => [run('engines', ['firefox', r], { PART: `${i * 2 + 1}` }), run('engines', ['webkit', r], { PART: `${i * 2 + 2}` })])]),
  ...(skip.includes('perf') ? [] : [() => half(CONTENT.filter((r) => r !== 'test')).map((r) => run('perf', [r, '3']))]),
];
await new Promise((r) => setTimeout(r, 700));
for (const g of groups) await Promise.all(g());
server.kill();
