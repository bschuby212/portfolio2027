import type { HelixConfig } from './config';

export interface CardPose {
  x: number;
  y: number;
  z: number;
  rotY: number;
  scale: number;
  /** 0 = far from focus, 1 = featured */
  focus: number;
  /** 0..1 how washed out toward the background the card is */
  fade: number;
}

/**
 * Parametric helix. `d` is the card's offset from the focal position in items
 * (negative = already passed, above; positive = upcoming, below).
 *
 * The same scalar drives height, angle and radius, so vertical travel and
 * rotation are locked together: one scroll value, one continuous structure.
 */
export function poseFor(d: number, c: HelixConfig, out: CardPose): CardPose {
  const y = -d * c.spacing;

  // Funnel: radius varies with height (in items) above/below the focus.
  const h = -d;
  const shaped = Math.sign(h) * Math.pow(Math.abs(h), c.funnelCurvature);
  const r = c.radius * Math.max(c.minRadiusRatio, 1 + c.funnel * shaped);

  const theta = d * c.rotationPerItem;

  // Gaussian "attention" around the focus.
  const focus = Math.exp(-(d * d) / (2 * c.alignSigma * c.alignSigma));

  // Position on the helix, with the axis placed so the featured card sits at z = 0.
  out.x = r * Math.sin(theta);
  out.z = r * Math.cos(theta) - c.radius + focus * c.featuredLift;
  out.y = y;

  // Cards face outward from the axis; near the focus they turn to face the camera.
  out.rotY = theta * (1 - focus);
  // Cards shrink away from the focus, which leaves room for all of them without overlap.
  const near = Math.exp(-(d * d) / (2 * c.scaleSigma * c.scaleSigma));
  out.scale = c.farScale + (c.featuredScale - c.farScale) * near;
  out.focus = focus;

  // Atmospheric depth: cards toward the back of the helix wash out toward the page.
  const back = (1 - Math.cos(theta)) / 2; // 0 front, 1 directly behind
  const edge = smoothstep(c.visibleRange - c.fadeBand, c.visibleRange, Math.abs(d));
  out.fade = Math.min(1, back * back * c.depthFade + edge);
  return out;
}

export function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
