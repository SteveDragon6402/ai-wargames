import assert from "node:assert/strict";
import { test } from "node:test";
import {
  bestConsecutiveStreak,
  consecutiveStreak,
  expectedCourseDay,
  expectedMastery,
  masteryPace,
  progressPace,
} from "./pace";

test("expected course day is one per calendar day, capped at track length", () => {
  assert.equal(expectedCourseDay("2026-12-01T10:00:00.000Z", "2026-12-01T18:00:00.000Z", "sejour"), 1);
  assert.equal(expectedCourseDay("2026-12-01T10:00:00.000Z", "2026-12-05T18:00:00.000Z", "sejour"), 5);
  assert.equal(expectedCourseDay("2026-12-01T10:00:00.000Z", "2026-12-20T18:00:00.000Z", "deutsch"), 7);
});

test("progress pace bands: above = +2, on = within 1, below = -2", () => {
  assert.equal(progressPace(5, 3), "above");
  assert.equal(progressPace(3, 3), "on");
  assert.equal(progressPace(2, 3), "on");
  assert.equal(progressPace(1, 3), "below");
});

test("mastery expected by week and ±0.4 bands", () => {
  assert.equal(expectedMastery(3), 1.5);
  assert.equal(expectedMastery(10), 2);
  assert.equal(expectedMastery(20), 2.5);
  assert.equal(expectedMastery(28), 3);
  assert.equal(masteryPace(2.0, 1.5), "above");
  assert.equal(masteryPace(1.5, 1.5), "on");
  assert.equal(masteryPace(1.0, 1.5), "below");
});

test("streaks count consecutive UTC days ending today", () => {
  assert.equal(consecutiveStreak(["2026-12-19", "2026-12-20", "2026-12-21"], "2026-12-21"), 3);
  assert.equal(consecutiveStreak(["2026-12-18", "2026-12-21"], "2026-12-21"), 1);
  assert.equal(bestConsecutiveStreak(["2026-12-01", "2026-12-02", "2026-12-04", "2026-12-05", "2026-12-06"]), 3);
});
