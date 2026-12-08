export interface CosmicIntroWordSpec {
  id: string;
  text: string;
  color: string;
  fontSize: number;
  /** Visual depth plane: 0.68 (deep background) -> 1.0 (mid) -> 1.24 (foreground hero) */
  depth: number;
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  startRot: number;
  floatPhase: number;
  delay: number;
  duration: number;
}

export interface ShowcaseIntroFrame {
  elapsedSec: number;
  /** Normalized 0..1 progress up to UI reveal */
  progressToReveal: number;
  phase: "words" | "brand" | "assemble" | "revealed";
  isComplete: boolean;
  shouldRevealUi: boolean;
  /** WebGL uDisperse value: 2.25 (wide deep-space cosmos) -> 0.0 (assembled 3D hologram) */
  introDisperse: number;
  /** Extra gentle rotational orbit velocity during cosmic assembly */
  introSpinBoost: number;
  /** Smooth 0..1 fade-in for twilight horizon ridge & cel-shaded perimeter shards */
  backdropDecorAlpha: number;
  /** Volumetric center nebula intensity (swells during word convergence & DEVY bloom) */
  nebulaCoreIntensity: number;
  /** Delicate rotating celestial astrolabe guide rings alpha around center */
  astrolabeAlpha: number;
  /** Brand wordmark ("DEVY") opacity, scale, letter-spacing (em), blur (px) */
  brandOpacity: number;
  brandScale: number;
  brandLetterSpacingEm: number;
  brandBlurPx: number;
  /** Delicate hairline divider + mono caption beneath DEVY */
  brandSubOpacity: number;
  brandRuleScaleX: number;
  /** Shockwave rings progress (0..1 when active, -1 when inactive) */
  mergeShockProgress: number;
  mergeEchoProgress: number;
  assembleShockProgress: number;
  assembleEchoProgress: number;
}

export interface CosmicWordFrameState {
  opacity: number;
  x: number;
  y: number;
  scale: number;
  rotateDeg: number;
  blurPx: number;
}

/**
 * Luxuriously slow, dreamy cosmic intro timeline (in seconds).
 * Gives the viewer generous time to read every gliding phrase across the cosmos,
 * savor the DEVY bloom, and watch 14,000+ WebGL sparkles smoothly coalesce.
 */
export const SHOWCASE_INTRO_TIMING = {
  /** Words finish gliding and merging smoothly into center */
  wordsEndSec: 5.15,
  /** "DEVY" wordmark starts blooming slowly from converged stardust */
  brandStartSec: 4.3,
  /** "DEVY" reaches crisp full luminance and begins serene hold */
  brandHoldStartSec: 5.25,
  /** "DEVY" begins airy dissolve into assembling WebGL hologram */
  brandFadeStartSec: 6.05,
  /** "DEVY" fully dissolved */
  brandEndSec: 6.95,
  /** WebGL sparkles begin spiraling smoothly into the 3D Floating Dev Island */
  assembleStartSec: 5.35,
  /** WebGL hologram reaches 100% locked crystalline structure */
  assembleEndSec: 8.15,
  /** Navbar, hero headline, subtitle & Begin Your Adventure CTA begin silky staggered reveal */
  uiRevealSec: 7.55,
  /** Intro overlay completely finished and unmounted */
  completeSec: 8.85,
} as const;

export const COSMIC_INTRO_WORDS: readonly {
  text: string;
  color: string;
}[] = [
  { text: "PYTHON 3.11", color: "#B8FF3B" },
  { text: "ALGORITHMS", color: "#FFDE59" },
  { text: "SYSTEM DESIGN", color: "#C4B5FD" },
  { text: "LIVE SQL", color: "#38BDF8" },
  { text: "BACKEND APIS", color: "#FF90E8" },
  { text: "MINI-GAME ARCADE", color: "#FB923C" },
  { text: "def solve():", color: "#6EE7B7" },
  { text: "O(log n)", color: "#FFDE59" },
  { text: "SELECT * FROM", color: "#38BDF8" },
  { text: "HTTP 200 OK", color: "#FF90E8" },
  { text: "VISUAL ALGO LAB", color: "#6EE7B7" },
  { text: "SHARDING", color: "#C4B5FD" },
  { text: "TWO POINTERS", color: "#B8FF3B" },
  { text: "JWT · TLS 1.3", color: "#FF90E8" },
  { text: "BINARY TREE", color: "#FFDE59" },
  { text: "ASYNC QUEUE", color: "#C4B5FD" },
  { text: "BUG HUNT", color: "#FB923C" },
  { text: "B-TREE INDEX", color: "#38BDF8" },
  { text: "DYNAMIC PROG", color: "#B8FF3B" },
  { text: "LOAD BALANCER", color: "#6EE7B7" },
];

