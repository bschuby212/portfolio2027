import { reducedMotion } from '../motion/spring.js';

/** Silent looping video: plays while it is on screen, pauses when it leaves. */
export function mount(video) {
  video.muted = true;
  if (reducedMotion()) { video.controls = true; return; }
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) video.play().catch(() => {});
    else video.pause();
  }).observe(video);
}
