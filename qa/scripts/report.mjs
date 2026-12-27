/* Turns the records in qa/data into the checklist, the inventories and the twelve reports.   node qa/scripts/report.mjs
   Numbers come from the records only. Judgements a person made (reviews, defects, open questions) come from qa/data/defects.json and qa/data/review.json. */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { CONTENT, EMBEDS, ROOT, ROUTES, path } from './lib.mjs';
const Q = `${ROOT}/qa`, PASSES = ['pass1', 'pass2', 'pass3'], NAME = { pass1: 'Pass 1', pass2: 'Pass 2', pass3: 'Pass 3' };
const json = (f) => JSON.parse(readFileSync(`${Q}/data/${f}`)), save = (f, d) => writeFileSync(`${Q}/data/${f}`, JSON.stringify(d, null, 1));
const review = json('review.json'), defects = json('defects.json'), copy = json('intended-copy.json'), framer = json('framer-routes.json'), assets = json('asset-inventory.json');
const perf = {}, checks = new Map();
for (const p of PASSES) { perf[p] = [];
  for (const f of existsSync(`${Q}/data/${p}`) ? readdirSync(`${Q}/data/${p}`).sort() : []) {
    const list = json(`${p}/${f}`); if (f.startsWith('perf-runs')) { perf[p].push(...list); continue; }
    for (const { id, status, finding, at, build, viewport, ...r } of list) {
      const c = checks.get(id) || { id, ...r, viewport: typeof viewport === 'object' ? `${viewport.width}×${viewport.height}` : viewport, evidence: {} };
      checks.set(id, c); c[p] = status; c.evidence[p] = { finding, at, build, record: `qa/data/${p}/${f}` };
    } } }
const all = [...checks.values()].sort((a, b) => a.category.localeCompare(b.category) || a.id.localeCompare(b.id));
for (const c of all) c.now = c.pass3 || 'NOT_RUN';

// Lighthouse becomes checks as well: the median of three runs against each target
const median = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
const med = (p, route, form) => { const r = perf[p].filter((x) => x.route === route && x.form === form && !x.error); if (!r.length) return null; const o = { runs: r.length, bytes: median(r.map((x) => x.bytes)) }; for (const k of ['perf', 'a11y', 'best', 'seo', 'fcp', 'lcp', 'tbt', 'cls', 'si']) o[k] = median(r.map((x) => x[k])); return o; };
const GOALS = [['perf', 'Performance score', (v, f) => v >= (f === 'desktop' ? 95 : 90), (f) => (f === 'desktop' ? '95 or more' : '90 or more')], ['a11y', 'Accessibility score', (v) => v >= 95, () => '95 or more'], ['best', 'Best practices score', (v) => v >= 95, () => '95 or more'], ['seo', 'SEO score', (v) => v >= 95, () => '95 or more'],
  ['fcp', 'First paint', (v) => v <= 1800, () => '1.8s or less'], ['lcp', 'Largest paint', (v) => v <= 2500, () => '2.5s or less'], ['tbt', 'Blocking time', (v) => v <= 200, () => '200ms or less'], ['cls', 'Layout shift', (v) => v <= 0.1, () => '0.1 or less']];
const AREA = { a11y: 'Accessibility', seo: 'SEO' }, show = (k, v) => (v == null ? '–' : ['fcp', 'lcp', 'si'].includes(k) ? `${(v / 1000).toFixed(2)}s` : k === 'tbt' ? `${Math.round(v)}ms` : k === 'cls' ? v.toFixed(3) : `${v}`);
for (const r of CONTENT) for (const form of ['mobile', 'desktop']) for (const [k, what, ok, goal] of GOALS) {
  const c = { id: `LH-${r.toUpperCase()}-${form.toUpperCase()}-${k.toUpperCase()}`, category: AREA[k] || 'Performance', route: path(r), component: 'Page', viewport: form === 'mobile' ? '412×823, slow 4G, 4x slower CPU' : '1350×940', browser: 'Chromium (Lighthouse)', requirement: `${what}: ${goal(form)}`, method: 'Lighthouse, median of three runs on the production build', evidence: {} };
  let any = false; for (const p of PASSES) { const m = med(p, r, form); if (!m) continue; any = true; c[p] = ok(m[k], form) ? 'PASS' : 'FAIL'; const x = perf[p].find((y) => y.route === r && y.form === form); c.evidence[p] = { finding: `${show(k, m[k])} (${m.runs} runs)`, at: x.at, build: x.build, record: `qa/data/${p}/perf-runs-*.json` }; }
  if (any) { c.now = c.pass3 || 'NOT_RUN'; all.push(c); }
}
writeFileSync(`${Q}/data/qa-checklist.json`, `[\n${all.map((c) => JSON.stringify(c)).join(',\n')}\n]`);

