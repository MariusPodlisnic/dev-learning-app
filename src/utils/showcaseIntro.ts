export interface CosmicIntroWordSpec {
  id: string;
  text: string;
  color: string;
  fontSize: number;
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  startRot: number;
  delay: number;
  duration: number;
}

export interface ShowcaseIntroFrame {
  elapsedSec: number;
  phase: "words" | "brand" | "assemble" | "revealed";
  isComplete: boolean;
  shouldRevealUi: boolean;
  /** WebGL uDisperse value: 1.95 (wide cosmos sparkles) -> 0.0 (assembled 3D hologram) */
  introDisperse: number;
  /** Extra gentle rotational orbit velocity during cosmic assembly */
  introSpinBoost: number;
  /** Smooth 0..1 fade-in for horizon ridge & perimeter cel-shaded shards */
  backdropDecorAlpha: number;
  /** Brand wordmark ("DEVY") opacity, scale, letter-spacing (em), blur (px) */
  brandOpacity: number;
  brandScale: number;
  brandLetterSpacingEm: number;
  brandBlurPx: number;
  /** Shockwave rings progress (0..1 when active, -1 when inactive) */
  mergeShockProgress: number;
  assembleShockProgress: number;
}

export interface CosmicWordFrameState {
  opacity: number;
  x: number;
  y: number;
  scale: number;
  rotateDeg: number;
  blurPx: number;
}

