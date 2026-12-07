import assert from "node:assert/strict";
import test from "node:test";
import { loadTsModule } from "./helpers/loadTs.mjs";

const {
  clampStudioSplitRatio,
  DEFAULT_STUDIO_SPLIT_RATIO,
  MAX_STUDIO_SPLIT_RATIO,
  MIN_STUDIO_SPLIT_RATIO,
  readStudioSplitRatio,
  writeStudioSplitRatio,
} = loadTsModule("src/utils/studioLayout.ts");

test("clampStudioSplitRatio bounds ratios cleanly and defaults invalid values", () => {
  assert.equal(clampStudioSplitRatio(0.1), MIN_STUDIO_SPLIT_RATIO);
  assert.equal(clampStudioSplitRatio(0.95), MAX_STUDIO_SPLIT_RATIO);
  assert.equal(clampStudioSplitRatio(0.52), 0.52);
  assert.equal(clampStudioSplitRatio(Number.NaN), DEFAULT_STUDIO_SPLIT_RATIO);
});

test("readStudioSplitRatio returns default when empty and persists clamped ratios", () => {
  const prevStorage = globalThis.localStorage;
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  try {
    assert.equal(readStudioSplitRatio(), DEFAULT_STUDIO_SPLIT_RATIO);
    writeStudioSplitRatio(0.58);
    assert.equal(readStudioSplitRatio(), 0.58);
    writeStudioSplitRatio(0.99);
    assert.equal(readStudioSplitRatio(), MAX_STUDIO_SPLIT_RATIO);
  } finally {
    globalThis.localStorage = prevStorage;
  }
});
