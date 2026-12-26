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

  /** Vertical field of view in degrees. Lower = flatter, less perspective. */
  fov: number;
  /** Camera distance from the featured card. 'auto' fits the featured card to `featuredFit`. */
  cameraDistance: number | 'auto';
  /** Fraction of canvas width / height the featured card should occupy when cameraDistance is 'auto'. */
  featuredFit: number;
  featuredFitHeight: number;
  /** Camera height relative to the focal point (world units). Positive looks slightly down on the helix. */
  cameraHeight: number;
  /** Where the helix axis sits horizontally in the canvas (0 = left edge, 1 = right edge). */
  featuredX: number;
  /** Where the focal point sits vertically in the canvas (0 = top, 1 = bottom). */
  featuredY: number;
  /** Extra scale for the featured screenshot. */
  featuredScale: number;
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
  radius: 2.75,
  funnel: 0.06,
  funnelCurvature: 1.15,
  minRadiusRatio: 0.55,
  spacing: 1.0,
  rotationPerItem: 0.9,
  cardWidth: 3.2,
  cardMaxHeight: 2.6,
  cornerRadius: 0.045,

  fov: 26,
  cameraDistance: 'auto',
  featuredFit: 0.43,
  featuredFitHeight: 0.52,
  cameraHeight: 0.5,
  featuredX: 0.7,
  featuredY: 0.5,
  featuredScale: 1.06,
  alignSigma: 0.42,
  featuredLift: 0.75,

  scrollPerItem: 0.8,
  holdStart: 0.25,
  holdEnd: 0.5,
  projectTransitionOffset: 0.18,
  smoothing: 9,

  visibleRange: 7,
  depthFade: 0.55,
  shadowOpacity: 0.22,
  maxDpr: 2,
  background: '#ececee',
  backColor: '#f4f5f7',
};

/** Phones: smaller radius, flatter perspective, featured card dominates the canvas. */
export const mobileOverrides: Partial<HelixConfig> = {
  radius: 2.1,
  funnel: 0.05,
  rotationPerItem: 0.78,
  spacing: 1.16,
  fov: 20,
  featuredFit: 0.8,
  featuredFitHeight: 0.6,
  cameraHeight: 0.35,
  featuredX: 0.5,
  featuredY: 0.48,
  alignSigma: 0.48,
  featuredLift: 0.4,
  scrollPerItem: 0.7,
  visibleRange: 5.5,
  shadowOpacity: 0.18,
  maxDpr: 2,
};

export const MOBILE_QUERY = '(max-width: 860px)';
