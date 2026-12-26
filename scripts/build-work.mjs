// Writes every page except the home page. From src/content/more.js: work/<id>.html, live/<id>.html, about.html and
// why-im-looking.html. And two pages for every project in src/content/projects.js: work/<id>.html (the summary) and
// work/<id>/full.html (the full case study). Edit the content there, not the HTML.
// The nav, contact and footer are copied from index.html so they can't drift apart.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { projects } from '../src/content/projects.js';
import { about, careerQuest, live, more } from '../src/content/more.js';

const home = readFileSync('index.html', 'utf8');
const part = (name) => {
  const m = home.match(new RegExp(`<!-- ${name} -->([\\s\\S]*?)<!-- /${name} -->`));
  if (!m) throw new Error(`index.html has no "${name}" block`);
  return m[1].trim().replaceAll('href="#', 'href="/#').replace('href="/#main', 'href="#main');
};


const list = (l) => `<ul class="cs-list">${l.map(([h, t]) => `<li><h3>${h}</h3><p>${t}</p></li>`).join('')}</ul>`;
const paras = (p = []) => p.map((t) => `<p>${t}</p>`).join('');
/** width and height attributes for a webp in public/img, so the page doesn't jump as pictures load */
const size = (src) => {
  const b = readFileSync(`public/img/${src}.webp`), kind = b.toString('latin1', 12, 16);
  const [w, h] = kind === 'VP8X' ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : kind === 'VP8 ' ? [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff] : [];
  if (!w) throw new Error(`Can't read the size of ${src}.webp`);
  return `width="${w}" height="${h}" style="--r:${(w / h).toFixed(4)};--w:${w}px"`;
};
// is-full: pictures that already have the grey backdrop baked in fill their card
const fig = ([src, alt, tag]) => `<figure${/hmm-|allcampus-|vendor-(dispute|create-invoice|ocr)$/.test(src) ? ' class="is-full"' : ''}>${tag ? `<figcaption>${tag}</figcaption>` : ''}<img src="/img/${src}.webp" alt="${alt}" ${size(src)} loading="lazy" decoding="async"></figure>`;
const facts = (p) => `<dl class="cs-facts">${p.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;

const row = (s) => `
    <div class="sidework" data-sidework role="region" aria-label="${s.h}"><div class="sw-stage">
      <div class="wrap"><h2>${s.h}</h2></div>
      <div class="sw-row">${s.imgs.map(([src, alt]) => `
        <figure class="case"><span class="case-still"><img class="case-back${src.includes('altrion-') ? ' is-fit' : ''}" src="/img/${src}.webp" alt="" decoding="async"></span><figcaption class="case-row"><span class="case-title">${alt}</span></figcaption></figure>`).join('')}
      </div>
    </div></div>`;
const wall = (s) => `
    <div class="under" data-under role="group" aria-label="${s.label}" style="--night:${s.color}"><div class="under-wall is-loose" style="--n:${s.wall.length}">${s.wall.map((r) => `
      <div class="under-row">${r.map(([src, alt]) => `<img src="/img/${src}.webp" alt="${alt}" decoding="async">`).join('')}</div>`).join('')}
    </div></div>`;
const sheet = (s) => `
    <section class="sheet"><div class="wrap">
      <div class="cs-text"><h2>${s.h}</h2><div>${paras(s.p)}</div></div>${s.list ? list(s.list) : ''}${s.quote ? `
      <figure class="cs-quote"><blockquote>${s.quote[0]}</blockquote><figcaption><b>${s.quote[1]}</b>${s.quote[2]}</figcaption></figure>` : ''}${s.imgs ? `
      <div class="cs-figs n${s.imgs.length}">${s.imgs.map(fig).join('')}</div>` : ''}
    </div></section>`;
const section = (s) => (s.wall ? wall(s) : s.row ? row(s) : sheet(s));

const shot = ([src, alt, half], i) => src.endsWith('.mp4')
  ? `<video${half ? ' class="is-half"' : ''} src="/video/${src}" aria-label="${alt}" width="720" height="720" autoplay muted loop playsinline preload="metadata"></video>`
  : `<img${half ? ' class="is-half"' : ''} src="/img/${src}.webp" alt="${alt}" ${size(src)}${i ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}>`;
/** Images scroll on the left, copy and one button stay put on the right. */
const split = (p, shots, text, button, first = '') => `
    <section class="sheet cs-summary" id="top"><div class="wrap">
      <div class="cs-shots">
        ${first}${shots.map(shot).join('\n        ')}
      </div>
      <div class="cs-side">
        <h1>${p.title}</h1>
        ${paras(text)}
        ${p.facts.length ? facts(p) : ''}${button ? `
        <a class="btn" href="${button[0]}">${button[1]}</a>` : ''}
      </div>
    </div></section>`;

const summary = (p, next) => split(p, [[`cover/${p.id}`, p.name], ...p.shots.map(([s, alt]) => [`tornado/${s}`, alt])], [p.intro], [`/work/${p.id}/full`, 'View full case study']) + `
    <section class="sheet"><div class="wrap">
      <div class="cs-text"><h2>${p.outcomes.title}</h2><div>${p.outcomes.p ? paras([p.outcomes.p]) : ''}</div></div>
      ${list(p.outcomes.list)}
      ${nextLink(next)}
    </div></section>`;

const extra = (p, next) => split(p, p.shots, p.text, p.live && [`/live/${p.live}`, 'View full screen'],
  p.card ? `<div class="tilt" data-tilt><img src="/img/${p.card[0]}.webp" alt="${p.card[1]}" ${size(p.card[0])}></div>` : '') + (p.sections || []).map(section).join('') + `
    <section class="sheet"><div class="wrap">${nextLink(next)}</div></section>`;

const shelf = (title, kind, items) => `
    <section class="sheet"><div class="wrap">
      <h2>${title}</h2>
      <ul class="shelf">${items.map(([id, name]) => `<li><img src="/img/about/${kind}-${id}.webp" alt="" ${size(`about/${kind}-${id}`)} loading="lazy" decoding="async"><span>${name}</span></li>`).join('')}</ul>
    </div></section>`;
const aboutPage = `
    <section class="sheet ab-head" id="top"><div class="wrap">
      <img src="/img/about/blake.webp" alt="Blake Schubert" ${size('about/blake')}>
      <div>
        <h1>Hey, I’m Blake.</h1>
        ${about.facts.map(([h, t]) => `<h3>${h}</h3><p>${t}</p>`).join('')}
      </div>
    </div></section>
    <section class="sheet"><div class="wrap">
      <h2>Where I’ve worked</h2>
      <ul class="ab-jobs">${about.jobs.map(([logo, co, role, when, text]) => `
        <li><img src="/img/about/job-${logo}.svg" alt="" width="64" height="64" loading="lazy"><div><h3>${role}</h3><p>${co}</p></div><p>${text}</p><time>${when}</time></li>`).join('')}
      </ul>
      <h2 class="ab-sub">Certifications</h2>
      <ul class="cs-list">${about.certs.map(([h, t, u]) => `<li><h3>${h}</h3><p><a class="link" href="${u}">${t}</a></p></li>`).join('')}</ul>
    </div></section>
    <section class="sheet"><div class="wrap">
      <h2>What I’m listening to</h2>
      <div class="ab-songs">${about.songs.map((id, i) => `<iframe src="https://open.spotify.com/embed/track/${id}?theme=0" title="Spotify song ${i + 1}" height="152" loading="lazy" allow="encrypted-media"></iframe>`).join('')}</div>
    </div></section>${shelf('What I’m reading', 'book', about.books)}${shelf('What I’m playing', 'game', about.games)}
    <section class="sheet"><div class="wrap">
      <h2>Two truths, one lie</h2>
      <div class="ab-truths">${about.truths.map(([h, t, a]) => `<details><summary><h3>${h}</h3><p>${t}</p><span class="link">Reveal</span></summary><p class="ab-answer">${a}</p></details>`).join('')}</div>
    </div></section>`;

const questPage = `
    <section class="sheet cs-head" id="top"><div class="wrap">
      <h1>Why I’m looking for something new</h1>
      <div class="cs-intro"><p>I’m looking for an opportunity with a broader range of products and fewer constraints around the type of work I can take on. Instead of another paragraph explaining what I’m looking for next, I built a game to tell the story.</p></div>
      <iframe class="quest" src="${careerQuest}" title="Career Quest, a game" loading="lazy" allow="autoplay; fullscreen; gamepad"></iframe>
      <p class="quest-link"><a class="link" href="${careerQuest}">Open Career Quest in its own window</a></p>
    </div></section>`;

const full = (p, next) => `
    <section class="sheet cs-head" id="top"><div class="wrap">
      <a class="link" href="/work/${p.id}">Back to summary</a>
      <h1>${p.title}</h1>
      <div class="cs-intro"><p>${p.intro}</p>${facts(p)}</div>
    </div></section>${p.sections.map(section).join('')}
    <section class="sheet"><div class="wrap">${nextLink(next)}</div></section>`;

const nextLink = (n) => `<a class="cs-next" href="/work/${n.id}"><span>Next project</span>${n.name}</a>`;

const head = (title, text) => `<!doctype html>
<!-- Generated by scripts/build-work.mjs from src/content. Don't edit by hand. -->
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} | Blake Schubert</title>
  <meta name="description" content="${text}">
  <link rel="icon" href="/img/about/avatar.png">
  <script type="module" src="/src/main.ts"></script>
