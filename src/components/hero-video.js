import { reducedMotion } from '../motion/spring.js';

/** The signature that draws itself once in the hero. With "reduce motion" on, it is simply there, finished. */
export function mount(video) {
  if (!reducedMotion()) return;
  const finish = () => { video.pause(); video.currentTime = video.duration; };
  if (video.readyState) finish(); else video.addEventListener('loadedmetadata', finish, { once: true });
}
