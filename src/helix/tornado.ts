/* The tornado: sticky copy on the left, a scroll-driven helix of screenshots on the right.
   The 3D scene (HelixScene, math, config) comes from the fixedtornado repo, resized so images never overlap or get cut off; this file replaces
   its React shell. Native scrolling only: no snapping, no hijacking. */
import { projects } from '../content/projects.js';
import { defaultConfig, mobileOverrides, MOBILE_QUERY, type HelixConfig } from './config';

const pad = (n: number) => String(n).padStart(2, '0');
const src = (s: string) => `/img/tornado/${s}.webp`;

const copy = (p: (typeof projects)[number]) => `
  <h3>${p.name}</h3>
  <p>${p.summary}</p>
  <a class="link" href="/work/${p.id}" data-cover="/img/cover/${p.id}.webp">View case study</a>`;

function hasWebGL() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

/** Reduced motion or no WebGL: the same copy stays sticky beside a plain column of images. */
function renderStatic(root: HTMLElement) {
  root.classList.add('is-static');
  root.innerHTML = projects.map((p) => `
    <article class="tn-static wrap">
      <div class="tn-copy">${copy(p)}</div>
      <div class="tn-shots">${p.shots.map(([s, alt]) => `<img src="${src(s)}" alt="${alt}" loading="lazy">`).join('')}</div>
    </article>`).join('');
}

export async function mountTornado(root: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !hasWebGL()) return renderStatic(root);

  const shots = projects.flatMap((p) => p.shots.map(([s]) => ({ src: src(s) })));
  const first: number[] = [];
  projects.reduce((n, p) => (first.push(n), n + p.shots.length), 0);

  root.innerHTML = `
    <div class="tn-sticky">
      <div class="tn-stage"></div>
      <a class="tn-hit" tabindex="-1" aria-hidden="true"></a>
      <div class="tn-info wrap">
        <div class="tn-stack">${projects.map((p) => `
          <article class="tn-copy">${copy(p)}
            <ul class="sr-only">${p.shots.map(([, alt]) => `<li>${alt}</li>`).join('')}</ul>
          </article>`).join('')}
        </div>
        <div class="tn-progress" aria-hidden="true">
          ${projects.map(() => '<i><b></b></i>').join('')}<span></span>
        </div>
      </div>
    </div>`;
  const sticky = root.querySelector<HTMLElement>('.tn-sticky')!;
  const stage = root.querySelector<HTMLElement>('.tn-stage')!;
  const articles = [...root.querySelectorAll<HTMLElement>('.tn-copy')];
  const fills = [...root.querySelectorAll<HTMLElement>('.tn-progress b')];
  const count = root.querySelector<HTMLElement>('.tn-progress span')!;

  const mobile = matchMedia(MOBILE_QUERY);
  const makeConfig = (): HelixConfig => ({ ...defaultConfig, ...(mobile.matches ? mobileOverrides : {}) });
  let cfg = makeConfig();
  const items = () => shots.length - 1 + cfg.holdStart + cfg.holdEnd;
  const setHeight = () => { root.style.height = `calc(100svh + ${(items() * cfg.scrollPerItem * 100).toFixed(1)}svh)`; };

  const read = () => {
    const r = root.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - sticky.offsetHeight)));
    return Math.min(shots.length - 1, Math.max(0, t * items() - cfg.holdStart));
  };

  let active = -1, label = '';
  const update = (s: number) => {
    let now = 0;
    first.forEach((f, i) => { if (s + cfg.projectTransitionOffset >= f) now = i; });
    if (now !== active) {
      active = now;
      articles.forEach((a, i) => {
        a.classList.toggle('is-active', i === now);
        a.classList.toggle('is-before', i < now);
        a.inert = i !== now;
      });
    }
    const n = projects[now].shots.length;
    fills.forEach((f, i) => { f.style.transform = `scaleX(${Math.min(1, Math.max(0, (s - first[i] + 1) / projects[i].shots.length)).toFixed(3)})`; });
    const next = `${pad(Math.min(n, Math.max(1, Math.round(s) - first[now] + 1)))} / ${pad(n)}`;
    if (next !== label) count.textContent = label = next;
  };

  setHeight();
  update(0);

  // three.js is only fetched for people who get the 3D version
  const { HelixScene } = await import('./HelixScene');
  const scene = new HelixScene(stage, shots, cfg, () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (mobile.matches) return [6, 2, w - 6, h - 4];
    // right of the copy, below the nav
    const copy = root.querySelector('.tn-stack')!.getBoundingClientRect().right - stage.getBoundingClientRect().left;
    return [copy + 28, 76, w - 12, h - 12];
  });
  scene.onReady = () => stage.classList.add('is-ready');
  // The focused image is clickable: a clear link follows it around. When it is clicked, a real image takes the
  // canvas card's place so it can grow into the next page (src/modules/transition.js).
  const hit = root.querySelector<HTMLAnchorElement>('.tn-hit')!;
  let shown = -1;
  const place = () => {
    const f = scene.featured();
    hit.hidden = !f;
    if (!f) return;
    const [l, t, r, b] = f.box;
    Object.assign(hit.style, { left: `${stage.offsetLeft + l}px`, top: `${stage.offsetTop + t}px`, width: `${r - l}px`, height: `${b - t}px` });
    if (f.i === shown) return;
    shown = f.i;
    const p = projects[first.filter((n) => n <= f.i).length - 1];
    hit.href = `/work/${p.id}`;
    hit.dataset.cover = `/img/cover/${p.id}.webp`;
  };
  hit.addEventListener('freeze', () => { hit.style.backgroundImage = `url(${shots[shown].src})`; });
  hit.addEventListener('thaw', () => { hit.style.backgroundImage = ''; });
  scene.onFrame = (s) => { update(s); place(); };
  scene.setTarget(read(), true);

  const onScroll = () => scene.setTarget(read());
  addEventListener('scroll', onScroll, { passive: true });
  new ResizeObserver(() => { scene.resize(); onScroll(); }).observe(stage);
  new IntersectionObserver(([e]) => scene.setActive(e.isIntersecting), { rootMargin: '10% 0px' }).observe(root);
  mobile.addEventListener('change', () => { cfg = makeConfig(); setHeight(); scene.setConfig(cfg); scene.setTarget(read(), true); });
}