const CATS = ['Migration fidelity', 'Responsive design', 'Mobile usability', 'Visual design', 'Content and copy', 'Images and assets', 'Navigation', 'Interactive components', 'Animation', 'Performance', 'Accessibility', 'Browser compatibility', 'SEO', 'Engineering', 'Resilience', 'Security'];
const LABEL = { PASS: 'passed', FAIL: 'failed', BLOCKED: 'blocked', NOT_VERIFIED: 'not verified', NOT_APPLICABLE: 'not applicable' };
const tally = (list, p) => { const n = {}; for (const c of list) if (c[p]) n[c[p]] = (n[c[p]] || 0) + 1; return Object.keys(LABEL).filter((k) => n[k]).map((k) => `${n[k]} ${LABEL[k]}`).join(', ') || '–'; };
const esc = (s) => String(s ?? '').replace(/\|/g, '/').replace(/\s*\n\s*/g, ' ').replace(/</g, '&lt;'), cut = (s, n = 220) => (s.length > n ? `${s.slice(0, n)}…` : s);
const table = (head, rows) => (rows.length ? `| ${head.join(' | ')} |\n| ${head.map(() => '---').join(' | ')} |\n${rows.map((r) => `| ${r.map(esc).join(' | ')} |`).join('\n')}\n` : '_None._\n');
const inCat = (...c) => all.filter((x) => c.includes(x.category)), bullets = (l) => `${l.map((x) => `- ${x}`).join('\n')}\n`;
const dash = (cats = CATS) => table(['Category', 'Checks', ...PASSES.map((p) => NAME[p])], cats.map((c) => { const l = inCat(c); return [c, l.length, ...PASSES.map((p) => tally(l, p))]; }));
const builds = (p) => [...new Set(all.map((c) => c.evidence[p]?.build).filter(Boolean))], times = (p) => all.map((c) => c.evidence[p]?.at).filter(Boolean).sort();
const failing = (p, list = all) => list.filter((c) => c[p] === 'FAIL');
/** Same check on many pages or widths becomes one line. */
const grouped = (p, list, status = 'FAIL') => { const g = new Map(); for (const c of list.filter((x) => x[p] === status)) { const k = `${c.category}|${c.requirement}`; const e = g.get(k) || { c, routes: new Set(), n: 0 }; e.n += 1; e.routes.add(c.route || 'site-wide'); g.set(k, e); }
  return table(['Area', 'What should be true', 'Checks', 'Pages', 'Example'], [...g.values()].sort((a, b) => b.n - a.n).map((e) => [e.c.category, e.c.requirement, e.n, e.routes.size > 5 ? `${e.routes.size} pages` : [...e.routes].join(', '), cut(e.c.evidence[p].finding, 150)])); };
