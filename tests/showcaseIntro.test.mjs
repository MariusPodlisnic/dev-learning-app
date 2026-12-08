import assert from "node:assert/strict";
import test from "node:test";
import { loadTsModule } from "./helpers/loadTs.mjs";

const {
  buildCosmicIntroWordSpecs,
  COSMIC_INTRO_WORDS,
  evaluateCosmicWordFrame,
  getShowcaseIntroFrame,
  SHOWCASE_INTRO_TIMING,
} = loadTsModule("src/utils/showcaseIntro.ts");

test("buildCosmicIntroWordSpecs builds curved readable flight specs scaled to viewport", () => {
  const desktopSpecs = buildCosmicIntroWordSpecs(1280, 800);
  const mobileSpecs = buildCosmicIntroWordSpecs(390, 844);

  assert.equal(desktopSpecs.length, COSMIC_INTRO_WORDS.length);
  assert.equal(mobileSpecs.length, COSMIC_INTRO_WORDS.length);

  for (const spec of desktopSpecs) {
    assert.ok(spec.duration >= 2.1, `Expected slow readable duration >= 2.1s, got ${spec.duration}`);
    assert.ok(Math.hypot(spec.startX, spec.startY) > 200);
  }
  for (const spec of mobileSpecs) {
    assert.ok(Math.abs(spec.startX) <= 280, `Expected compact mobile bounds, got ${spec.startX}`);
  }
});

test("evaluateCosmicWordFrame keeps flying words crisp & readable before smoothly merging into center", () => {
  const [spec] = buildCosmicIntroWordSpecs(1280, 800);
  const midReadable = evaluateCosmicWordFrame(spec, spec.delay + spec.duration * 0.45);
  assert.ok(midReadable.opacity > 0.85, `Expected bright readable opacity mid-flight, got ${midReadable.opacity}`);
  assert.equal(midReadable.blurPx, 0, "Expected zero blur while reading word mid-flight");

  const nearMerge = evaluateCosmicWordFrame(spec, spec.delay + spec.duration * 0.94);
  assert.ok(
    Math.hypot(nearMerge.x, nearMerge.y) < Math.hypot(midReadable.x, midReadable.y),
    "Word should glide closer to center as it merges",
  );

  const afterMerge = evaluateCosmicWordFrame(spec, spec.delay + spec.duration + 0.2);
  assert.equal(afterMerge.opacity, 0);
});

test("getShowcaseIntroFrame progresses smoothly from cosmos words -> DEVY bloom -> hologram assembly -> UI reveal", () => {
  const fStart = getShowcaseIntroFrame(0.1);
  assert.equal(fStart.phase, "words");
  assert.equal(fStart.shouldRevealUi, false);
  assert.ok(fStart.introDisperse > 1.8);
  assert.equal(fStart.backdropDecorAlpha, 0);

  const fBrand = getShowcaseIntroFrame(3.45);
  assert.equal(fBrand.phase, "brand");
  assert.ok(fBrand.brandOpacity > 0.9, `Expected glowing DEVY hold, got ${fBrand.brandOpacity}`);
  assert.ok(fBrand.mergeShockProgress >= 0 && fBrand.mergeShockProgress <= 1);

  const fAssembleMid = getShowcaseIntroFrame(4.55);
  assert.equal(fAssembleMid.phase, "assemble");
  assert.ok(fAssembleMid.introDisperse > 0.1 && fAssembleMid.introDisperse < 1.8);
  assert.ok(fAssembleMid.introSpinBoost > 0);

  const fReveal = getShowcaseIntroFrame(SHOWCASE_INTRO_TIMING.uiRevealSec + 0.05);
  assert.equal(fReveal.phase, "revealed");
  assert.equal(fReveal.shouldRevealUi, true);

  const fDone = getShowcaseIntroFrame(SHOWCASE_INTRO_TIMING.completeSec + 0.5);
  assert.equal(fDone.isComplete, true);
  assert.equal(fDone.introDisperse, 0);
  assert.equal(fDone.backdropDecorAlpha, 1);

  const fSkipped = getShowcaseIntroFrame(0.2, true);
  assert.equal(fSkipped.isComplete, true);
  assert.equal(fSkipped.shouldRevealUi, true);
  assert.equal(fSkipped.introDisperse, 0);
});
