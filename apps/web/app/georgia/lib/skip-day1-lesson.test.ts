import { test } from "node:test";
import assert from "node:assert/strict";
import { emptyGeorgiaSave } from "./save";
import {
  applySkipDay1Lesson,
  canSkipDay1Lesson,
  day1StepLabel,
  isDay1SkippableStep,
} from "./skip-day1-lesson";

test("isDay1SkippableStep covers Day 1 player units only", () => {
  assert.equal(isDay1SkippableStep("lesson"), true);
  assert.equal(isDay1SkippableStep("roleplay"), true);
  assert.equal(isDay1SkippableStep("hub"), false);
  assert.equal(isDay1SkippableStep("script"), false);
});

test("canSkipDay1Lesson only on Day 1 before Day 1 is done", () => {
  const fresh = emptyGeorgiaSave();
  assert.equal(canSkipDay1Lesson(fresh, 1, "lesson"), true);
  assert.equal(canSkipDay1Lesson(fresh, null, "open"), true);
  assert.equal(canSkipDay1Lesson(fresh, 2, "lesson"), false);
  assert.equal(canSkipDay1Lesson(fresh, 1, "hub"), false);

  const afterLesson = applySkipDay1Lesson(fresh, "reading");
  assert.equal(afterLesson.kind, "complete");
  assert.equal(canSkipDay1Lesson(afterLesson.save, 1, "lesson"), false);
});

test("skip lesson credits cabin_basics and advances to roleplay", () => {
  const result = applySkipDay1Lesson(emptyGeorgiaSave(), "lesson");
  assert.equal(result.kind, "advance");
  if (result.kind !== "advance") return;
  assert.equal(result.nextPhase, "roleplay");
  assert.ok(result.save.lessonsDone.includes("cabin_basics"));
  assert.equal(result.save.inProgress?.phase, "roleplay");
  assert.equal(result.save.day, 0);
});

test("skip roleplay credits cabin_day1 and advances to review", () => {
  const result = applySkipDay1Lesson(emptyGeorgiaSave(), "roleplay");
  assert.equal(result.kind, "advance");
  if (result.kind !== "advance") return;
  assert.equal(result.nextPhase, "review");
  assert.ok(result.save.scenariosDone.includes("cabin_day1"));
  assert.equal(result.save.inProgress?.phase, "review");
  assert.equal(result.save.inProgress?.reviewLines[0]?.text, "(Skipped — no lines recorded.)");
});

test("skip roleplay keeps lines and aims already played", () => {
  const mid = {
    ...emptyGeorgiaSave(),
    inProgress: {
      day: 1,
      phase: "roleplay" as const,
      sceneIndex: 0,
      afterReview: "flashcards" as const,
      history: [
        { who: "them" as const, text: "gamarjoba" },
        { who: "you" as const, text: "gamarjoba" },
      ],
      roleplayGoalsDone: ["greet"],
      roleplayPhrases: [],
      goalsDone: [] as string[],
      misses: [],
      reviewLines: [],
      reviewPhrases: [],
      checkpointScore: null,
      updatedAt: "2026-12-11T00:00:00.000Z",
    },
  };
  const result = applySkipDay1Lesson(mid, "roleplay");
  assert.equal(result.kind, "advance");
  if (result.kind !== "advance") return;
  assert.equal(result.save.inProgress?.reviewLines.length, 2);
  assert.ok(result.save.inProgress?.goalsDone.includes("cabin_day1:greet"));
});

test("skip reading finishes Day 1 and unlocks Day 2 watermark", () => {
  const mid = applySkipDay1Lesson(emptyGeorgiaSave(), "lesson");
  assert.equal(mid.kind, "advance");
  const midSave = mid.kind === "advance" ? mid.save : emptyGeorgiaSave();
  const result = applySkipDay1Lesson(midSave, "reading");
  assert.equal(result.kind, "complete");
  assert.equal(result.save.day, 1);
  assert.equal(result.save.tutorialDone, true);
  assert.equal(result.save.inProgress, null);
  assert.ok(result.save.lessonsDone.includes("cabin_basics"));
  assert.ok(result.save.scenariosDone.includes("cabin_day1"));
  assert.ok(result.save.readingsDone.includes("cabin_card"));
  assert.ok(result.save.phrases.some((p) => p.latin === "gamarjoba" && p.source === "day1"));
});

test("skipping every Day 1 step in order ends with Day 1 complete", () => {
  let save = emptyGeorgiaSave();
  const steps = ["tutorial", "open", "lesson", "roleplay", "review", "flashcards", "reading"] as const;
  for (const step of steps) {
    const result = applySkipDay1Lesson(save, step);
    save = result.save;
    if (step === "reading") {
      assert.equal(result.kind, "complete");
    } else {
      assert.equal(result.kind, "advance");
    }
  }
  assert.equal(save.day, 1);
  assert.ok(save.lessonsDone.includes("cabin_basics"));
  assert.ok(save.scenariosDone.includes("cabin_day1"));
  assert.ok(save.readingsDone.includes("cabin_card"));
});

test("day1StepLabel returns readable names", () => {
  assert.equal(day1StepLabel("lesson"), "lesson");
  assert.equal(day1StepLabel("roleplay"), "conversation");
});
