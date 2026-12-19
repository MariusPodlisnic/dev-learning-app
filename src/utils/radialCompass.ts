import { getCurriculumLessonSortKey } from "../constants/certificates";
import { TrackThemes } from "../constants/theme";
import {
  isLessonLockedForUser,
  type Lesson,
  type ViewMode,
} from "../types/lesson";
import { getBlitzRankFromHits } from "./arcadeRecords";

export type CompassSliceTheme =
  | "python"
  | "algorithms"
  | "systems"
  | "sql"
  | "apis"
  | "arcade"
  | "algolab";

export type DevyMood =
  | "happy"
  | "focused"
  | "curious"
  | "sparkle"
  | "cool"
  | "excited";

export interface CompassSliceItem {
  id: string;
  kind: "track" | "mode";
  trackKey?: string;
  targetMode?: ViewMode;
  bezelLabel: string;
  dockLabel: string;
  title: string;
  shortSub: string;
  ctaLabel: string;
  progress: number;
  accent: string;
  bgDeep: string;
  bgMid: string;
  bgGlow: string;
  theme: CompassSliceTheme;
  mood: DevyMood;
  isPro: boolean;
}

export interface CompassSliceSpan {
  start: number;
  end: number;
  mid: number;
  arc: number;
}

export const TAU = Math.PI * 2;
export const COMPASS_DOUBLE_CLICK_MS = 380;
export const COMPASS_DOUBLE_CLICK_RADIUS_PX = 24;

export interface CompassSliceTapRecord {
  idx: number;
  timestampMs: number;
  x?: number;
  y?: number;
}

export function normalizeAngle(angle: number): number {
  return ((angle % TAU) + TAU) % TAU;
}

