import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluateFlashcardCheck, type FlashcardCheckCard } from "./flashcard-check";

const qava: FlashcardCheckCard = {
  direction: "to",
  latin: "qava",
  ka: "ყავა",
  en: "coffee",
  acceptLatin: ["kava"],
};

const gloss: FlashcardCheckCard = {
  direction: "from",
  latin: "madloba",
  ka: "მადლობა",
  en: "thank you",
};

test("phonetic alias kava accepts for qava", () => {
  const result = evaluateFlashcardCheck({
    typed: "kava",
    card: qava,
    misses: 0,
    blankMisses: 0,
  });
  assert.equal(result.verdict, "yes");
  assert.equal(result.locked, true);
  assert.equal(result.playYes, true);
  assert.match(result.feedback, /qava/);
});

test("canonical qava still accepts", () => {
  const result = evaluateFlashcardCheck({
    typed: "qava",
    card: qava,
    misses: 0,
    blankMisses: 0,
  });
  assert.equal(result.verdict, "yes");
  assert.equal(result.locked, true);
});

test("three wrong Checks: retry → retry2 → reveal", () => {
  const first = evaluateFlashcardCheck({
    typed: "zzzzzz",
    card: qava,
    misses: 0,
    blankMisses: 0,
  });
  assert.equal(first.verdict, "retry");
  assert.equal(first.misses, 1);
  assert.equal(first.locked, false);
  assert.equal(first.feedback, "Not quite — try again.");

  const second = evaluateFlashcardCheck({
    typed: "yyyyyy",
    card: qava,
    misses: first.misses,
    blankMisses: 0,
  });
  assert.equal(second.verdict, "retry2");
  assert.equal(second.misses, 2);
  assert.equal(second.locked, false);
  assert.equal(second.feedback, "Still not it — try one more time.");

  const third = evaluateFlashcardCheck({
    typed: "xxxxxx",
    card: qava,
    misses: second.misses,
    blankMisses: 0,
  });
  assert.equal(third.verdict, "no");
  assert.equal(third.misses, 3);
  assert.equal(third.locked, true);
  assert.match(third.feedback, /qava/);
  assert.match(third.feedback, /coffee/);
});

test("almost (one letter off) still counts toward three strikes", () => {
  const first = evaluateFlashcardCheck({
    typed: "qaba",
    card: qava,
    misses: 0,
    blankMisses: 0,
  });
  assert.equal(first.verdict, "almost");
  assert.equal(first.misses, 1);
  assert.equal(first.locked, false);

  const second = evaluateFlashcardCheck({
    typed: "qaba",
    card: qava,
    misses: first.misses,
    blankMisses: 0,
  });
  assert.equal(second.verdict, "almost");
  assert.equal(second.misses, 2);

  const third = evaluateFlashcardCheck({
    typed: "qaba",
    card: qava,
    misses: second.misses,
    blankMisses: 0,
  });
  // Soft-lock guard: repeated near-miss must reveal + lock so Continue/Next appears.
  assert.equal(third.verdict, "no");
  assert.equal(third.locked, true);
  assert.match(third.feedback, /qava/);
});

test("repeated near-miss never stays unlocked after strike cap (Day 3+ card shape)", () => {
  const gasaghebi: FlashcardCheckCard = {
    direction: "to",
    latin: "gasaghebi",
    ka: "გასაღები",
    en: "key",
  };
  let misses = 0;
  let locked = false;
  let verdict: string | null = null;
  for (let i = 0; i < 5; i++) {
    const result = evaluateFlashcardCheck({
      typed: "gasagheba",
      card: gasaghebi,
      misses,
      blankMisses: 0,
    });
    misses = result.misses;
    locked = result.locked;
    verdict = result.verdict;
    if (locked) break;
  }
  assert.equal(verdict, "no");
  assert.equal(locked, true);
  assert.ok(misses >= 3);
});

test("blank then blank reveals", () => {
  const warn = evaluateFlashcardCheck({
    typed: "   ",
    card: qava,
    misses: 0,
    blankMisses: 0,
  });
  assert.equal(warn.verdict, "blank");
  assert.equal(warn.blankMisses, 1);
  assert.equal(warn.locked, false);
  assert.equal(warn.feedback, "Your answer is blank — try again.");

  const reveal = evaluateFlashcardCheck({
    typed: "",
    card: qava,
    misses: 0,
    blankMisses: warn.blankMisses,
  });
  assert.equal(reveal.verdict, "no");
  assert.equal(reveal.blankMisses, 2);
  assert.equal(reveal.locked, true);
  assert.match(reveal.feedback, /qava/);
});

test("blank misses do not consume non-blank strikes", () => {
  const blank = evaluateFlashcardCheck({
    typed: "",
    card: qava,
    misses: 0,
    blankMisses: 0,
  });
  assert.equal(blank.misses, 0);

  const wrong = evaluateFlashcardCheck({
    typed: "nope",
    card: qava,
    misses: blank.misses,
    blankMisses: blank.blankMisses,
  });
  assert.equal(wrong.verdict, "retry");
  assert.equal(wrong.misses, 1);
  assert.equal(wrong.blankMisses, 1);
});

test("from-direction gloss accept and three wrong", () => {
  const yes = evaluateFlashcardCheck({
    typed: "thank you",
    card: gloss,
    misses: 0,
    blankMisses: 0,
  });
  assert.equal(yes.verdict, "yes");
  assert.equal(yes.feedback, "Yes. thank you");

  const a = evaluateFlashcardCheck({ typed: "hello", card: gloss, misses: 0, blankMisses: 0 });
  const b = evaluateFlashcardCheck({ typed: "bye", card: gloss, misses: a.misses, blankMisses: 0 });
  const c = evaluateFlashcardCheck({ typed: "nope", card: gloss, misses: b.misses, blankMisses: 0 });
  assert.equal(a.verdict, "retry");
  assert.equal(b.verdict, "retry2");
  assert.equal(c.verdict, "no");
  assert.equal(c.locked, true);
});
