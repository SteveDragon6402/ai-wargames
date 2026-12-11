import { test } from "node:test";
import assert from "node:assert/strict";
import { emptyGeorgiaSave } from "./save";
import { applySkipDay1, canSkipDay1 } from "./skip-day1";

test("applySkipDay1 marks Day 1 done and seeds Day 1 vocab + flags", () => {
  const next = applySkipDay1(emptyGeorgiaSave());
  assert.equal(next.day, 1);
  assert.equal(next.tutorialDone, true);
  assert.equal(next.inProgress, null);
  assert.ok(next.lessonsDone.includes("cabin_basics"));
  assert.ok(next.scenariosDone.includes("cabin_day1"));
  assert.ok(next.readingsDone.includes("cabin_card"));
  assert.ok(next.unlocked.includes("airport"));
  assert.ok(next.phrases.some((p) => p.latin === "gamarjoba" && p.source === "day1"));
  assert.ok(next.phrases.some((p) => p.latin === "tsqali" && p.source === "day1"));
  assert.ok(next.mastered.includes("gamarjoba"));
  assert.ok((next.visits.airport ?? 0) >= 1);
});

test("applySkipDay1 is idempotent once Day 1 is already complete", () => {
  const once = applySkipDay1(emptyGeorgiaSave());
  const twice = applySkipDay1(once);
  assert.equal(twice.day, 1);
  assert.equal(twice.tutorialDone, true);
  assert.equal(twice.inProgress, null);
});

test("canSkipDay1 only on Day 1 / hub before Day 1 is done", () => {
  const fresh = emptyGeorgiaSave();
  assert.equal(canSkipDay1(fresh, null), true);
  assert.equal(canSkipDay1(fresh, 1), true);
  assert.equal(canSkipDay1(fresh, 2), false);

  const after = applySkipDay1(fresh);
  assert.equal(canSkipDay1(after, null), false);
  assert.equal(canSkipDay1(after, 1), false);
  assert.equal(canSkipDay1(after, 2), false);
});