export function shortestAngleDelta(from: number, to: number): number {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

export function computeCompassSliceSpans(
  count: number,
  rotation: number,
  weights?: readonly number[],
): CompassSliceSpan[] {
  if (count <= 0) return [];
  const effectiveWeights =
    weights && weights.length === count
      ? weights
      : Array.from({ length: count }, () => 1);
  const totalWeight = effectiveWeights.reduce(
    (sum, value) => sum + (value > 0 ? value : 1),
    0,
  );
  const spans: CompassSliceSpan[] = [];
  let cursor = rotation;
  for (let i = 0; i < count; i += 1) {
    const w = effectiveWeights[i] > 0 ? effectiveWeights[i] : 1;
    const arc = (w / totalWeight) * TAU;
    spans.push({
      start: cursor,
      end: cursor + arc,
      mid: cursor + arc / 2,
      arc,
    });
    cursor += arc;
  }
  return spans;
}

export function computeCompassHubRadius(width: number, height: number): number {
  const minDim = Math.min(Math.max(width, 280), Math.max(height, 280));
  if (width < 520) {
    return Math.max(104, Math.min(122, Math.round(minDim * 0.295)));
  }
  return Math.max(126, Math.min(168, Math.round(minDim * 0.255)));
}

export function hitTestCompassHub(
  px: number,
  py: number,
  cx: number,
  cy: number,
  hubRadius: number,
): boolean {
  return Math.hypot(px - cx, py - cy) <= hubRadius + 8;
}

export function resolveCompassSliceDoubleClickIdx(
  lastTap: CompassSliceTapRecord | null,
  currentIdx: number,
  nowMs: number,
  currentPos?: { x: number; y: number },
  windowMs: number = COMPASS_DOUBLE_CLICK_MS,
  maxDriftPx: number = COMPASS_DOUBLE_CLICK_RADIUS_PX,
): number {
  if (!lastTap) return -1;
  const elapsed = nowMs - lastTap.timestampMs;
  if (elapsed < 0 || elapsed > windowMs) return -1;

  if (
    currentPos &&
    typeof lastTap.x === "number" &&
    typeof lastTap.y === "number"
  ) {
    if (
      Math.hypot(currentPos.x - lastTap.x, currentPos.y - lastTap.y) <=
      maxDriftPx
    ) {
      return lastTap.idx;
    }
    return -1;
  }

  return lastTap.idx === currentIdx ? lastTap.idx : -1;
}

export function hitTestCompassSlice(
  px: number,
  py: number,
  cx: number,
  cy: number,
  hubRadius: number,
  spans: readonly CompassSliceSpan[],
): number {
  const dx = px - cx;
  const dy = py - cy;
  const dist = Math.hypot(dx, dy);
  if (dist < hubRadius + 8) return -1;

  const angle = Math.atan2(dy, dx);
  for (let i = 0; i < spans.length; i += 1) {
    const rel = normalizeAngle(angle - spans[i].start);
    if (rel < spans[i].arc) return i;
  }
  return -1;
}

export function computeSpotlightVelocity(
  currentMid: number,
  targetAngle: number = -Math.PI / 2,
): number {
  const delta = shortestAngleDelta(currentMid, targetAngle);
  return delta * 0.0042;
}

export function resolveNextTrackLesson(
  trackKey: string,
  lessons: readonly Lesson[],
  completedLessons: Record<string, boolean>,
  isPremium: boolean,
): Lesson | null {
  const trackLessons = lessons
    .filter((lesson) => lesson.track === trackKey)
    .sort(
      (a, b) =>
        getCurriculumLessonSortKey(trackKey, a) -
        getCurriculumLessonSortKey(trackKey, b),
    );
  if (trackLessons.length === 0) return null;

  const firstIncompleteUnlocked = trackLessons.find(
    (lesson) =>
      !completedLessons[lesson.id] && !isLessonLockedForUser(lesson, isPremium),
  );
  if (firstIncompleteUnlocked) return firstIncompleteUnlocked;

  const firstIncompleteAny = trackLessons.find(
    (lesson) => !completedLessons[lesson.id],
  );
  if (firstIncompleteAny) return firstIncompleteAny;

  const firstUnlocked = trackLessons.find(
    (lesson) => !isLessonLockedForUser(lesson, isPremium),
  );
  return firstUnlocked ?? trackLessons[0] ?? null;
}

interface BuildCompassSlicesParams {
  lessons: readonly Lesson[];
  completedLessons: Record<string, boolean>;
  isPremium: boolean;
  blitzBestHits?: number;
  solvedBugCount?: number;
}

function getTrackStats(
  trackKey: string,
  lessons: readonly Lesson[],
  completedLessons: Record<string, boolean>,
  fallbackTotal: number,
): { solved: number; total: number; progress: number } {
  const trackLessons = lessons.filter((lesson) => lesson.track === trackKey);
  const total = trackLessons.length || fallbackTotal;
  const solved = trackLessons.reduce(
    (count, lesson) => count + (completedLessons[lesson.id] ? 1 : 0),
    0,
  );
  return {
    solved,
    total,
    progress: total > 0 ? Math.min(1, solved / total) : 0,
  };
}

export function buildStudioCompassSlices({
  lessons,
  completedLessons,
  isPremium,
  blitzBestHits = 0,
  solvedBugCount = 0,
}: BuildCompassSlicesParams): CompassSliceItem[] {
  const py = getTrackStats("python_basics", lessons, completedLessons, 40);
  const algo = getTrackStats("algorithms", lessons, completedLessons, 35);
  const sys = getTrackStats("system_design", lessons, completedLessons, 35);
  const sql = getTrackStats("sql_databases", lessons, completedLessons, 20);
  const api = getTrackStats("backend_apis", lessons, completedLessons, 20);

  const proTag = isPremium ? "" : " · FREE PREVIEW";
  const arcadeProgress = Math.min(
    1,
    (Math.min(solvedBugCount, 25) / 25) * 0.65 +
      (Math.min(blitzBestHits, 15) / 15) * 0.35,
  );

  return [
    {
      id: "python_basics",
      kind: "track",
      trackKey: "python_basics",
      bezelLabel: "PYTHON",
      dockLabel: "Python",
      title: TrackThemes.python_basics.label,
      shortSub:
        py.solved > 0
          ? `${py.solved}/${py.total} Solved · Core & Syntax`
          : `${py.total} Modules · Free Track`,
      ctaLabel: py.solved > 0 ? "CONTINUE PYTHON →" : "START PYTHON →",
      progress: py.progress,
      accent: "#B8FF3B",
      bgDeep: "#091710",
      bgMid: "#13311D",
      bgGlow: "#4ADE80",
      theme: "python",
      mood: "happy",
      isPro: false,
    },
    {
      id: "algorithms",
      kind: "track",
      trackKey: "algorithms",
      bezelLabel: "ALGORITHMS",
      dockLabel: "Algorithms",
      title: TrackThemes.algorithms.label,
      shortSub:
        algo.solved > 0
          ? `${algo.solved}/${algo.total} Solved · Big-O & Graphs`
          : `${algo.total} Modules · Two Pointers${proTag}`,
      ctaLabel: algo.solved > 0 ? "CONTINUE ALGOS →" : "START ALGORITHMS →",
      progress: algo.progress,
      accent: "#FFDE59",
      bgDeep: "#1B1207",
      bgMid: "#3B240B",
      bgGlow: "#F59E0B",
      theme: "algorithms",
      mood: "focused",
      isPro: true,
    },
    {
      id: "system_design",
      kind: "track",
      trackKey: "system_design",
      bezelLabel: "SYSTEMS",
      dockLabel: "Systems",
      title: TrackThemes.system_design.label,
      shortSub:
        sys.solved > 0
          ? `${sys.solved}/${sys.total} Solved · Caches & Scale`
          : `${sys.total} Modules · Caches & Scale${proTag}`,
      ctaLabel: sys.solved > 0 ? "CONTINUE SYSTEMS →" : "EXPLORE SYSTEMS →",
      progress: sys.progress,
      accent: "#C4B5FD",
      bgDeep: "#120D22",
      bgMid: "#281C4F",
      bgGlow: "#8B5CF6",
      theme: "systems",
      mood: "curious",
      isPro: true,
    },
    {
      id: "sql_databases",
      kind: "track",
      trackKey: "sql_databases",
      bezelLabel: "SQL & DB",
      dockLabel: "SQL",
      title: TrackThemes.sql_databases.label,
      shortSub:
        sql.solved > 0
          ? `${sql.solved}/${sql.total} Solved · SQLite & Windows`
          : `${sql.total} Modules · Live SQLite${proTag}`,
      ctaLabel: sql.solved > 0 ? "CONTINUE SQL →" : "QUERY SQL →",
      progress: sql.progress,
      accent: "#38BDF8",
      bgDeep: "#071522",
      bgMid: "#0D2E4A",
      bgGlow: "#0EA5E9",
      theme: "sql",
      mood: "sparkle",
      isPro: true,
    },
    {
      id: "backend_apis",
      kind: "track",
      trackKey: "backend_apis",
      bezelLabel: "BACKEND APIS",
      dockLabel: "APIs",
      title: TrackThemes.backend_apis.label,
      shortSub:
        api.solved > 0
          ? `${api.solved}/${api.total} Solved · JWT & OWASP`
          : `${api.total} Modules · JWT & OWASP${proTag}`,
      ctaLabel: api.solved > 0 ? "CONTINUE APIS →" : "BUILD APIS →",
      progress: api.progress,
      accent: "#FF90E8",
      bgDeep: "#1F0A1B",
      bgMid: "#471439",
      bgGlow: "#EC4899",
      theme: "apis",
      mood: "cool",
      isPro: true,
    },
    {
      id: "arcade",
      kind: "mode",
      targetMode: "arcade",
      bezelLabel: "ARCADE",
      dockLabel: "Arcade",
      title: "Mini-Game Arcade",
      shortSub:
        blitzBestHits > 0
          ? `8 Cartridges · Best Blitz ${blitzBestHits} (${getBlitzRankFromHits(blitzBestHits)})`
          : `8 Cartridges · ${solvedBugCount}/25 Bugs · Builds`,
      ctaLabel: "INSERT COIN →",
      progress: arcadeProgress > 0 ? arcadeProgress : 0.25,
      accent: "#FB923C",
      bgDeep: "#1F0E08",
      bgMid: "#4A1E0E",
      bgGlow: "#F97316",
      theme: "arcade",
      mood: "excited",
      isPro: false,
    },
    {
      id: "algolab",
      kind: "mode",
      targetMode: "algolab",
      bezelLabel: "ALGO LAB",
      dockLabel: "Algo Lab",
      title: "Visual Algo Lab",
      shortSub: isPremium
        ? "8 Live Engines · Sort, Graph, Heap, DP"
        : "8 Visual Engines · Pro Preview",
      ctaLabel: "OPEN LAB →",
      progress: isPremium ? 0.5 : 0.2,
      accent: "#6EE7B7",
      bgDeep: "#071916",
      bgMid: "#113D34",
      bgGlow: "#10B981",
      theme: "algolab",
      mood: "sparkle",
      isPro: !isPremium,
    },
  ];
}
