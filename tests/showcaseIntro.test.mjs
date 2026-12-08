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

test("buildCosmicIntroWordSpecs builds slow depth-layered clockwise galaxy streamlines", () => {
  const desktopSpecs = buildCosmicIntroWordSpecs(1280, 800);
  const mobileSpecs = buildCosmicIntroWordSpecs(390, 844);

  assert.equal(desktopSpecs.length, COSMIC_INTRO_WORDS.length);
  assert.equal(mobileSpecs.length, COSMIC_INTRO_WORDS.length);
  assert.ok(desktopSpecs.length >= 20);

  const uniqueDepths = new Set(desktopSpecs.map((s) => s.depth));
  assert.ok(uniqueDepths.size >= 3, "Expected multi-plane cosmic depth layers");

  for (const spec of desktopSpecs) {
    assert.ok(
      spec.duration >= 3.4,
      `Expected luxuriously slow readable duration >= 3.4s, got ${spec.duration}`,
    );
    assert.ok(Math.hypot(spec.startX, spec.startY) > 200);
  }
  for (const spec of mobileSpecs) {
    assert.ok(
      Math.abs(spec.startX) <= 290,
      `Expected compact mobile bounds, got ${spec.startX}`,
    );
  }
});

test("evaluateCosmicWordFrame keeps flying words crisp & unblurred through 74% of flight before smoothly merging", () => {
  const [spec] = buildCosmicIntroWordSpecs(1280, 800);
  const midReadable = evaluateCosmicWordFrame(
    spec,
    spec.delay + spec.duration * 0.52,
  );
  assert.ok(
    midReadable.opacity > 0.72,
    `Expected clear readable opacity mid-flight, got ${midReadable.opacity}`,
  );
  assert.equal(
    midReadable.blurPx,
    0,
    "Expected zero blur while reading word mid-flight",
  );

  const nearMerge = evaluateCosmicWordFrame(
    spec,
    spec.delay + spec.duration * 0.94,
  );
  assert.ok(
    Math.hypot(nearMerge.x, nearMerge.y) <
      Math.hypot(midReadable.x, midReadable.y),
    "Word should glide closer to center as it merges",
  );

  const afterMerge = evaluateCosmicWordFrame(
    spec,
    spec.delay + spec.duration + 0.2,
  );
  assert.equal(afterMerge.opacity, 0);
});

test("getShowcaseIntroFrame progresses smoothly across words -> DEVY bloom -> helical assembly -> UI reveal", () => {
  const fStart = getShowcaseIntroFrame(0.15);
  assert.equal(fStart.phase, "words");
  assert.equal(fStart.shouldRevealUi, false);
  assert.ok(fStart.introDisperse > 2.2);
  assert.equal(fStart.backdropDecorAlpha, 0);

  const fBrand = getShowcaseIntroFrame(5.3);
  assert.equal(fBrand.phase, "brand");
  assert.ok(
    fBrand.brandOpacity > 0.95,
    `Expected luminous DEVY hold, got ${fBrand.brandOpacity}`,
  );
  assert.ok(fBrand.brandSubOpacity > 0.8);
  assert.ok(fBrand.nebulaCoreIntensity > 0.8);
  assert.ok(fBrand.astrolabeAlpha > 0.8);
  assert.ok(fBrand.mergeShockProgress >= 0 && fBrand.mergeShockProgress <= 1);
  assert.ok(fBrand.mergeEchoProgress >= 0 && fBrand.mergeEchoProgress <= 1);

  const fAssembleMid = getShowcaseIntroFrame(6.75);
  assert.equal(fAssembleMid.phase, "assemble");
  assert.ok(
    fAssembleMid.introDisperse > 0.15 && fAssembleMid.introDisperse < 2.1,
  );
  assert.ok(fAssembleMid.introSpinBoost > 0);
  assert.ok(
    fAssembleMid.assembleShockProgress >= 0 &&
      fAssembleMid.assembleShockProgress <= 1,
  );

  const fReveal = getShowcaseIntroFrame(SHOWCASE_INTRO_TIMING.uiRevealSec + 0.05);
  assert.equal(fReveal.phase, "revealed");
  assert.equal(fReveal.shouldRevealUi, true);
  assert.equal(fReveal.progressToReveal, 1);

  const fDone = getShowcaseIntroFrame(SHOWCASE_INTRO_TIMING.completeSec + 0.5);
  assert.equal(fDone.isComplete, true);
  assert.equal(fDone.introDisperse, 0);
  assert.equal(fDone.backdropDecorAlpha, 1);
  assert.equal(fDone.astrolabeAlpha, 0);

  const fSkipped = getShowcaseIntroFrame(0.2, true);
  assert.equal(fSkipped.isComplete, true);
  assert.equal(fSkipped.shouldRevealUi, true);
  assert.equal(fSkipped.introDisperse, 0);
});