const evidenceOf = (d) => { if (!d.check) return []; const re = new RegExp(d.check); return all.filter((c) => re.test(c.id)); };
const shotsIn = (d) => (existsSync(`${Q}/screenshots/${d}`) ? readdirSync(`${Q}/screenshots/${d}`).filter((f) => /\.(webp|jpg|png)$/.test(f)) : []);
const write = (n, title, body) => writeFileSync(`${Q}/reports/${n}.md`, `# ${title}\n\n${body.trim()}\n`); mkdirSync(`${Q}/reports`, { recursive: true });
const S = (h, b) => `\n## ${h}\n\n${b}\n`;
const page = (r) => readFileSync(`${ROOT}/pages/${r}.html`, 'utf8'), tag = (s, re) => s.match(re)?.[1]?.replace(/&amp;/g, '&').replace(/&#39;/g, '’') || '';

// ── inventories
const vercel = JSON.parse(readFileSync(`${ROOT}/vercel.json`)), sitemap = readFileSync(`${ROOT}/dist/sitemap.xml`, 'utf8');
const routes = ROUTES.map((r) => { const h = page(r); return { route: path(r), kind: EMBEDS.includes(r) ? 'Full-screen embed' : 'Page', title: tag(h, /<title>([^<]*)/), description: tag(h, /name="description" content="([^"]*)/), onFramer: framer.includes(path(r)), inSitemap: sitemap.includes(`.com${path(r)}<`), components: [...new Set([...h.matchAll(/data-c="([a-z-]+)"/g)].map((m) => m[1]))], shared: [...new Set([...h.matchAll(/<!-- include:([\w-]+)/g)].map((m) => m[1]))], embeds: [...h.matchAll(/<iframe[^>]*src="([^"]+)/g)].map((m) => m[1]).filter((v, i, a) => a.indexOf(v) === i) }; });
save('route-inventory.json', routes);
const redirects = framer.map((f) => { const to = vercel.redirects?.find((x) => x.source === f); return { from: `https://blakeschubert.com${f}`, to: to ? to.destination : f, type: to ? 'permanent redirect' : 'same address', exists: ROUTES.includes((to ? to.destination : f).slice(1) || 'index') }; });
save('redirect-mapping.json', { note: 'Every address on the live Framer site and where it goes here. New pages are listed apart.', redirects, newHere: routes.filter((r) => !r.onFramer).map((r) => r.route) });
const comps = readdirSync(`${ROOT}/src/components`).filter((f) => f.endsWith('.js')).map((f) => f.replace('.js', '')); const usedOn = (c) => routes.filter((r) => r.components.includes(c) || r.shared.includes(c)).map((r) => r.route);
const links = new Set(all.filter((c) => /^LINK-/.test(c.id)).map((c) => c.id.split('-').at(-1)));

write('00-website-inventory', 'Website inventory', `Everything that was in scope. Machine-readable copies: \`qa/data/route-inventory.json\`, \`asset-inventory.json\`, \`redirect-mapping.json\`.
${S('Pages', table(['Address', 'Kind', 'Title', 'On Framer', 'In sitemap'], routes.map((r) => [r.route, r.kind, r.title, r.onFramer ? 'yes' : 'no', r.inSitemap ? 'yes' : 'no'])))}
${S('Components', table(['Component', 'Pages'], comps.map((c) => [c, usedOn(c).join(', ') || 'shared parts'])))}
${S('Old addresses', `${redirects.filter((r) => r.exists).length} of ${redirects.length} Framer addresses open here.\n\n${table(['Address', 'Here', 'How'], redirects.map((r) => [r.from.replace('https://blakeschubert.com', ''), r.to, r.type]))}`)}
${S('Embedded from elsewhere', table(['Page', 'Address'], routes.flatMap((r) => r.embeds.map((e) => [r.route, e]))))}
${S('Pictures', `${assets.length} picture files are in use. Sizes, places and descriptions of each: \`qa/data/asset-inventory.json\` and [10-asset-quality-report.md](10-asset-quality-report.md).`)}`);

const port = all.filter((c) => c.id.startsWith('PORT-')), onPurpose = port.filter((c) => /^Different on purpose/.test(c.evidence.pass3?.finding || c.evidence.pass2?.finding || ''));
write('01-framer-migration-audit', 'Framer migration audit', `Twelve project pages, each opened next to its live Framer page at 1440, 1000 and 390 pixels wide. Compared: every text and picture, their order, place, size and type style, and the page length.