</head>`;

const page = (title, text, body) => {
  const srcs = [...body.matchAll(/<img[^>]* src="([^"]+)"/g)].map((m) => m[1]);
  const twice = srcs.filter((s, i) => srcs.indexOf(s) !== i);
  if (twice.length) throw new Error(`${title} uses an image twice: ${twice.join(', ')}`);
  return `${head(title, text)}
<body>
  ${part('nav')}
  <main id="main">${body}
    ${part('contact')}
  </main>
  ${part('footer')}
</body>
</html>
`;
};

/** A live app in the whole window, under a slim bar. */
const livePage = (l) => `${head(l.name, `${l.name}, live`)}
<body class="live">
  <header><a class="link" href="${l.back || '/#toolkit'}">Back</a><h1>${l.name}</h1><a class="link" href="${l.url}">Open on its own</a></header>
  <iframe src="${l.url}" title="${l.name}" allow="clipboard-write; fullscreen; autoplay"></iframe>
</body>
</html>
`;

projects.forEach((p, i) => {
  const next = projects[(i + 1) % projects.length];
  mkdirSync(`work/${p.id}`, { recursive: true });
  writeFileSync(`work/${p.id}.html`, page(p.name, p.summary, summary(p, next)));
  writeFileSync(`work/${p.id}/full.html`, page(`${p.name}, full case study`, p.summary, full(p, next)));
});
const extras = more.filter((p) => p.id);
extras.forEach((p, i) => writeFileSync(`work/${p.id}.html`, page(p.name, p.summary, extra(p, extras[(i + 1) % extras.length]))));
mkdirSync('live', { recursive: true });
live.forEach((l) => writeFileSync(`live/${l.id}.html`, livePage(l)));
writeFileSync('about.html', page('About', 'About Blake Schubert, a product designer in Cleveland, Ohio.', aboutPage));
writeFileSync('why-im-looking.html', page('Why I’m looking', 'Why Blake Schubert is looking for something new, told as a game.', questPage));

// the "More work" grid on the home page
const cards = more.map((p) => { const c = `cover/${p.cover || p.id}`; return `
          <li><a href="${p.href || `/work/${p.id}`}"><span class="mw-img"><img src="/img/${c}.webp" alt="" ${size(c)} loading="lazy" decoding="async"></span><span class="case-title">${p.name}</span><span class="case-kind">${p.kind}</span></a></li>`; }).join('');
const filled = home.replace(/<!-- more -->[\s\S]*?<!-- \/more -->/, () => `<!-- more -->${cards}\n          <!-- /more -->`);
if (filled !== home) writeFileSync('index.html', filled);
console.log(`pages: ${projects.length * 2 + extras.length} work, ${live.length} live, about, why-im-looking`);
