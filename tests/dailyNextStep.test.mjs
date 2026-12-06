import assert from "node:assert/strict";
import test from "node:test";
import { loadTsModule } from "./helpers/loadTs.mjs";

const { mergeCurriculumLessons } = loadTsModule("src/constants/curriculum.ts");
const { buildDailyNextStepPlan, estimateLessonMinutes } = loadTsModule(
  "src/utils/dailyNextStep.ts",
);

test("estimateLessonMinutes returns concise 2–5 min estimates by difficulty and recap status", () => {
  assert.equal(estimateLessonMinutes({ difficulty: "Easy" }), 2);
  assert.equal(estimateLessonMinutes({ difficulty: "Medium" }), 3);
  assert.equal(estimateLessonMinutes({ difficulty: "Hard" }), 4);
  assert.equal(estimateLessonMinutes({ difficulty: "Easy", is_recap: true }), 5);
});

test("buildDailyNextStepPlan highlights first win for brand-new users, draft resume, and chapter boss countdown", () => {
  const lessons = mergeCurriculumLessons([]);
  const pyLessons = lessons.filter((l) => l.track === "python_basics");

  // 1. Brand-new learner
  const freshPlan = buildDailyNextStepPlan({
    lessons,
    completedLessons: {},
    activeTrack: "python_basics",
    isPremium: false,
    totalXp: 0,
    totalSolvedCount: 0,
  });
  assert.equal(freshPlan.isBrandNew, true);
  assert.equal(freshPlan.targetLesson?.id, "exp-py-01");
  assert.ok(freshPlan.eyebrow.includes("FIRST WIN"));
  assert.ok(freshPlan.ctaLabel.includes("START LESSON 01"));
  assert.ok(freshPlan.milestoneHint?.includes("EASY MODE"));

  // 2. Active draft takes top priority
  const ch1Regular = pyLessons.filter((l) => !l.is_recap && l.lesson_order <= 4);
  assert.equal(ch1Regular.length, 4);
  const mod3 = ch1Regular[2];
  const draftPlan = buildDailyNextStepPlan({
    lessons,
    completedLessons: {
      [ch1Regular[0].id]: true,
      [ch1Regular[1].id]: true,
    },
    activeTrack: "python_basics",
    isPremium: false,
    resumeLesson: mod3,
    totalXp: 100,
    totalSolvedCount: 2,
  });
  assert.equal(draftPlan.isResumingDraft, true);
  assert.equal(draftPlan.targetLesson?.id, mod3.id);
  assert.ok(draftPlan.eyebrow.includes("RESUME DRAFT"));
  assert.ok(draftPlan.milestoneHint?.includes("2 LEFT TO CH. I BOSS"));

  // 3. 1 regular lesson left before Chapter I boss
  const almostBossPlan = buildDailyNextStepPlan({
    lessons,
    completedLessons: {
      [ch1Regular[0].id]: true,
      [ch1Regular[1].id]: true,
      [ch1Regular[2].id]: true,
    },
    activeTrack: "python_basics",
    isPremium: false,
    totalXp: 150,
    totalSolvedCount: 3,
  });
  assert.equal(almostBossPlan.targetLesson?.lesson_order, 4);
  assert.equal(almostBossPlan.milestoneHint, "1 MORE TO CH. I BOSS 🏆");
});
