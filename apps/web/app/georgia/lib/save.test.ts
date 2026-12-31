import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addGeorgiaPhrase,
  emptyGeorgiaSave,
  parseGeorgiaInProgress,
  parseGeorgiaSave,
  phraseAlreadySaved,
  preferGeorgiaSave,
} from "./save";

test("empty Georgia save starts at airport day 0", () => {
  const save = emptyGeorgiaSave();
  assert.equal(save.version, 1);
  assert.equal(save.day, 0);
  assert.deepEqual(save.unlocked, ["airport"]);
  assert.equal(save.inProgress, null);
});

test("parseGeorgiaSave accepts scaffold payload and rejects wrong version", () => {
  const ok = parseGeorgiaSave({
    version: 1,
    day: 2,
    unlocked: ["airport", "hotel", "nope"],
    phrases: [],
    mastered: ["gamarjoba"],
  });
  assert.ok(ok);
  assert.equal(ok!.day, 2);
  assert.deepEqual(ok!.unlocked, ["airport", "hotel"]);
  assert.deepEqual(ok!.mastered, ["gamarjoba"]);
  assert.equal(ok!.inProgress, null);

  assert.equal(parseGeorgiaSave({ version: 2, day: 0 }), null);
  assert.equal(parseGeorgiaSave(null), null);
});

test("addGeorgiaPhrase dedupes by latin and round-trips through parse", () => {
  const once = addGeorgiaPhrase([], {
    latin: "gamarjoba",
    en: "hello",
    ka: "გამარჯობა",
    day: 1,
    source: "you",
  });
  assert.equal(once.length, 1);
  assert.equal(
    addGeorgiaPhrase(once, { latin: "Gamarjoba!", en: "hi again", day: 1, source: "you" }).length,
    1,
  );
  assert.equal(phraseAlreadySaved(once, "gamarjoba"), true);

  const parsed = parseGeorgiaSave({
    version: 1,
    day: 1,
    phrases: once,
    unlocked: ["airport"],
  });
  assert.ok(parsed);
  assert.equal(parsed!.phrases.length, 1);
  assert.equal(parsed!.phrases[0]!.latin, "gamarjoba");
  assert.equal(parsed!.phrases[0]!.en, "hello");
});

test("parseGeorgiaInProgress keeps mid-day conversation for resume", () => {
  const snap = parseGeorgiaInProgress({
    day: 1,
    phase: "roleplay",
    sceneIndex: 0,
    afterReview: "flashcards",
    history: [
      { who: "them", text: "Gamarjoba!" },
      { who: "you", text: "gamarjoba", pointed: "tea" },
    ],
    roleplayGoalsDone: ["greet"],
    roleplayPhrases: [{ ka: "", latin: "gamarjoba", en: "hello" }],
    goalsDone: [],
    misses: [],
    reviewLines: [],
    reviewPhrases: [],
    updatedAt: "2026-12-10T12:00:00.000Z",
  });
  assert.ok(snap);
  assert.equal(snap!.phase, "roleplay");
  assert.equal(snap!.history.length, 2);
  assert.equal(snap!.history[1]!.pointed, "tea");
  assert.deepEqual(snap!.roleplayGoalsDone, ["greet"]);

  assert.equal(parseGeorgiaInProgress({ day: 1, phase: "hub" }), null);
  assert.equal(parseGeorgiaInProgress({ day: 0, phase: "roleplay" }), null);
});

test("parseGeorgiaInProgress keeps tutorialStep for resume", () => {
  const snap = parseGeorgiaInProgress({
    day: 1,
    phase: "tutorial",
    sceneIndex: 0,
    afterReview: "flashcards",
    history: [],
    roleplayGoalsDone: [],
    roleplayPhrases: [],
    goalsDone: [],
    misses: [],
    reviewLines: [],
    reviewPhrases: [],
    tutorialStep: 2,
    updatedAt: "2026-01-01T00:00:00.000Z",
  });
  assert.ok(snap);
  assert.equal(snap!.phase, "tutorial");
  assert.equal(snap!.tutorialStep, 2);
});

test("preferGeorgiaSave keeps fresher mid-day progress over same completed day", () => {
  const local = parseGeorgiaSave({
    version: 1,
    day: 0,
    unlocked: ["airport"],
    inProgress: {
      day: 1,
      phase: "roleplay",
      sceneIndex: 0,
      afterReview: "flashcards",
      history: [{ who: "them", text: "hi" }],
      roleplayGoalsDone: [],
      roleplayPhrases: [],
      goalsDone: [],
      misses: [],
      reviewLines: [],
      reviewPhrases: [],
      updatedAt: "2026-12-10T10:00:00.000Z",
    },
  });
  const remote = parseGeorgiaSave({
    version: 1,
    day: 0,
    unlocked: ["airport"],
    inProgress: {
      day: 1,
      phase: "roleplay",
      sceneIndex: 0,
      afterReview: "flashcards",
      history: [
        { who: "them", text: "hi" },
        { who: "you", text: "gamarjoba" },
        { who: "them", text: "ra ginda?" },
      ],
      roleplayGoalsDone: ["greet"],
      roleplayPhrases: [],
      goalsDone: [],
      misses: [],
      reviewLines: [],
      reviewPhrases: [],
      updatedAt: "2026-12-10T12:00:00.000Z",
    },
  });
  assert.ok(local && remote);
  const picked = preferGeorgiaSave(local!, remote!);
  assert.equal(picked.inProgress?.history.length, 3);
  assert.equal(picked.inProgress?.updatedAt, "2026-12-10T12:00:00.000Z");

  const withDay = preferGeorgiaSave(
    { ...emptyGeorgiaSave(), day: 2 },
    { ...emptyGeorgiaSave(), day: 1, inProgress: remote!.inProgress },
  );
  assert.equal(withDay.day, 2);
  assert.equal(withDay.inProgress, null);
});

test("parseGeorgiaSave round-trips inProgress inside full save", () => {
  const parsed = parseGeorgiaSave({
    version: 1,
    day: 0,
    unlocked: ["airport"],
    inProgress: {
      day: 2,
      phase: "review",
      sceneIndex: 0,
      afterReview: "script",
      history: [{ who: "you", text: "erti qava" }],
      roleplayGoalsDone: ["order"],
      roleplayPhrases: [],
      goalsDone: ["cafe:order"],
      misses: [{ id: "m1", ka: "", latin: "ori", en: "two", note: "missed" }],
      reviewLines: [{ role: "you", text: "erti qava" }],
      reviewPhrases: [{ latin: "erti qava", en: "one coffee" }],
      updatedAt: "2026-12-10T15:00:00.000Z",
    },
  });
  assert.ok(parsed);
  assert.equal(parsed!.inProgress?.phase, "review");
  assert.equal(parsed!.inProgress?.goalsDone[0], "cafe:order");
  assert.equal(parsed!.inProgress?.misses[0]?.latin, "ori");
});