${dash(['Migration fidelity'])}
${S('Result per page', table(['Page', 'Checks', ...PASSES.slice(1).map((p) => NAME[p]), 'Different on purpose'], [...new Set(port.map((c) => c.route))].sort().map((r) => { const l = port.filter((c) => c.route === r); return [r, l.length, ...PASSES.slice(1).map((p) => tally(l, p)), l.filter((c) => onPurpose.includes(c)).length]; })))}
${S('Different on purpose', table(['Check', 'Why'], onPurpose.map((c) => [c.id, cut((c.evidence.pass3 || c.evidence.pass2).finding.replace(/^Different on purpose\. /, ''), 420)])))}
${S('Redesigned since Framer, kept as they are', bullets(review.kept))}
${S('What this comparison cannot see', bullets(review.portLimits))}`);

const passReport = (n, p, title, intro) => write(n, title, `${intro}

- **Build:** ${builds(p).join(', ') || 'not run'}
- **When:** ${times(p)[0]?.slice(0, 16).replace('T', ' ')} to ${times(p).at(-1)?.slice(0, 16).replace('T', ' ')} UTC
- **Checks:** ${tally(all, p)}
${S('By category', dash().replace(/.*/s, table(['Category', 'Checks run', 'Result'], CATS.map((c) => { const l = inCat(c).filter((x) => x[p]); return [c, l.length, tally(l, p)]; }))))}
${S('What failed', grouped(p, all))}
${S('Blocked or not verified', `${grouped(p, all, 'BLOCKED')}${grouped(p, all, 'NOT_VERIFIED').replace('_None._\n', '')}`)}
${S('Looked at by eye', `${review.visual[p].intro}\n\n${table(['Pages', 'Widths', 'Verdict'], review.visual[p].rows)}`)}
${review.passNotes[p]?.length ? S('Notes', bullets(review.passNotes[p])) : ''}`);
passReport('02-pass-one-discovery', 'pass1', 'Pass 1: discovery', 'The site as it was before this review, compared with the live Framer site. Nothing was fixed during this pass.');
passReport('03-pass-two-validation', 'pass2', 'Pass 2: fixes and full retest', 'Every finding of pass 1 was fixed or handed to Blake, then all checks started again from the beginning. New findings were fixed here too.');
passReport('04-pass-three-final-acceptance', 'pass3', 'Pass 3: final acceptance', 'The final build, new browser sessions, every check once more.');

const open = defects.filter((d) => d.status !== 'Resolved'), fixed = defects.filter((d) => d.status === 'Resolved');
write('05-defect-tracker', 'Defect tracker', `${defects.length} defects: ${fixed.length} resolved, ${open.length} open. P0 blocks release, P1 is serious, P2 noticeable, P3 polish.

