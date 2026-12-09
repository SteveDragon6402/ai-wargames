import { test } from "node:test";
import assert from "node:assert/strict";
import {
  afterReviewForSceneEnd,
  continueLabelForAfterReview,
  mergeReviewPhrases,
} from "./after-review";

test("Day 1 single scene → flashcards after review", () => {
  assert.equal(
    afterReviewForSceneEnd({ sceneIndex: 0, sceneCount: 1, hasScript: false }),
    "flashcards",
  );
  assert.equal(continueLabelForAfterReview("flashcards"), "Continue to flashcards");
});

test("Day 2+ scene A with script → script after review", () => {
  assert.equal(
    afterReviewForSceneEnd({ sceneIndex: 0, sceneCount: 2, hasScript: true }),
    "script",
  );
  assert.equal(continueLabelForAfterReview("script"), "Continue to signs");
});

test("Day 2+ scene A without script → roleplay B after review", () => {
  assert.equal(
    afterReviewForSceneEnd({ sceneIndex: 0, sceneCount: 2, hasScript: false }),
    "roleplayB",
  );
  assert.equal(continueLabelForAfterReview("roleplayB"), "Continue to next conversation");
});

test("Day 2+ scene B → flashcards after review", () => {
  assert.equal(
    afterReviewForSceneEnd({ sceneIndex: 1, sceneCount: 2, hasScript: true }),
    "flashcards",
  );
});

test("mergeReviewPhrases unions without wiping earlier seeds", () => {
  const first = [{ latin: "gamarjoba", en: "hello" }];
  const second = [
    { latin: "madloba", en: "thanks" },
    { latin: "gamarjoba", en: "hello again" },
  ];
  assert.deepEqual(mergeReviewPhrases(first, second), [
    { latin: "gamarjoba", en: "hello" },
    { latin: "madloba", en: "thanks" },
  ]);
});
