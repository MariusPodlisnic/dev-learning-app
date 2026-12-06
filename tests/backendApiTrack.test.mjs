import assert from "node:assert/strict";
import test from "node:test";
import { loadTsModule } from "./helpers/loadTs.mjs";

const { mergeCurriculumLessons, getLessonEnrichment } = loadTsModule(
  "src/constants/curriculum.ts",
);
const { TrackThemes } = loadTsModule("src/constants/theme.ts");
const { TRACK_CHAPTERS, buildTrackCertificate } = loadTsModule(
  "src/constants/certificates.ts",
);
const { isLessonLockedForUser, isProTrackPreviewLesson } = loadTsModule(
  "src/types/lesson.ts",
);
const { buildAstralStarGraph } = loadTsModule("src/utils/astralChartGeometry.ts");
const { getFlashcardCatalog } = loadTsModule("src/utils/flashcardDeck.ts");

test("Track 05 backend_apis defines 16 core modules, 32 practice drills, 4 chapter boss recaps, and Free Pro Preview gating", () => {
  assert.ok(TrackThemes.backend_apis);
  assert.equal(TrackThemes.backend_apis.tag, "05");
  assert.equal(TrackThemes.backend_apis.icon, "API");
  assert.equal(TrackThemes.backend_apis.isPro, true);
  assert.equal(TRACK_CHAPTERS.backend_apis.length, 4);

  const allLessons = mergeCurriculumLessons([]);
  const apiLessons = allLessons.filter((l) => l.track === "backend_apis");
  const coreLessons = apiLessons.filter((l) => !l.is_recap);
  const recapLessons = apiLessons.filter((l) => Boolean(l.is_recap));
  const totalDrills = coreLessons.reduce(
    (acc, l) => acc + (l.practiceChallenges?.length || 0),
    0,
  );

  assert.equal(coreLessons.length, 16);
  assert.equal(recapLessons.length, 4);
  assert.equal(totalDrills, 32);

  // Module 01 is Free Pro Preview; Modules 02..16 and recaps require Pro
  const mod1 = coreLessons.find((l) => l.lesson_order === 1);
  const mod2 = coreLessons.find((l) => l.lesson_order === 2);
  assert.ok(mod1 && mod2);
  assert.equal(isProTrackPreviewLesson(mod1), true);
  assert.equal(isLessonLockedForUser(mod1, false), false);
  assert.equal(isLessonLockedForUser(mod2, false), true);
  assert.equal(isLessonLockedForUser(mod2, true), false);

  // Every backend_apis module carries http_inspector visual metadata & enrichment
  for (const lesson of apiLessons) {
    assert.equal(lesson.visual_type, "http_inspector", `Expected http_inspector on ${lesson.id}`);
    assert.ok(
      lesson.visual_data && typeof lesson.visual_data.method === "string" && typeof lesson.visual_data.path === "string",
      `Expected HTTP inspector payload on ${lesson.id}`,
    );
    const enrich = getLessonEnrichment(lesson);
    assert.ok(enrich.solutionCode, `Missing solutionCode on ${lesson.id}`);
  }

  // Astral Star Chart graph renders all 20 nodes across 4 chapter clusters
  const graph = buildAstralStarGraph(
    apiLessons,
    TRACK_CHAPTERS.backend_apis,
    "backend_apis",
  );
  assert.equal(graph.nodes.length, 20);
  assert.equal(graph.clusters.length, 4);

  // Track Diploma builds with DLA-API credential prefix
  const cert = buildTrackCertificate({
    trackKey: "backend_apis",
    completedCount: 20,
    xpPoints: 2000,
    streakCount: 10,
    rankLabel: "Principal",
    userEmail: "nova@devy.io",
  });
  assert.ok(cert.credentialCode.startsWith("DLA-API-"));
  assert.ok(cert.title.includes("Backend APIs"));

  // Flashcards deck includes Backend APIs cards
  const apiCards = getFlashcardCatalog().filter((c) => c.track === "backend_apis");
  assert.ok(apiCards.length >= 20, `Expected >= 20 backend_apis flashcards, got ${apiCards.length}`);
});
