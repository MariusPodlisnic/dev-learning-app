import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { loadTsModule } from "./helpers/loadTs.mjs";

const {
  buildSqlPlaygroundScript,
  buildSqlVerificationScript,
  extractSqlPreviewSeed,
  isSqlLesson,
  translateSqlError,
} = loadTsModule("src/utils/sqlRunner.ts");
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
const { buildConceptTinkerSpec } = loadTsModule("src/utils/conceptTinkerXray.ts");

test("Track 04 sql_databases defines 16 core modules, 32 practice drills, 4 chapter boss recaps, and Free Pro Preview gating", () => {
  assert.ok(TrackThemes.sql_databases);
  assert.equal(TrackThemes.sql_databases.tag, "04");
  assert.equal(TrackThemes.sql_databases.isPro, true);
  assert.equal(TRACK_CHAPTERS.sql_databases.length, 4);

  const allLessons = mergeCurriculumLessons([]);
  const sqlLessons = allLessons.filter((l) => l.track === "sql_databases");
  const coreLessons = sqlLessons.filter((l) => !l.is_recap);
  const recapLessons = sqlLessons.filter((l) => Boolean(l.is_recap));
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
  assert.equal(isSqlLesson(mod1), true);
  assert.equal(isProTrackPreviewLesson(mod1), true);
  assert.equal(isLessonLockedForUser(mod1, false), false);
  assert.equal(isLessonLockedForUser(mod2, false), true);
  assert.equal(isLessonLockedForUser(mod2, true), false);

  // Every SQL module has a non-empty SQL preview seed and builds a valid Astral Star Chart graph
  for (const lesson of sqlLessons) {
    assert.ok(
      extractSqlPreviewSeed(lesson).includes("CREATE TABLE"),
      `Expected CREATE TABLE preview seed on ${lesson.id}`,
    );
  }
  const graph = buildAstralStarGraph(
    sqlLessons,
    TRACK_CHAPTERS.sql_databases,
    "sql_databases",
  );
  assert.equal(graph.nodes.length, 20);
  assert.equal(graph.clusters.length, 4);

  // Track Diploma builds with DLA-SQL credential prefix
  const cert = buildTrackCertificate({
    trackKey: "sql_databases",
    completedCount: 20,
    xpPoints: 1500,
    streakCount: 7,
    rankLabel: "Principal",
    userEmail: "nova@devy.io",
  });
  assert.ok(cert.credentialCode.startsWith("DLA-SQL-"));
  assert.ok(cert.title.includes("SQL & Databases"));
});

test("buildSqlPlaygroundScript and buildSqlVerificationScript execute pure SQL via sqlite3 and render ASCII tables", () => {
  const allLessons = mergeCurriculumLessons([]);
  const mod1 = allLessons.find(
    (l) => l.track === "sql_databases" && l.lesson_order === 1,
  );
  assert.ok(mod1);
  const seed = extractSqlPreviewSeed(mod1);
  const enrich = getLessonEnrichment(mod1);
  assert.ok(enrich.solutionCode);

  const playgroundPy = buildSqlPlaygroundScript(enrich.solutionCode, seed);
  const runPlay = spawnSync("python3", ["-c", playgroundPy], {
    encoding: "utf8",
  });
  assert.equal(runPlay.status, 0, runPlay.stderr);
  assert.ok(runPlay.stdout.includes("| title"));
  assert.ok(runPlay.stdout.includes("Boss Raid"));
  assert.ok(runPlay.stdout.includes("(3 rows returned)"));

  const verifyPy = buildSqlVerificationScript(
    enrich.solutionCode,
    mod1.hidden_tests,
  );
  const runVerify = spawnSync("python3", ["-c", verifyPy], {
    encoding: "utf8",
  });
  assert.equal(runVerify.status, 0, runVerify.stderr);
  const parsed = JSON.parse(runVerify.stdout.trim());
  assert.equal(parsed.is_test_suite, true);
  assert.equal(parsed.all_passed, true);
  assert.equal(parsed.results.length, 3);
});

test("translateSqlError coaches common SQLite mistakes and SQL X-Ray identifies core SQL clauses", () => {
  assert.ok(
    translateSqlError("OperationalError: no such table: quest")?.title.includes(
      "quest",
    ),
  );
  assert.ok(
    translateSqlError("OperationalError: no such column: usr_id")?.title.includes(
      "usr_id",
    ),
  );
  assert.ok(
    translateSqlError("OperationalError: ambiguous column name: id")?.tip.includes(
      "alias",
    ),
  );
  assert.ok(
    translateSqlError("OperationalError: misuse of aggregate: COUNT()")?.tip.includes(
      "HAVING",
    ),
  );
  assert.ok(
    translateSqlError("OperationalError: misuse of window function ROW_NUMBER()")?.tip.includes(
      "CTE",
    ),
  );
  assert.ok(
    translateSqlError('OperationalError: near "FORM": syntax error')?.title.includes(
      "FORM",
    ),
  );

  // Verify SQL X-Ray tokens illuminate on Chapter IV window lesson
  const allLessons = mergeCurriculumLessons([]);
  const mod14 = allLessons.find(
    (l) => l.track === "sql_databases" && l.lesson_order === 14,
  );
  assert.ok(mod14);
  const spec = buildConceptTinkerSpec(mod14, getLessonEnrichment(mod14));
  const ids = new Set(spec.xrayTokens.map((t) => t.id));
  assert.ok(ids.has("sql_cte_with"));
  assert.ok(ids.has("sql_window_over"));
});
