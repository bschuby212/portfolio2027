/** A spring as a CSS linear() easing, from the same bounce and duration values Framer uses. */
export function spring(bounce = 0.2, duration = 0.4) {
  const zeta = Math.max(0.05, 1 - bounce);
  const w = Math.log(1000) / (zeta * duration);      // the envelope reaches 0.1% at `duration`
  const wd = w * Math.sqrt(Math.max(1e-6, 1 - zeta * zeta));
  const steps = 32;
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * duration;
    if (i === steps) return 1;
    return +(1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t))).toFixed(4);
  });
  return `linear(${points.join(',')})`;
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