export function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function easeOutCubic(value: number): number {
  const t = clamp01(value);
  return 1 - Math.pow(1 - t, 3);
}

export function easeInOutSine(value: number): number {
  const t = clamp01(value);
  return 0.5 * (1 - Math.cos(Math.PI * t));
}

export function easeInOutCubic(value: number): number {
  const t = clamp01(value);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function easeInOutQuint(value: number): number {
  const t = clamp01(value);
  return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates slow, non-overlapping clockwise galaxy streamline trajectories
 * across 3 depth parallax planes so every phrase floats serenely and remains
 * crystal-clear to read for 3+ seconds before smoothly curving into center.
 */
export function buildCosmicIntroWordSpecs(
  viewportWidth: number,
  viewportHeight: number,
): CosmicIntroWordSpec[] {
  const rng = makeRng(441109);
  const w = Math.max(340, viewportWidth);
  const h = Math.max(460, viewportHeight);
  const isCompact = w < 640;
  const rx = Math.min(w * (isCompact ? 0.50 : 0.46), 630);
  const ry = Math.min(h * (isCompact ? 0.42 : 0.41), 355);

  const depthPlanes = [1.18, 0.96, 0.76, 1.06] as const;

  return COSMIC_INTRO_WORDS.map((item, idx) => {
    const baseAngle =
      (idx / COSMIC_INTRO_WORDS.length) * Math.PI * 2 + (rng() - 0.5) * 0.14;
    const depth = depthPlanes[idx % depthPlanes.length];
    const radiusScale = 0.86 + (idx % 3) * 0.11 + rng() * 0.08;
    const startX = Math.cos(baseAngle) * rx * radiusScale;
    const startY = Math.sin(baseAngle) * ry * radiusScale;

    // Uniform clockwise cosmic spiral streamline so neighboring words never cross paths
    const tangentAngle = baseAngle + 0.54;
    const ctrlX = Math.cos(tangentAngle) * rx * 0.56;
    const ctrlY = Math.sin(tangentAngle) * ry * 0.56;

    // Stagger across 4 unhurried waves (0.0s -> 1.48s) with ~3.45s readable flight each
    const wave = idx % 4;
    const withinWave = Math.floor(idx / 4) / 5;
    const delay = wave * 0.34 + withinWave * 0.32;
    const duration = 3.45 + rng() * 0.38;

    const baseSize = isCompact ? 11.5 : 14.5;
    const fontSize = Math.round(baseSize * (0.84 + depth * 0.24));

    return {
      id: `cosmic-word-${idx}`,
      text: item.text,
      color: item.color,
      fontSize,
      depth,
      startX,
      startY,
      ctrlX,
      ctrlY,
      startRot: (rng() - 0.5) * 10,
      floatPhase: rng() * Math.PI * 2,
      delay,
      duration,
    };
  });
}

/**
 * Evaluates a single flying word's silky quadratic-Bezier orbit, weightless
 * hover drift, depth-plane scale, opacity, and subtle merge blur.
 * Remains completely crisp and readable through the first 74% of its flight.
 */
export function evaluateCosmicWordFrame(
  spec: CosmicIntroWordSpec,
  elapsedSec: number,
): CosmicWordFrameState {
  const rawT = (elapsedSec - spec.delay) / spec.duration;
  if (rawT <= 0 || rawT >= 1.03) {
    return {
      opacity: 0,
      x: spec.startX,
      y: spec.startY,
      scale: spec.depth,
      rotateDeg: spec.startRot,
      blurPx: 0,
    };
  }

  const t = clamp01(rawT);

  // Two-stage dreamy flight:
  // 0..0.72: slow, airy weightless drift along outer spiral arc (crystal clear!)
  // 0.40..1.00: smooth quintic gravity curve pulling gently into center core
  const slowGlide = easeOutCubic(Math.min(1, t / 0.76)) * 0.30;
  const mergePull = easeInOutQuint(clamp01((t - 0.28) / 0.72)) * 0.70;
  const pathP = clamp01(slowGlide + mergePull);

  // Quadratic Bezier from (startX, startY) -> (ctrlX, ctrlY) -> (0, 0)
  const inv = 1 - pathP;
  const weightlessBob = Math.sin(elapsedSec * 1.45 + spec.floatPhase) * 6 * inv;
  const x = inv * inv * spec.startX + 2 * inv * pathP * spec.ctrlX;
  const y =
    inv * inv * spec.startY + 2 * inv * pathP * spec.ctrlY + weightlessBob;

  const fadeIn = easeInOutSine(clamp01(t / 0.22));
  const fadeOut = 1 - easeInOutSine(clamp01((t - 0.80) / 0.20));
  const depthAlpha = lerp(0.72, 1.0, clamp01((spec.depth - 0.7) / 0.5));
  const opacity = fadeIn * fadeOut * depthAlpha * 0.96;

  // Crisp full size during readable glide, smooth graceful convergence scale-down at end
  const scale =
    spec.depth * lerp(1.03, 0.34, easeInOutCubic(clamp01((t - 0.56) / 0.44)));
  const rotateDeg = lerp(spec.startRot, 0, easeInOutSine(pathP));
  const blurPx = t > 0.80 ? easeInOutSine((t - 0.80) / 0.20) * 10 : 0;

  return { opacity, x, y, scale, rotateDeg, blurPx };
}

function shockProgress(elapsedSec: number, startSec: number, durSec: number) {
  const p = (elapsedSec - startSec) / durSec;
  return p >= 0 && p <= 1 ? p : -1;
}

/**
 * Evaluates the full Showcase cosmic intro choreography at `elapsedSec`.
 */
export function getShowcaseIntroFrame(
  elapsedSec: number,
  skipped = false,
): ShowcaseIntroFrame {
  if (skipped || elapsedSec >= SHOWCASE_INTRO_TIMING.completeSec) {
    return {
      elapsedSec,
      progressToReveal: 1,
      phase: "revealed",
      isComplete: true,
      shouldRevealUi: true,
      introDisperse: 0,
      introSpinBoost: 0,
      backdropDecorAlpha: 1,
      nebulaCoreIntensity: 0,
      astrolabeAlpha: 0,
      brandOpacity: 0,
      brandScale: 1,
      brandLetterSpacingEm: 0.06,
      brandBlurPx: 0,
      brandSubOpacity: 0,
      brandRuleScaleX: 0,
      mergeShockProgress: -1,
      mergeEchoProgress: -1,
      assembleShockProgress: -1,
      assembleEchoProgress: -1,
    };
  }

  const t = Math.max(0, elapsedSec);
  const progressToReveal = clamp01(t / SHOWCASE_INTRO_TIMING.uiRevealSec);

  let phase: ShowcaseIntroFrame["phase"] = "words";
  if (t >= SHOWCASE_INTRO_TIMING.uiRevealSec) {
    phase = "revealed";
  } else if (t >= SHOWCASE_INTRO_TIMING.assembleStartSec) {
    phase = "assemble";
  } else if (t >= SHOWCASE_INTRO_TIMING.brandStartSec) {
    phase = "brand";
  }

  // Smooth WebGL sparkle dispersion: starts wide in deep cosmos (2.25), glides smoothly to 0.0 over 2.8s!
  const assembleT = clamp01(
    (t - SHOWCASE_INTRO_TIMING.assembleStartSec) /
      (SHOWCASE_INTRO_TIMING.assembleEndSec -
        SHOWCASE_INTRO_TIMING.assembleStartSec),
  );
  const introDisperse = 2.25 * (1 - easeInOutQuint(assembleT));
  const introSpinBoost =
    assembleT > 0 && assembleT < 1
      ? Math.sin(assembleT * Math.PI) * 0.46
      : t < SHOWCASE_INTRO_TIMING.assembleStartSec
        ? 0.06
        : 0;

  // Fade in twilight horizon & cel-shaded perimeter shards softly as the hologram locks in
  const backdropDecorAlpha = easeInOutSine(clamp01((t - 6.2) / 1.75));

  // Volumetric center nebula blooms gently as words converge, glows warmly behind DEVY, then dissolves into hologram
  const nebulaIn = easeInOutSine(clamp01((t - 2.6) / 2.2));
  const nebulaOut = 1 - easeInOutSine(clamp01((t - 6.6) / 1.9));
  const nebulaCoreIntensity = nebulaIn * nebulaOut;

  // Delicate rotating celestial astrolabe rings visible around DEVY bloom & early assembly
  const astroIn = easeInOutSine(clamp01((t - 3.6) / 1.3));
  const astroOut = 1 - easeInOutSine(clamp01((t - 6.4) / 1.5));
  const astrolabeAlpha = astroIn * astroOut;

  // Sculpted "DEVY" brand crystallization + serene hold + airy dissolve
  let brandOpacity = 0;
  let brandScale = 0.84;
  let brandLetterSpacingEm = 0.44;
  let brandBlurPx = 0;
  let brandSubOpacity = 0;
  let brandRuleScaleX = 0;

  if (
    t >= SHOWCASE_INTRO_TIMING.brandStartSec &&
    t <= SHOWCASE_INTRO_TIMING.brandEndSec
  ) {
    const enterP = easeOutCubic(
      clamp01(
        (t - SHOWCASE_INTRO_TIMING.brandStartSec) /
          (SHOWCASE_INTRO_TIMING.brandHoldStartSec -
            SHOWCASE_INTRO_TIMING.brandStartSec),
      ),
    );
    const exitP = easeInOutSine(
      clamp01(
        (t - SHOWCASE_INTRO_TIMING.brandFadeStartSec) /
          (SHOWCASE_INTRO_TIMING.brandEndSec -
            SHOWCASE_INTRO_TIMING.brandFadeStartSec),
      ),
    );
    brandOpacity = enterP * (1 - exitP);
    brandScale = lerp(0.84, 1.02, enterP) + exitP * 0.22;
    brandLetterSpacingEm = lerp(0.44, 0.06, enterP) + exitP * 0.30;
    brandBlurPx = (1 - enterP) * 7 + exitP * 14;

    const subEnter = easeOutCubic(
      clamp01((t - (SHOWCASE_INTRO_TIMING.brandStartSec + 0.35)) / 0.65),
    );
    brandSubOpacity = subEnter * (1 - exitP);
    brandRuleScaleX = easeInOutCubic(
      clamp01((t - (SHOWCASE_INTRO_TIMING.brandStartSec + 0.25)) / 0.75),
    ) * (1 - exitP);
  }

  return {
    elapsedSec: t,
    progressToReveal,
    phase,
    isComplete: false,
    shouldRevealUi: t >= SHOWCASE_INTRO_TIMING.uiRevealSec,
    introDisperse,
    introSpinBoost,
    backdropDecorAlpha,
    nebulaCoreIntensity,
    astrolabeAlpha,
    brandOpacity,
    brandScale,
    brandLetterSpacingEm,
    brandBlurPx,
    brandSubOpacity,
    brandRuleScaleX,
    mergeShockProgress: shockProgress(t, 4.45, 1.85),
    mergeEchoProgress: shockProgress(t, 4.78, 1.95),
    assembleShockProgress: shockProgress(t, 5.75, 2.0),
    assembleEchoProgress: shockProgress(t, 6.1, 2.1),
  };
}