${table(['Severity', 'Found', 'Resolved', 'Open'], ['P0', 'P1', 'P2', 'P3'].map((s) => [s, defects.filter((d) => d.severity === s).length, fixed.filter((d) => d.severity === s).length, open.filter((d) => d.severity === s).length]))}
${S('Overview', table(['ID', 'Severity', 'Page', 'Defect', 'Status'], defects.map((d) => [d.id, d.severity, d.route, d.title, d.status])))}
${defects.map((d) => { const e = evidenceOf(d); return `\n## ${d.id} · ${d.title}\n\n- **Severity:** ${d.severity} · **Status:** ${d.status} · **Found in:** ${d.foundIn}\n- **Where:** ${d.route} · ${d.component} · ${d.viewport} · ${d.browser}\n- **Expected:** ${d.expected}\n- **Actual:** ${d.actual}\n- **Reproduce:** ${d.repro}\n- **Cause:** ${d.rootCause}\n- **Fix:** ${d.fix}\n- **Evidence and retest:** ${e.length ? `${e.length} checks such as \`${e[0].id}\`. ${PASSES.map((p) => `${NAME[p]}: ${tally(e, p)}`).join(' · ')}` : 'Checked by eye'}${d.picture ? ` · before [pass-one/${d.picture}.webp](../screenshots/pass-one/${d.picture}.webp), after [pass-three/${d.picture}.webp](../screenshots/pass-three/${d.picture}.webp)` : ''}\n`; }).join('')}`);

const perfTable = (form) => table(['Page', ...PASSES.map((p) => `${NAME[p]}: score`), 'First paint', 'Largest paint', 'Blocking', 'Shift', 'Download', 'Access. / Best pr. / SEO'], CONTENT.filter((r) => med('pass3', r, form) || med('pass2', r, form)).map((r) => { const m = med('pass3', r, form) || med('pass2', r, form), b = med('pass1', r, form); return [path(r), ...PASSES.map((p) => med(p, r, form)?.perf ?? '–'), show('fcp', m.fcp), `${show('lcp', m.lcp)} (was ${show('lcp', b?.lcp)})`, show('tbt', m.tbt), show('cls', m.cls), `${Math.round(m.bytes / 1024)}KB (was ${b ? Math.round(b.bytes / 1024) : '–'}KB)`, `${m.a11y} / ${m.best} / ${m.seo}`]; }));
write('06-performance-report', 'Performance', `Lighthouse ${perf.pass3[0]?.lighthouse || perf.pass2[0]?.lighthouse} on the production build, three runs per page and device, medians shown (${perf.pass1.length} + ${perf.pass2.length} + ${perf.pass3.length} runs). The numbers after the scores are from the latest pass.
${S('Phone (slow 4G, 4x slower CPU)', perfTable('mobile'))}${S('Desktop', perfTable('desktop'))}
${S('Notes', bullets(review.performance))}${S('Targets missed in the latest pass', grouped('pass3', inCat('Performance')))}`);

write('07-accessibility-report', 'Accessibility', `Target: WCAG 2.2 AA.\n\n${dash(['Accessibility'])}${S('How it was tested', bullets(review.a11yHow))}${S('Fixed', table(['ID', 'Defect', 'Fix'], defects.filter((d) => d.status === 'Resolved' && /A11Y|KEYS|NAME-|SPACING|STILL/.test(d.check)).map((d) => [d.id, d.title, d.fix])))}${S('Still open', bullets(review.a11yOpen))}${S('Failing in the latest pass', grouped('pass3', inCat('Accessibility')))}`);
const eng = inCat('Browser compatibility');
write('08-cross-browser-report', 'Browsers', `${dash(['Browser compatibility'])}${S('Per browser', table(['Browser', 'Checks', ...PASSES.map((p) => NAME[p])], [...new Set(eng.map((c) => c.browser))].map((b) => { const l = eng.filter((c) => c.browser === b); return [b, l.length, ...PASSES.map((p) => tally(l, p))]; })))}${S('What this covers and what it does not', bullets(review.browsers))}${S('Failing in the latest pass', grouped('pass3', eng))}`);
const widths = [...new Set(all.map((c) => c.id.match(/^[A-Z0-9-]+?-W(\d{3,4})-/)?.[1] || c.id.match(/^TYPE-CUT-.*-(\d{3,4})$/)?.[1]).filter(Boolean))].map(Number).sort((a, b) => a - b);
write('09-responsive-design-report', 'Responsive design', `${widths.length} widths: ${widths.join(', ')}.\n\n${dash(['Responsive design', 'Mobile usability', 'Visual design'])}${S('Checked at every width', table(['What should be true', 'Checks', ...PASSES.map((p) => NAME[p])], [...new Set(all.filter((c) => /-W\d{3,4}-(?!AXE)|^TYPE-/.test(c.id) && !/A11Y/.test(c.id)).map((c) => c.requirement))].map((q) => { const l = all.filter((c) => c.requirement === q); return [q, l.length, ...PASSES.map((p) => tally(l, p))]; })))}${S('Fixed', table(['ID', 'Page', 'Width', 'Defect'], defects.filter((d) => /\d/.test(d.viewport) && d.status === 'Resolved').map((d) => [d.id, d.route, d.viewport, d.title])))}`);

const soft = all.filter((c) => /-SHARP$/.test(c.id) && (c.pass3 || c.pass2) === 'FAIL');
write('10-asset-quality-report', 'Pictures', `${assets.length} files in use. Each was checked at phone, desktop and large-screen size: does it load, are the proportions right, is it sharp enough?\n\n${dash(['Images and assets'])}${S('Too small at the source: new exports needed', `The files on Framer are the same size, so nothing was lost in the move. Enlarging them would not add detail.\n\n${table(['Page', 'Check', 'Finding'], soft.map((c) => [c.route, c.id.replace(/^.*IMG-/, ''), (c.evidence.pass3 || c.evidence.pass2).finding]))}`)}${S('What to export', table(['Page', 'Picture', 'Export at'], review.exports))}${S('Notes', bullets(review.assets))}`);
write('11-content-and-copy-report', 'Content and copy', `${dash(['Content and copy'])}${S('Corrected', table(['Was', 'Now', 'Why'], copy.changed.map((c) => [cut(c.from, 160), cut(c.to, 160), c.why])))}${S('For Blake to decide: not changed', `These touch facts, dates or claims.\n\n${bullets(review.questions)}`)}${S('Each project, as a hiring manager would read it', review.studies.map((s) => `### ${s.name}\n\n${s.port}\n\n- **Strong:** ${s.strong}\n- **Weak:** ${s.weak}\n- **Would help most:** ${s.next}\n`).join('\n'))}`);

const pics = Object.fromEntries(['framer-reference', 'pass-one', 'pass-two', 'pass-three'].map((d) => [d, shotsIn(d).length])), avg = (review.scores.reduce((n, s) => n + s[1], 0) / review.scores.length).toFixed(1);
const range = (p, form) => { const l = CONTENT.map((r) => med(p, r, form)?.perf).filter(Boolean); return l.length ? `${Math.min(...l)}–${Math.max(...l)}` : '–'; };
write('12-final-production-readiness', 'Production readiness', `**${review.verdict}**
${S('Dashboard', dash())}
${S('Totals', table(['', ''], [['Pages', `${routes.length} (${CONTENT.length} pages, ${EMBEDS.length} full-screen embeds)`], ['Components', comps.length], ['Pictures', assets.length], ['Different links', links.size], ['Screen widths', widths.length], ['Browser engines', 'Chromium, Firefox, WebKit'], ['Checks', `${all.length} different; ${PASSES.map((p) => `${NAME[p]} ${all.filter((c) => c[p]).length}`).join(', ')}`], ['Screenshots looked at', review.shotsReviewed], ['Screenshots kept', Object.entries(pics).map(([k, v]) => `${v} ${k}`).join(', ')], ['Defects', `${defects.length} found, ${fixed.length} resolved, ${open.length} open`], ['Blocked or not verified in pass 3', all.filter((c) => /BLOCKED|NOT_VERIFIED/.test(c.pass3)).length], ['Lighthouse performance, phone', PASSES.map((p) => `${NAME[p]} ${range(p, 'mobile')}`).join(', ')], ['Lighthouse performance, desktop', PASSES.map((p) => `${NAME[p]} ${range(p, 'desktop')}`).join(', ')]]))}
${S('Open', table(['ID', 'Severity', 'Page', 'What', 'Why it is open'], open.map((d) => [d.id, d.severity, d.route, d.title, d.status.replace('Unresolved: ', '')])))}
${S('Not verified', bullets(review.notVerified))}
${S('Definition of done', table(['', 'Status', 'Note'], review.done))}
${S('Design review', `Average ${avg} out of 10. ${review.scoreIntro}\n\n${table(['', 'Score', 'Why', 'To raise it'], review.scores)}`)}
${S('Before going live', bullets(review.goLive))}`);
console.log(`${all.length} checks, ${defects.length} defects. ${PASSES.map((p) => `${NAME[p]}: ${tally(all, p)}`).join('\n')}`);
