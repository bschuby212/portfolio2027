/**
 * Every tunable of the helix lives here. World units are arbitrary but
 * consistent: a landscape screenshot is `cardWidth` units wide.
 */
export interface HelixConfig {
  /** Distance of each screenshot from the invisible vertical axis, at the focal height. */
  radius: number;
  /** How much the radius grows per screenshot of height above the focus (negative = narrower at top). */
  funnel: number;
  /** Shape of the funnel silhouette. 1 = straight cone, >1 = flares more toward the ends. */
  funnelCurvature: number;
  /** Lower bound for the radius as a fraction of `radius`, so the funnel never collapses. */
  minRadiusRatio: number;
  /** Vertical distance between consecutive screenshots. */
  spacing: number;
  /** Helix rotation (radians) per screenshot — i.e. rotation speed relative to scroll. */
  rotationPerItem: number;
  /** Maximum card width (landscape) and height (portrait) in world units. Aspect ratio is preserved. */
  cardWidth: number;
  cardMaxHeight: number;
  /** Corner radius in world units. */
  cornerRadius: number;

  /** Camera distance and height relative to the focal point (world units). The zoom is worked out to fit the free space. */
  cameraDistance: number;
  cameraHeight: number;
  /** Extra scale for the featured screenshot. */
  featuredScale: number;
  /** Scale of cards far from the focus, and how quickly they shrink to it (gaussian sigma, in items). */
  farScale: number;
  scaleSigma: number;
  /** How many items away from the focus a card stays turned toward the camera (gaussian sigma). */
  alignSigma: number;
  /** How far the featured card steps forward out of the helix (world units). */
  featuredLift: number;

  /** Scroll distance per screenshot, in viewport heights. */
  scrollPerItem: number;
  /** Extra scroll (in items) held at the start and end of the pinned section. */
  holdStart: number;
  holdEnd: number;
  /**
   * How early (in items) the copy switches before the first screenshot of the next
   * project reaches the focal position. 0 = exactly at focus.
   */
  projectTransitionOffset: number;
  /** Scroll smoothing (1/s). Higher = tighter to the scrollbar. */
  smoothing: number;

  /** Items beyond this distance from the focus are culled. */
  visibleRange: number;
  /** Cards fade out completely over this many items before that. */
  fadeBand: number;
  /** How far (0..1) the furthest cards fade toward the background. */
  depthFade: number;
  /** Opacity of the soft contact shadow behind each card. */
  shadowOpacity: number;
  /** Device pixel ratio cap. */
  maxDpr: number;
  /** Background colour (must match the page). */
  background: string;
  /** Colour of the back face of a card. */
  backColor: string;
}

export const defaultConfig: HelixConfig = {
  // Solved together so that no two images touch and none leaves the safe area, at any scroll position.
  // If you change one of these, check the tornado all the way through again.
  radius: 3.846,
  spacing: 0.691,
  rotationPerItem: 0.73,
  farScale: 0.4,
  scaleSigma: 0.473,
  alignSigma: 0.454,
  featuredLift: 2.468,
  cameraHeight: 0.122,
  cameraDistance: 13.453,
  visibleRange: 2.347,
  fadeBand: 0.9,
  funnel: 0,
  cardWidth: 2.9,
  cardMaxHeight: 2.45,

  funnelCurvature: 1.15,
  minRadiusRatio: 0.55,
  featuredScale: 1,
  cornerRadius: 0.045,

  scrollPerItem: 0.8,
  holdStart: 0.25,
  holdEnd: 0.5,
  projectTransitionOffset: 0.18,
  smoothing: 9,

  depthFade: 0.5,
  shadowOpacity: 0.16,
  maxDpr: 2,
  background: '#ececee',
  backColor: '#f4f5f7',
};

/** Phones: fewer images at once, so the focused one can fill the width. */
export const mobileOverrides: Partial<HelixConfig> = {
  radius: 3.41,
  spacing: 2.192,
  rotationPerItem: 0.891,
  farScale: 0.354,
  scaleSigma: 0.35,
  alignSigma: 0.49,
  featuredLift: 2.19,
  cameraHeight: -0.798,
  cameraDistance: 9.315,
  visibleRange: 1.713,
  funnel: 0.063,
  scrollPerItem: 0.7,
};

export const MOBILE_QUERY = '(max-width: 860px)';
