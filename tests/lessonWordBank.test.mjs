import assert from "node:assert/strict";
import test from "node:test";
import { loadTsModule } from "./helpers/loadTs.mjs";

const { mergeCurriculumLessons } = loadTsModule("src/constants/curriculum.ts");
const { buildLessonWordBank } = loadTsModule("src/utils/lessonWordBank.ts");

test("buildLessonWordBank extracts function parameters and prompt idioms for Python & Backend API lessons", () => {
  const lessons = mergeCurriculumLessons([]);
  const jwtLesson = lessons.find((l) => l.id === "exp-api-08");
  assert.ok(jwtLesson);

  const chips = buildLessonWordBank(jwtLesson, false);
  assert.ok(chips.length >= 5 && chips.length <= 8);

  const labels = chips.map((c) => c.label);
  assert.ok(labels.includes("token"), `Expected 'token' param chip, got ${labels}`);
  assert.ok(labels.includes("secret"), `Expected 'secret' param chip, got ${labels}`);
  assert.ok(
    labels.includes("hmac.compare_digest()"),
    `Expected hmac.compare_digest() idiom chip, got ${labels}`,
  );
  // Zero duplicate chip labels
  assert.equal(new Set(labels.map((l) => l.toLowerCase())).size, labels.length);
});

test("buildLessonWordBank extracts SQL tables, columns, and prompt SQL clauses for Track 04 SQL lessons", () => {
  const lessons = mergeCurriculumLessons([]);
  const sqlWindowLesson = lessons.find(
    (l) => l.track === "sql_databases" && l.lesson_order === 14,
  );
  assert.ok(sqlWindowLesson);

  const chips = buildLessonWordBank(sqlWindowLesson, true);
  assert.ok(chips.length >= 5 && chips.length <= 8);

  const kinds = new Set(chips.map((c) => c.kind));
  assert.ok(kinds.has("param"), "Expected SQL table chip");
  assert.ok(kinds.has("sql_col"), "Expected SQL column chip");
  assert.ok(kinds.has("idiom"), "Expected SQL clause chip");
});

test("buildLessonWordBank generates non-empty chips cleanly for all 150 curriculum modules", () => {
  const lessons = mergeCurriculumLessons([]);
  assert.equal(lessons.length, 150);
  for (const lesson of lessons) {
    const chips = buildLessonWordBank(lesson, lesson.track === "sql_databases");
    assert.ok(
      chips.length >= 4 && chips.length <= 8,
      `${lesson.id}: expected 4..8 word bank chips, got ${chips.length}`,
    );
  }
});
