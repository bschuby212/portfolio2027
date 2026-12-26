/* The music pill. Same behaviour as the portfoliomusic repo without React: the Spotify playlist is shuffled
   on every visit, plays 30 second previews, and song five is always Rick. Nothing plays until it is pressed.
   Songs come from /api/playlist and /api/spotify. If those are unavailable, two royalty-free tracks stand in. */
const PLAYLIST = 'https://open.spotify.com/playlist/5zXp8gIyEeJteiSZj1RTqJ';
const SURPRISE = { url: 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT' };
const SURPRISE_AFTER = 4;
const STAND_INS = [
  { src: '/audio/track-a.mp3', title: 'SoundHelix Song', artist: 'T. Schürger' },
  { src: '/audio/track-b.mp3', title: 'SoundHelix Techno', artist: 'T. Schürger' },
];
const VOLUME = 0.25;

const svg = (body, o = '') => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${o}>${body}</svg>`;
const NOTE = svg('<circle cx="8" cy="18" r="4"/><path d="M12 18V2l7 4"/>', 'style="width:15px;height:15px"');
const PLAY = svg('<path d="M6 3.5v17l14-8.500z" fill="currentColor" stroke="none"/>');
const PAUSE = svg('<path d="M6.500 4.500h4v15h-4zM13.500 4.500h4v15h-4z" fill="currentColor" stroke="none"/>');
const SHUFFLE = svg('<path d="m18 14 4 4-4 4M18 2l4 4-4 4M2 18h2a4 4 0 0 0 3.300-1.700l5.400-8.600A4 4 0 0 1 16 6h6M2 6h2a4 4 0 0 1 3.600 2.200M22 18h-6a4 4 0 0 1-3.300-1.800l-.4-.5"/>');

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const getJson = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); };

export function mountPlayer(root) {
  root.innerHTML = `
    <aside class="mp" data-embedded="true" data-expand="down" data-expanded="false" data-playing="false" aria-label="Music player">
      <div class="mp-collapsed" data-open>
        <button type="button" class="mp-icon-btn" aria-label="Expand music player">${NOTE}</button>
        <span class="mp-disc-shell" aria-hidden="true"><span class="mp-disc" data-art></span></span>
        <button type="button" class="mp-icon-btn mp-collapsed-play" data-play></button>
        <button type="button" class="mp-icon-btn mp-collapsed-shuffle" data-shuffle aria-label="Reshuffle playlist" hidden>${SHUFFLE}</button>
      </div>
      <div class="mp-expanded"><div class="mp-expanded-inner mp-expanded-embed" data-close>
        <div class="mp-top">
          <div class="mp-art" data-art></div>
          <div class="mp-meta" aria-live="polite"><span class="mp-title"></span><span class="mp-artist"></span></div>
        </div>
        <div class="mp-transport">
          <button type="button" class="mp-ctrl mp-ctrl-shuffle" data-shuffle aria-label="Reshuffle playlist">${SHUFFLE}</button>
          <button type="button" class="mp-ctrl mp-ctrl-play" data-play></button>
          <button type="button" class="mp-ctrl" data-collapse aria-label="Collapse music player">${svg('<path d="M18 6 6 18M6 6l12 12"/>')}</button>
        </div>
      </div></div>
    </aside>`;
  const mp = root.firstElementChild;
  const $ = (s) => mp.querySelector(s), $$ = (s) => mp.querySelectorAll(s);

  const audio = new Audio();
  audio.preload = 'none';
  audio.volume = VOLUME;
  let library = [], queue = [], at = 0, playing = false, open = false, failures = 0, run = 0;

  function render() {
    const t = queue[at];
    mp.dataset.playing = root.dataset.playing = playing;
    mp.dataset.expanded = root.dataset.expanded = open;
    $('.mp-title').textContent = t?.title || (t?.failed ? 'Track unavailable' : 'Loading track');
    $('.mp-artist').textContent = t?.artist || '';
    $$('[data-play]').forEach((b) => { b.innerHTML = playing ? PAUSE : PLAY; b.setAttribute('aria-label', playing ? 'Pause' : 'Play'); });
    $('.mp-collapsed-shuffle').hidden = !playing;
    $$('[data-art]').forEach((a) => {
      if (a.dataset.src === (t?.art || 'none')) return;
      a.dataset.src = t?.art || 'none';
      a.innerHTML = t?.art ? '<img alt="">' : `<span class="${a.matches('.mp-disc') ? 'mp-disc' : 'mp-art'}-fallback">${NOTE}</span>`;
      if (t?.art) a.firstChild.src = t.art;
    });
    $('.mp-collapsed').inert = open;
    $('.mp-expanded').inert = !open;
  }

  /** Title, artist, artwork and preview for one track, fetched once. */
  function details(t) {
    if (!t || t.title) return Promise.resolve();
    return (t.pending ??= getJson(`/api/spotify?url=${encodeURIComponent(t.url)}`)
      .then((m) => Object.assign(t, { title: m.title, artist: m.artist, art: m.artworkUrl, src: m.previewUrl }))
      .catch(() => { t.failed = true; })
      .finally(() => { t.pending = null; render(); }));
  }

  function deal() {
    const last = queue[at];
    queue = shuffle(library);
    if (library[0]?.url) queue.splice(Math.min(SURPRISE_AFTER, queue.length), 0, SURPRISE);
    if (queue[0] === last && queue.length > 1) queue.push(queue.shift());
    at = 0;
  }

  async function play() {
    const mine = ++run;           // a newer press cancels an older one still loading
    const t = queue[at];
    if (!t) return;
    playing = true;
    render();
    await details(t);
    if (mine !== run) return;
    if (!t.src) return skip();
    if (audio.dataset.src !== t.src) { audio.src = t.src; audio.dataset.src = t.src; }
    try {
      await audio.play();
      failures = 0;
      details(queue[(at + 1) % queue.length]);
    } catch (e) {
      if (mine !== run || e.name === 'AbortError') return;
      if (e.name === 'NotAllowedError') { playing = false; render(); } else skip();
    }
  }
  function pause() { run++; playing = false; audio.pause(); render(); }
  function step() { at = (at + 1) % queue.length; return play(); }
  function skip() {               // no preview for this one: try the next, but stop after a full lap
    if (++failures >= queue.length) { failures = 0; return pause(); }
    return step();
  }

  audio.addEventListener('ended', step);
  audio.addEventListener('pause', () => { if (playing && !audio.ended && audio.dataset.src === queue[at]?.src && audio.currentTime > 0) { playing = false; render(); } });

  const setOpen = (v, focus) => { open = v; render(); if (focus) (v ? $('[data-collapse]') : $('[data-open] button')).focus({ preventScroll: true }); };
  mp.addEventListener('click', (e) => {
    if (e.target.closest('[data-play]')) return playing ? pause() : play();
    if (e.target.closest('[data-shuffle]')) { deal(); return playing ? play() : (render(), details(queue[0])); }
    if (e.target.closest('[data-open]')) return setOpen(true, true);
    if (e.target.closest('[data-close]')) setOpen(false, true);
  });
  mp.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) setOpen(false, true); });

  render();
  getJson(`/api/playlist?url=${encodeURIComponent(PLAYLIST)}`)
    .then((d) => d.tracks.map((t) => ({ url: t.spotifyUrl })))
    // the first track has to resolve too, or there is nothing to show
    .then(async (list) => { library = list; deal(); await details(queue[0]); if (queue[0].failed) throw new Error('no track details'); })
    .catch(() => { library = STAND_INS; deal(); })
    .finally(render);
}
