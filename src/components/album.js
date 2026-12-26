const REST = 'framer-v-qa8tx2', PLAYING = 'framer-v-is0x3f';

/** Album cover: hover nudges the record out, click slides it out and back. */
export function mount(album) {
  const hover = (on) => album.classList.toggle('hover', on && album.classList.contains(REST));
  album.addEventListener('pointerover', (e) => e.pointerType !== 'touch' && hover(true));
  album.addEventListener('pointerleave', () => hover(false));
  album.addEventListener('pointerout', (e) => { if (!album.contains(e.relatedTarget)) hover(false); });
  const toggle = () => {
    const play = album.classList.contains(REST);
    album.classList.toggle(REST, !play);
    album.classList.toggle(PLAYING, play);
    album.classList.remove('hover');
    album.querySelector('.framer-y3gpu-container > div').style.cssText = `display:block;transform:${play ? 'rotate(180deg)' : 'none'}`;
  };
  album.addEventListener('click', toggle);
  album.addEventListener('keydown', (e) => { if (e.key === 'Enter') toggle(); });
}
