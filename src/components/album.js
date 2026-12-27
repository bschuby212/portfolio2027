const REST = 'framer-v-qa8tx2', PLAYING = 'framer-v-is0x3f';

/** Album cover: hover nudges the record out, click slides it out with its Spotify play button in the middle, click again puts it back. */
export function mount(album) {
  const label = album.querySelector('[data-framer-name="player"]');
  const track = album.querySelector('iframe').src.replace(/theme=\d/, 'theme=1');
  const hover = (on) => album.classList.toggle('hover', on && album.classList.contains(REST));
  album.addEventListener('pointerover', (e) => e.pointerType !== 'touch' && hover(true));
  album.addEventListener('pointerout', (e) => { if (!album.contains(e.relatedTarget)) hover(false); });
  const toggle = () => {
    const play = album.classList.contains(REST);
    album.classList.toggle(REST, !play);
    album.classList.toggle(PLAYING, play);
    album.classList.remove('hover');
    album.firstElementChild.setAttribute('aria-pressed', play);
    if (!play) { label.replaceChildren(); return; }
    const player = document.createElement('div');
    player.className = 'framer-308d0p-container';
    player.innerHTML = '<iframe title="Spotify player" allow="autoplay; encrypted-media; clipboard-write; fullscreen; picture-in-picture" style="border:0;width:100%;height:100%"></iframe>';
    player.firstChild.src = track;
    label.replaceChildren(player);
  };
  album.addEventListener('click', toggle);
  album.addEventListener('keydown', (e) => { if (e.target.tagName !== 'IFRAME' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(); } });
}
