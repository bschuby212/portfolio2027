/* The same journey through every page in the real Firefox and WebKitGTK engines, over WebDriver.
   FIREFOX=<binary> GECKODRIVER=<binary> PASS=… node engines.mjs [firefox,webkit] [routes]
   WebKitGTK is the Safari engine built for Linux. It is not Safari: fonts, video codecs and iOS behaviour still need a real Apple device. */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { BASE, CONTENT, ROOT, path } from './lib.mjs';
import { recorder, slug, PASS } from './record.mjs';
const [which = 'firefox,webkit', r] = process.argv.slice(2);
const PART = +(process.env.PART || 0);   // give each parallel run its own number
const SIZES = [[1440, 900], [1000, 900], [390, 844]];
const wait = (ms) => new Promise((d) => setTimeout(d, ms));
const FF = process.env.FIREFOX, MINI = '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser';
const ENGINES = {
  firefox: { port: 4444 + PART * 10, cmd: [process.env.GECKODRIVER || 'geckodriver', ['--port', `${4444 + PART * 10}`, '--websocket-port', `${9222 + PART}`, '--log', 'fatal']], env: { LD_LIBRARY_PATH: FF ? `${dirname(dirname(dirname(FF)))}/lib` : '' }, caps: { browserName: 'firefox', 'moz:firefoxOptions': { ...(FF ? { binary: FF } : {}), args: ['-headless'], prefs: { 'media.autoplay.default': 0 } } } },
  webkit: { port: 4445 + PART * 10, cmd: ['xvfb-run', ['-a', '-s', '-screen 0 1600x1300x24', 'WebKitWebDriver', `--port=${4445 + PART * 10}`]], env: { WEBKIT_DISABLE_COMPOSITING_MODE: '1', LIBGL_ALWAYS_SOFTWARE: '1', NO_AT_BRIDGE: '1' }, caps: { 'webkitgtk:browserOptions': { binary: MINI, args: ['--automation'] } } },
};
const look = `const vw=document.documentElement.clientWidth;const shown=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
return {over:document.documentElement.scrollWidth-vw,vw,broken:[...document.images].filter(i=>shown(i)&&i.complete&&!i.naturalWidth&&i.currentSrc).map(i=>i.currentSrc.split('/').pop()),fonts:[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family.replace(/"/g,'')),failedFonts:[...document.fonts].filter(f=>f.status==='error'&&!/Placeholder/.test(f.family)).map(f=>f.family),errors:window.__errors||[],
blank:[...document.querySelectorAll('[data-appear],[data-appear-inview]')].filter(e=>shown(e)&&+getComputedStyle(e).opacity<0.9).length,text:document.body.innerText.length,frames:document.querySelectorAll('iframe').length,height:document.documentElement.scrollHeight}`;
const roll = `const done=arguments[arguments.length-1];(async()=>{window.__errors=window.__errors||[];addEventListener('error',e=>{if(e.message)__errors.push(e.message)});for(let y=0;y<document.documentElement.scrollHeight;y+=innerHeight*.9){scrollTo(0,y);await new Promise(r=>setTimeout(r,45))}await new Promise(r=>setTimeout(r,500));scrollTo(0,0);await new Promise(r=>setTimeout(r,250));done(1)})()`;
const step = (body) => `const done=arguments[arguments.length-1];const w=ms=>new Promise(r=>setTimeout(r,ms));const vis=s=>[...document.querySelectorAll(s)].find(e=>e.getClientRects().length);(async()=>{try{${body}}catch(e){done(String(e.message||e))}})()`;
/** [name, route, width, requirement, what to do; done('') means it worked] */
const USE = [
  ['FAQ', 'index', 1440, 'An FAQ answer opens and closes', step(`const i=vis('.framer-Wsd83');i.scrollIntoView({block:'center'});await w(200);const h=i.offsetHeight;i.querySelector('p').click();await w(600);if(i.offsetHeight<=h+20)return done('Does not open');i.querySelector('p').click();await w(600);done(i.offsetHeight>h+5?'Does not close':'')`)],
  ['WORK', 'index', 1440, 'Selected Work arrows move the row', step(`const i=vis('.work-item');i.scrollIntoView({block:'center'});const [p,n]=i.querySelectorAll('.work-arrows button');n.click();await w(1200);const x=i.querySelector('.work-shots').scrollLeft;done(x<100?'Row stays at '+x:'')`)],
  ['TOOLKIT', 'index', 1440, 'The toolkit wheel turns', step(`const s=document.querySelector('[data-c="toolkit"]');s.scrollIntoView();await w(400);const b=s.querySelectorAll('nav button');b[2].click();await w(2200);done(b[2].getAttribute('aria-pressed')==='true'?'':'Third tool does not come up')`)],
  ['GRID', 'index', 1440, 'The design grid drifts', step(`const g=document.querySelector('[data-c="showcase"]');g.scrollIntoView();await w(900);const l=g.querySelector('.under-wall').firstElementChild,a=l.style.transform;await w(500);done(a!==l.style.transform?'':'Rows stand still')`)],
  ['MENU', 'index', 390, 'The phone menu opens', step(`vis('[data-c="mobile-menu"]').click();await w(500);const m=document.querySelector('.mobile-menu');if(!m)return done('Does not open');const r=m.getBoundingClientRect();done(r.left>=0&&r.right<=innerWidth?'':'Runs off the screen')`)],
  ['NEXT', 'altrionconnect', 1440, 'The Next menu opens', step(`vis('[data-c="next-link"]').click();await w(500);done(document.querySelector('.next-menu')?'':'Does not open')`)],
  ['COMPARE', 'allcampus', 1440, 'The before and after slider moves', step(`const c=vis('[data-c="compare"]');const g=c.querySelector('.compare-range');g.value=20;g.dispatchEvent(new Event('input',{bubbles:true}));await w(100);const s=getComputedStyle(c.querySelector('.compare-top')).clipPath;done(/20%/.test(s)?'':'Clip is '+s)`)],
  ['FLIP', 'vbss-2026', 1440, 'The before and after screen turns over', step(`const s=vis('[data-c="flip"]');const e=s.querySelector('[id^="in-2"]').getBoundingClientRect();scrollTo(0,scrollY+e.bottom-innerHeight);await w(1800);done(s.querySelector('[data-flip-front]').hidden?'':'Stays on the old design')`)],
  ['QUOTES', 'vbss-2026', 1440, 'Testimonials switch', step(`const t=vis('[data-c="testimonials"]');const b=t.querySelector('[aria-label*="Matt"]');b.click();await w(400);done(/Matt/.test(t.innerText)?'':'Name does not change')`)],
  ['INDEX', 'healthy-mind-map', 1440, 'The section index opens', step(`const n=vis('[data-c="section-index"] nav');n.firstElementChild.click();await w(500);done(n.classList.contains('is-open')?'':'Does not open')`)],
  ['ALBUM', 'about', 1440, 'An album slides out its record', step(`const a=document.querySelector('[data-c="album"]');a.firstElementChild.scrollIntoView({block:'center'});a.firstElementChild.click();await w(600);done(a.querySelector('iframe[title="Spotify player"]')?'':'No player')`)],
  ['CANVAS', 'playground', 1440, 'The canvas moves by keyboard', step(`await w(500);const t=()=>document.querySelector('.pg-wall').firstElementChild.style.transform;const a=t();dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));await w(500);done(a!==t()?'':'Does not move')`)],
  ['VIDEO', 'healthy-mind-map', 1440, 'Clips play', step(`const v=vis('video');v.scrollIntoView({block:'center'});for(let i=0;i<30;i++){await w(150);if(v.currentTime>0)return done('')}done('Clip does not start'+(v.error?', error '+v.error.code:''))`)],
];
await Promise.all(which.split(',').map(async (name) => {
  const e = ENGINES[name], out = recorder(`engine-${name}${PART ? `-${PART}` : ''}`, 'WebDriver session in the real engine, fresh profile');
  let driver;
  const call = async (method, url, body) => { const x = await fetch(`http://127.0.0.1:${e.port}${url}`, { method, body: body ? JSON.stringify(body) : undefined, headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(60000) }); const j = await x.json(); if (j.value?.error) throw new Error(`${j.value.error}: ${j.value.message}`.slice(0, 200)); return j.value; };
  try {
    let id, label;
    // A page that hangs the engine must not end the run: the next page gets a fresh driver and profile.
    const fresh = async () => {
      if (driver) { try { process.kill(-driver.pid); } catch { /* already gone */ } await wait(800); }
      driver = spawn(e.cmd[0], e.cmd[1], { env: { ...process.env, ...e.env }, stdio: 'ignore', detached: true });
      for (let i = 0; i < 40; i++) { try { await call('GET', '/status'); break; } catch { await wait(250); } }
      const s = await call('POST', '/session', { capabilities: { alwaysMatch: e.caps } });
      id = `/session/${s.sessionId}`; label = `${name === 'webkit' ? 'WebKitGTK (Safari’s engine on Linux)' : 'Firefox'} ${s.capabilities.browserVersion}`;
      await call('POST', `${id}/timeouts`, { script: 40000, pageLoad: 30000 });
    };
    await fresh();
    const run = (script, async) => call('POST', `${id}/execute/${async ? 'async' : 'sync'}`, { script, args: [] });
    const frame = async (w, h) => { await call('POST', `${id}/window/rect`, { width: w, height: h }); await wait(150); const [iw, ih] = await run('return [innerWidth, innerHeight]'); if (iw !== w || ih !== h) await call('POST', `${id}/window/rect`, { width: w + (w - iw), height: h + (h - ih) }); await wait(100); return run('return innerWidth'); };
    const open = async (route) => { await call('POST', `${id}/url`, { url: BASE + path(route) }).catch((x) => { if (!/timeout/.test(x.message)) throw x; }); await wait(250); };
    const shots = `${process.env.SHOTS || `${ROOT}/qa/screenshots/${PASS}`}/${name}`; mkdirSync(shots, { recursive: true });
    const add = (o) => out.add({ category: 'Browser compatibility', browser: label, ...o });
    for (const [w, h] of SIZES) { let real = await frame(w, h);
      for (const route of (r ? r.split(',') : CONTENT)) { const key = `${slug(name)}-${slug(route)}-${w}`; try { await open(route); await run(roll, true); const m = await run(look); const bad = []; if (m.over > 0 && route !== 'x') bad.push(`${m.over}px of sideways scroll`); if (m.broken.length) bad.push(`broken pictures: ${m.broken.slice(0, 3)}`); if (m.failedFonts.length) bad.push(`fonts failed: ${m.failedFonts}`); if (!m.fonts.length) bad.push('no web font loaded'); if (m.errors.length) bad.push(m.errors[0]); if (m.blank) bad.push(`${m.blank} blocks stay invisible`); if (m.text < 40 && !m.frames) bad.push('almost no text');
          add({ id: `ENGINE-${key}`, route: path(route), component: 'Page', viewport: `${real}`, requirement: 'Loads with fonts and pictures, no script errors, no sideways scroll, nothing left invisible', status: !bad.length, finding: bad.join('; ') });
          writeFileSync(`${shots}/${route}-${w}.png`, Buffer.from(await call('GET', `${id}/screenshot`), 'base64')); } catch (x) { add({ id: `ENGINE-${key}`, route: path(route), component: 'Page', viewport: `${real}`, requirement: 'Loads', status: false, finding: x.message }); if (/abort|timeout/i.test(`${x.name} ${x.message}`)) { await fresh(); real = await frame(w, h); } } } }
    let w0 = 0; for (const [k, route, w, req, script] of USE) { if (r && !r.split(',').includes(route)) continue; try { if (w !== w0) await frame(w, w === 390 ? 844 : 900); w0 = w; await open(route); await wait(500); const bad = await run(script, true); add({ id: `ENGINE-${slug(name)}-USE-${k}`, route: path(route), component: k, viewport: `${w}`, requirement: req, status: !bad, finding: bad }); } catch (x) { add({ id: `ENGINE-${slug(name)}-USE-${k}`, route: path(route), component: k, viewport: `${w}`, requirement: req, status: false, finding: x.message }); if (/abort|timeout/i.test(`${x.name} ${x.message}`)) { await fresh(); w0 = 0; } } }
    await call('DELETE', id).catch(() => {});
    out.save().filter((x) => x.status === 'FAIL').forEach((x) => console.log(x.id, '–', x.finding));
  } catch (x) { console.log(name, 'could not run:', x.message); }
  try { process.kill(-driver.pid); } catch { /* already gone */ }
}));
process.exit(0);