/** Total intro timeline milestones (in seconds) — slow, silky, and easy to read */
export const SHOWCASE_INTRO_TIMING = {
  /** Words finish converging into the center core */
  wordsEndSec: 3.35,
  /** "DEVY" wordmark starts blooming smoothly from merged words */
  brandStartSec: 2.75,
  /** "DEVY" reaches full clarity & begins calm hold */
  brandHoldStartSec: 3.4,
  /** "DEVY" begins airy dissolve into assembling WebGL hologram */
  brandFadeStartSec: 4.0,
  /** "DEVY" fully dissolved */
  brandEndSec: 4.65,
  /** WebGL sparkles begin smoothly spiraling into the 3D Floating Dev Island */
  assembleStartSec: 3.55,
  /** WebGL hologram reaches 100% locked crystalline form */
  assembleEndSec: 5.55,
  /** Navbar, hero headline, subtitle & Begin Your Adventure CTA begin staggered reveal */
  uiRevealSec: 5.1,
  /** Intro overlay completely finished and unmounted */
  completeSec: 6.1,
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
  { text: "ARCADE", color: "#FB923C" },
  { text: "def solve():", color: "#6EE7B7" },
  { text: "O(log n)", color: "#FFDE59" },
  { text: "SELECT *", color: "#38BDF8" },
  { text: "HTTP 200 OK", color: "#FF90E8" },
  { text: "VISUAL LAB", color: "#6EE7B7" },
  { text: "SHARDING", color: "#C4B5FD" },
  { text: "TWO POINTERS", color: "#B8FF3B" },
  { text: "JWT · TLS 1.3", color: "#FF90E8" },
  { text: "BINARY TREE", color: "#FFDE59" },
  { text: "ASYNC QUEUE", color: "#C4B5FD" },
  { text: "BUG HUNT", color: "#FB923C" },
  { text: "INDEX SCAN", color: "#38BDF8" },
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
 * Generates curved orbital flight paths sized gracefully to the current viewport,
 * staggered across ~1.05s with a generous ~2.15s readable flight per word.
 */
export function buildCosmicIntroWordSpecs(
  viewportWidth: number,
  viewportHeight: number,
): CosmicIntroWordSpec[] {
  const rng = makeRng(441109);
  const w = Math.max(340, viewportWidth);
  const h = Math.max(460, viewportHeight);
  const isCompact = w < 640;
  const rx = Math.min(w * (isCompact ? 0.52 : 0.46), 620);
  const ry = Math.min(h * (isCompact ? 0.42 : 0.40), 340);

  return COSMIC_INTRO_WORDS.map((item, idx) => {
    const baseAngle =
      (idx / COSMIC_INTRO_WORDS.length) * Math.PI * 2 + (rng() - 0.5) * 0.22;
    const radiusScale = 0.88 + rng() * 0.28;
    const startX = Math.cos(baseAngle) * rx * radiusScale;
    const startY = Math.sin(baseAngle) * ry * radiusScale;

    // Uniform clockwise cosmic spiral streamline so neighboring words never cross paths
    const tangentAngle = baseAngle + 0.52;
    const ctrlX = Math.cos(tangentAngle) * rx * 0.54;
    const ctrlY = Math.sin(tangentAngle) * ry * 0.54;

    // Stagger evenly into 3 gentle waves so words remain clearly readable
    const wave = idx % 3;
    const delay = wave * 0.28 + (Math.floor(idx / 3) / 6) * 0.34;
    const duration = 2.15 + rng() * 0.32;

    return {
      id: `cosmic-word-${idx}`,
      text: item.text,
      color: item.color,
      fontSize: isCompact
        ? 11 + Math.floor(rng() * 5)
        : 13 + Math.floor(rng() * 8),
      startX,
      startY,
      ctrlX,
      ctrlY,
      startRot: (rng() - 0.5) * 14,
      delay,
      duration,
    };
  });
}

/**
 * Evaluates a single flying word's silky quadratic-Bezier position, scale,
 * opacity, and focus at time `elapsedSec`.
 * Stays crisp and easily readable through the first 68% of flight, then smoothly
 * accelerates and merges into the center light core.
 */
export function evaluateCosmicWordFrame(
  spec: CosmicIntroWordSpec,
  elapsedSec: number,
): CosmicWordFrameState {
  const rawT = (elapsedSec - spec.delay) / spec.duration;
  if (rawT <= 0 || rawT >= 1.04) {
    return { opacity: 0, x: spec.startX, y: spec.startY, scale: 1, rotateDeg: spec.startRot, blurPx: 0 };
  }

  const t = clamp01(rawT);
  // Two-stage smooth flight: gentle readable float (0..0.65) -> smooth inward convergence (0.65..1.0)
  const slowGlide = easeOutCubic(Math.min(1, t / 0.72)) * 0.36;
  const mergePull = easeInOutCubic(clamp01((t - 0.32) / 0.68)) * 0.64;
  const pathP = clamp01(slowGlide + mergePull);

  // Quadratic Bezier from (startX, startY) -> (ctrlX, ctrlY) -> (0, 0)
  const inv = 1 - pathP;
  const x = inv * inv * spec.startX + 2 * inv * pathP * spec.ctrlX;
  const y = inv * inv * spec.startY + 2 * inv * pathP * spec.ctrlY;

  const fadeIn = easeOutCubic(clamp01(t / 0.22));
  const fadeOut = 1 - easeInOutSine(clamp01((t - 0.78) / 0.22));
  const opacity = fadeIn * fadeOut * 0.94;

  // Crisp full readability during main glide, subtle merge scale-down & air blur at very end
  const scale = lerp(1.06, 0.36, easeInOutCubic(clamp01((t - 0.45) / 0.55)));
  const rotateDeg = lerp(spec.startRot, 0, easeInOutSine(pathP));
  const blurPx = t > 0.76 ? easeInOutSine((t - 0.76) / 0.24) * 10 : 0;

  return { opacity, x, y, scale, rotateDeg, blurPx };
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
      phase: "revealed",
      isComplete: true,
      shouldRevealUi: true,
      introDisperse: 0,
      introSpinBoost: 0,
      backdropDecorAlpha: 1,
      brandOpacity: 0,
      brandScale: 1,
      brandLetterSpacingEm: 0.04,
      brandBlurPx: 0,
      mergeShockProgress: -1,
      assembleShockProgress: -1,
    };
  }

  const t = Math.max(0, elapsedSec);

  // Phase classification
  let phase: ShowcaseIntroFrame["phase"] = "words";
  if (t >= SHOWCASE_INTRO_TIMING.uiRevealSec) {
    phase = "revealed";
  } else if (t >= SHOWCASE_INTRO_TIMING.assembleStartSec) {
    phase = "assemble";
  } else if (t >= SHOWCASE_INTRO_TIMING.brandStartSec) {
    phase = "brand";
  }

  // Smooth WebGL sparkle dispersion: starts wide in deep cosmos (1.95), smoothly glides to 0.0!
  const assembleT = clamp01(
    (t - SHOWCASE_INTRO_TIMING.assembleStartSec) /
      (SHOWCASE_INTRO_TIMING.assembleEndSec -
        SHOWCASE_INTRO_TIMING.assembleStartSec),
  );
  const introDisperse = 1.95 * (1 - easeInOutQuint(assembleT));
  const introSpinBoost =
    assembleT > 0 && assembleT < 1
      ? Math.sin(assembleT * Math.PI) * 0.52
      : t < SHOWCASE_INTRO_TIMING.assembleStartSec
        ? 0.08
        : 0;

  // Fade in perimeter cel-shaded shards & horizon ridge smoothly after hologram takes shape
  const backdropDecorAlpha = easeInOutSine(clamp01((t - 4.1) / 1.3));

  // Luminous "DEVY" brand bloom (2.75s -> 4.65s) with calm readable hold
  let brandOpacity = 0;
  let brandScale = 0.84;
  let brandLetterSpacingEm = 0.34;
  let brandBlurPx = 0;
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
    brandScale = lerp(0.84, 1.03, enterP) + exitP * 0.24;
    brandLetterSpacingEm = lerp(0.34, 0.04, enterP) + exitP * 0.28;
    brandBlurPx = (1 - enterP) * 6 + exitP * 14;
  }

  // Soft expanding cosmic shockwaves on DEVY merge (2.85s) & Hologram ignition (3.85s)
  const mergeShockRaw = (t - 2.85) / 1.35;
  const mergeShockProgress =
    mergeShockRaw >= 0 && mergeShockRaw <= 1 ? mergeShockRaw : -1;

  const assembleShockRaw = (t - 3.85) / 1.45;
  const assembleShockProgress =
    assembleShockRaw >= 0 && assembleShockRaw <= 1 ? assembleShockRaw : -1;

  return {
    elapsedSec: t,
    phase,
    isComplete: false,
    shouldRevealUi: t >= SHOWCASE_INTRO_TIMING.uiRevealSec,
    introDisperse,
    introSpinBoost,
    backdropDecorAlpha,
    brandOpacity,
    brandScale,
    brandLetterSpacingEm,
    brandBlurPx,
    mergeShockProgress,
    assembleShockProgress,
  };
}
