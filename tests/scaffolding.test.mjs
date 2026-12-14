import assert from "node:assert/strict";
import test from "node:test";
import { loadTsModule } from "./helpers/loadTs.mjs";

const { getLessonEnrichment, mergeCurriculumLessons } = loadTsModule(
  "src/constants/curriculum.ts",
);
const {
  buildGuidedScaffoldPlan,
  findNextScaffoldBlankRange,
  findUnfilledScaffoldLines,
  readGuidedAssistPreference,
  revealNextScaffoldBlank,
} = loadTsModule("src/utils/scaffolding.ts");

test("buildGuidedScaffoldPlan produces fill-in-the-blank skeleton without leaking solution", () => {
  const lessons = mergeCurriculumLessons([]);
  const twoSumLesson = lessons.find((l) => l.id === "exp-alg-01");
  assert.ok(twoSumLesson);
  const enrichment = getLessonEnrichment(twoSumLesson);
  assert.ok(enrichment?.solutionCode);

  const plan = buildGuidedScaffoldPlan(twoSumLesson, enrichment);
  assert.equal(plan.sourceKind, "structure");
  assert.ok(plan.scaffoldCode.includes("def twoSum(self, nums, target):"));
  assert.ok(plan.scaffoldCode.includes("___"));
  assert.notEqual(
    plan.scaffoldCode.trim(),
    enrichment.solutionCode.trim(),
    "scaffold should never return raw unmasked solutionCode",
  );
  assert.ok(plan.blankCount >= 2);
  assert.ok(plan.steps.length >= 1);
  assert.ok(plan.steps.every((s) => s.syntaxClue.length > 0));
});

test("buildGuidedScaffoldPlan supports practice drills cleanly without leaking core solutionCode", () => {
  const lessons = mergeCurriculumLessons([]);
  const lessonWithDrills = lessons.find(
    (l) => Array.isArray(l.practiceChallenges) && l.practiceChallenges.length > 0,
  );
  assert.ok(lessonWithDrills);
  const drill = lessonWithDrills.practiceChallenges[0];
  const enrichment = getLessonEnrichment(lessonWithDrills);

  const plan = buildGuidedScaffoldPlan(lessonWithDrills, enrichment, drill);
  assert.equal(plan.sourceKind, "constraints");
  assert.ok(plan.scaffoldCode.includes("# TODO 01:"));
  assert.ok(plan.scaffoldCode.includes("___"));
  assert.equal(
    findUnfilledScaffoldLines(plan.scaffoldCode).length >= 1,
    true,
  );
});

test("findUnfilledScaffoldLines detects bare ___ placeholders and ignores strings/comments", () => {
  const sample = [
    "def solve(x):",
    "    # Keep ___ inside comments safe",
    '    label = "___"',
    "    total = ___",
    "    return ___",
  ].join("\n");

  assert.deepEqual(findUnfilledScaffoldLines(sample), [4, 5]);
});

test("findNextScaffoldBlankRange locates next ___ blank and wraps around cleanly", () => {
  const sample = [
    "def solve(x):",
    "    # ___ in comment ignored",
    "    a = ___",
    "    return ___",
  ].join("\n");

  const first = findNextScaffoldBlankRange(sample, 0);
  assert.ok(first);
  assert.equal(first.lineNumber, 3);
  assert.equal(sample.slice(first.start, first.end), "___");

  const second = findNextScaffoldBlankRange(sample, first.end);
  assert.ok(second);
  assert.equal(second.lineNumber, 4);
  assert.equal(sample.slice(second.start, second.end), "___");

  // Wrapping past the last blank cycles back to the first blank
  const wrapped = findNextScaffoldBlankRange(sample, second.end);
  assert.deepEqual(wrapped, first);
});

test("revealNextScaffoldBlank fills exactly 1 blank line at a time without spoiling remaining blanks", () => {
  const lessons = mergeCurriculumLessons([]);
  const twoSumLesson = lessons.find(
    (l) => l.track === "algorithms" && l.lesson_order === 1,
  );
  assert.ok(twoSumLesson);
  const enrichment = getLessonEnrichment(twoSumLesson);
  assert.ok(enrichment?.solutionCode);

  const plan = buildGuidedScaffoldPlan(twoSumLesson, enrichment);
  const beforeBlanks = findUnfilledScaffoldLines(plan.scaffoldCode).length;
  assert.ok(beforeBlanks >= 2);

  const step1 = revealNextScaffoldBlank(plan.scaffoldCode, enrichment.solutionCode);
  assert.ok(step1);
  assert.equal(step1.remainingBlanks, beforeBlanks - 1);
  assert.ok(step1.nextCode.includes("___"), "Should leave remaining blanks unrevealed");
});

test("buildGuidedScaffoldPlan supports SQL track with -- TODO comments and defaults Guided Assist ON", () => {
  assert.equal(readGuidedAssistPreference(), true);
  const lessons = mergeCurriculumLessons([]);
  const sqlLesson = lessons.find(
    (l) => l.track === "sql_databases" && l.lesson_order === 1,
  );
  assert.ok(sqlLesson);
  const enrichment = getLessonEnrichment(sqlLesson);
  const plan = buildGuidedScaffoldPlan(sqlLesson, enrichment);
  assert.equal(plan.sourceKind, "structure");
  assert.ok(plan.scaffoldCode.includes("-- TODO:"));
  assert.ok(plan.scaffoldCode.includes("___"));
  assert.ok(findUnfilledScaffoldLines(plan.scaffoldCode).length >= 1);

  const step1 = revealNextScaffoldBlank(plan.scaffoldCode, enrichment.solutionCode);
  assert.ok(step1);
  assert.ok(step1.remainingBlanks < findUnfilledScaffoldLines(plan.scaffoldCode).length);
});

test("buildGuidedScaffoldPlan enforces the 1-4 smart blank budget across all 200 modules and derives drill variables", () => {
  const lessons = mergeCurriculumLessons([]);
  assert.equal(lessons.length, 200);
  for (const lesson of lessons) {
    const enrichment = getLessonEnrichment(lesson);
    const plan = buildGuidedScaffoldPlan(lesson, enrichment);
    assert.ok(
      plan.blankCount >= 1 && plan.blankCount <= 4,
      `${lesson.id}: expected 1..4 guided blanks, got ${plan.blankCount}`,
    );
  }

  // Heavy backend API lesson (previously 13 blanks) now stays focused at <= 4 blanks
  const api2 = lessons.find((l) => l.id === "exp-api-02");
  assert.ok(api2);
  const api2Plan = buildGuidedScaffoldPlan(api2, getLessonEnrichment(api2));
  assert.ok(api2Plan.blankCount >= 2 && api2Plan.blankCount <= 4);

  // Beginner script-mode Python Lesson 1 produces a clean print(___) scaffold without `def`
  const py1 = lessons.find((l) => l.id === "exp-py-01");
  assert.ok(py1);
  const py1Plan = buildGuidedScaffoldPlan(py1, getLessonEnrichment(py1));
  assert.ok(py1Plan.scaffoldCode.includes("print(___)"));
  assert.equal(py1Plan.scaffoldCode.includes("def "), false);

  // Function-mode practice drill constraints with `var = ...` derive clean variable blanks
  const pyFn = lessons.find((l) => l.id === "exp-py-04");
  assert.ok(pyFn?.practiceChallenges?.[0]);
  const drillPlan = buildGuidedScaffoldPlan(
    pyFn,
    getLessonEnrichment(pyFn),
    pyFn.practiceChallenges[0],
  );
  assert.ok(drillPlan.scaffoldCode.includes("return ___"));
});
