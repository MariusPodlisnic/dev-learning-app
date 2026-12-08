import assert from "node:assert/strict";
import test from "node:test";
import { loadTsModule } from "./helpers/loadTs.mjs";

const {
  buildStudioCompassSlices,
  computeCompassHubRadius,
  computeCompassSliceSpans,
  computeSpotlightVelocity,
  hitTestCompassSlice,
  normalizeAngle,
  resolveNextTrackLesson,
  TAU,
} = loadTsModule("src/utils/radialCompass.ts");

const { mergeCurriculumLessons } = loadTsModule("src/constants/curriculum.ts");

test("buildStudioCompassSlices returns all 7 destinations with real curriculum counts and progress", () => {
  const lessons = mergeCurriculumLessons([]);
  const pyFirstTwo = lessons
    .filter((l) => l.track === "python_basics")
    .slice(0, 4);
  const completedLessons = Object.fromEntries(
    pyFirstTwo.map((lesson) => [lesson.id, true]),
  );

  const slices = buildStudioCompassSlices({
    lessons,
    completedLessons,
    isPremium: false,
    blitzBestHits: 12,
    solvedBugCount: 5,
  });

  assert.equal(slices.length, 7);
  assert.deepEqual(
    slices.map((s) => s.id),
    [
      "python_basics",
      "algorithms",
      "system_design",
      "sql_databases",
      "backend_apis",
      "arcade",
      "algolab",
    ],
  );

  const pySlice = slices[0];
  assert.equal(pySlice.kind, "track");
  assert.equal(pySlice.ctaLabel, "CONTINUE PYTHON →");
  assert.ok(pySlice.shortSub.includes("4/"));
  assert.ok(pySlice.progress > 0 && pySlice.progress < 1);

  const arcadeSlice = slices[5];
  assert.equal(arcadeSlice.kind, "mode");
  assert.equal(arcadeSlice.targetMode, "arcade");
  assert.ok(arcadeSlice.shortSub.includes("Best Blitz 12"));

  const labSlice = slices[6];
  assert.equal(labSlice.kind, "mode");
  assert.equal(labSlice.targetMode, "algolab");
  assert.ok(labSlice.shortSub.includes("Pro Preview"));
});

test("computeCompassSliceSpans partitions 2π cleanly and hitTestCompassSlice resolves inner hub vs outer slices", () => {
  const spans = computeCompassSliceSpans(7, 0);
  assert.equal(spans.length, 7);

  const totalArc = spans.reduce((sum, sp) => sum + sp.arc, 0);
  assert.ok(Math.abs(totalArc - TAU) < 1e-9);

  // Inside center hub always returns -1
  assert.equal(hitTestCompassSlice(500, 300, 500, 300, 140, spans), -1);
  assert.equal(hitTestCompassSlice(540, 320, 500, 300, 140, spans), -1);

  // Point along midpoint of each slice hits that exact slice index
  for (let i = 0; i < spans.length; i += 1) {
    const px = 500 + Math.cos(spans[i].mid) * 240;
    const py = 300 + Math.sin(spans[i].mid) * 240;
    assert.equal(hitTestCompassSlice(px, py, 500, 300, 140, spans), i);
  }
});

test("normalizeAngle, computeCompassHubRadius, and computeSpotlightVelocity stay bounded", () => {
  assert.ok(Math.abs(normalizeAngle(-Math.PI / 2) - (3 * Math.PI) / 2) < 1e-9);

  const mobileR = computeCompassHubRadius(390, 490);
  assert.ok(mobileR >= 104 && mobileR <= 122);

  const desktopR = computeCompassHubRadius(1200, 660);
  assert.ok(desktopR >= 126 && desktopR <= 168);

  const velAtTop = computeSpotlightVelocity(-Math.PI / 2);
  assert.ok(Math.abs(velAtTop) < 1e-9);
  assert.ok(computeSpotlightVelocity(0) < 0);
});

test("resolveNextTrackLesson selects first incomplete unlocked lesson and respects Pro preview", () => {
  const lessons = mergeCurriculumLessons([]);
  const algoLessons = lessons.filter((l) => l.track === "algorithms");
  assert.ok(algoLessons.length > 1);

  // Free user starts on Module 01 (Free Pro Preview)
  const firstAlgo = resolveNextTrackLesson("algorithms", lessons, {}, false);
  assert.ok(firstAlgo);
  assert.equal(firstAlgo.lesson_order, 1);

  // After solving Module 01, resolves Module 02 (so UI can open paywall or lesson if Pro)
  const nextAlgoFree = resolveNextTrackLesson(
    "algorithms",
    lessons,
    { [firstAlgo.id]: true },
    false,
  );
  assert.ok(nextAlgoFree);
  assert.notEqual(nextAlgoFree.id, firstAlgo.id);
});
