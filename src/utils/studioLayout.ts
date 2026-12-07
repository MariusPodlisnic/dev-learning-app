import { readLocalJson, writeLocalJson } from "./storage";

export const STORAGE_STUDIO_SPLIT_KEY = "devlearn_studio_split_v1";
export const DEFAULT_STUDIO_SPLIT_RATIO = 0.46;
export const MIN_STUDIO_SPLIT_RATIO = 0.32;
export const MAX_STUDIO_SPLIT_RATIO = 0.68;

/**
 * Clamps the desktop Code Studio left-pane split ratio to comfortable reading & coding bounds.
 */
export function clampStudioSplitRatio(ratio: number): number {
  if (!Number.isFinite(ratio)) return DEFAULT_STUDIO_SPLIT_RATIO;
  return Math.min(
    MAX_STUDIO_SPLIT_RATIO,
    Math.max(MIN_STUDIO_SPLIT_RATIO, Math.round(ratio * 1000) / 1000),
  );
}

export function readStudioSplitRatio(): number {
  const saved = readLocalJson<{ ratio?: number } | null>(
    STORAGE_STUDIO_SPLIT_KEY,
    null,
  );
  if (saved && typeof saved.ratio === "number") {
    return clampStudioSplitRatio(saved.ratio);
  }
  return DEFAULT_STUDIO_SPLIT_RATIO;
}

export function writeStudioSplitRatio(ratio: number): void {
  writeLocalJson(STORAGE_STUDIO_SPLIT_KEY, {
    ratio: clampStudioSplitRatio(ratio),
  });
}
