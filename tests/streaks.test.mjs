import assert from "node:assert/strict";
import test from "node:test";
import { loadTsModule } from "./helpers/loadTs.mjs";

const {
  MAX_STREAK_SHIELDS,
  awardStreakShield,
  computeStreakUpdate,
} = loadTsModule("src/constants/streaks.ts");

test("awardStreakShield increments shields cleanly and caps at MAX_STREAK_SHIELDS", () => {
  assert.equal(MAX_STREAK_SHIELDS, 2);
  assert.equal(awardStreakShield(0), 1);
  assert.equal(awardStreakShield(1), 2);
  assert.equal(awardStreakShield(2), 2);
  assert.equal(awardStreakShield(-3), 1);
});

test("computeStreakUpdate absorbs a single missed day when streakShields > 0 and decrements shields", () => {
  const saved = computeStreakUpdate({
    currentStreak: 5,
    lastActiveDate: "2026-12-01",
    todayKey: "2026-12-03",
    claimedMilestones: {},
    streakShields: 1,
  });
  assert.equal(saved.shieldUsed, true);
  assert.equal(saved.streakBroken, false);
  assert.equal(saved.newStreak, 6);
  assert.equal(saved.remainingShields, 0);

  // Without a shield, missing a day resets streak to 1
  const broken = computeStreakUpdate({
    currentStreak: 5,
    lastActiveDate: "2026-12-01",
    todayKey: "2026-12-03",
    claimedMilestones: {},
    streakShields: 0,
  });
  assert.equal(broken.shieldUsed, false);
  assert.equal(broken.streakBroken, true);
  assert.equal(broken.newStreak, 1);
});
