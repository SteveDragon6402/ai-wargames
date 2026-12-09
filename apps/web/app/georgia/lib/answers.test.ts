import { test } from "node:test";
import assert from "node:assert/strict";
import {
  georgiaAnswerIsAlmost,
  georgiaAnswersMatch,
  looksMostlyEnglish,
  normalizeLatin,
} from "./answers";

test("normalizeLatin strips punctuation and case", () => {
  assert.equal(normalizeLatin("Gamarjoba!"), "gamarjoba");
  assert.equal(normalizeLatin("tu  sheidzleba"), "tu sheidzleba");
});

test("georgiaAnswersMatch accepts latin and Mkhedruli", () => {
  const spec = { latin: "gamarjoba", ka: "გამარჯობა", acceptLatin: ["gamarjoba!"] };
  assert.equal(georgiaAnswersMatch("gamarjoba", spec), true);
  assert.equal(georgiaAnswersMatch("Gamarjoba!", spec), true);
  assert.equal(georgiaAnswersMatch("გამარჯობა", spec), true);
  assert.equal(georgiaAnswersMatch("hello", spec), false);
});

test("georgiaAnswersMatch rejects short prefixes (no giveaway)", () => {
  const spec = { latin: "gamarjoba", acceptLatin: ["tsqali tu sheidzleba"] };
  assert.equal(georgiaAnswersMatch("g", spec), false);
  assert.equal(georgiaAnswersMatch("ga", spec), false);
  assert.equal(georgiaAnswersMatch("gamar", spec), false);
  // Extra polite words around a complete target are OK.
  assert.equal(georgiaAnswersMatch("madloba tsqali tu sheidzleba", { latin: "tsqali tu sheidzleba" }), true);
  assert.equal(georgiaAnswersMatch("tsqali please", { latin: "tsqali" }), true);
});

test("almost-match catches one letter off", () => {
  const spec = { latin: "madloba" };
  assert.equal(georgiaAnswerIsAlmost("madlba", spec), true);
  assert.equal(georgiaAnswerIsAlmost("zzzzzz", spec), false);
});

test("georgiaAnswersMatch accepts phonetic alias kava for qava", () => {
  const spec = { latin: "qava", ka: "ყავა", acceptLatin: ["kava"] };
  assert.equal(georgiaAnswersMatch("kava", spec), true);
  assert.equal(georgiaAnswersMatch("qava", spec), true);
  assert.equal(georgiaAnswersMatch("kawa", spec), false);
  assert.equal(georgiaAnswerIsAlmost("kawa", spec), true);
});

test("looksMostlyEnglish flags English escape hatch", () => {
  assert.equal(looksMostlyEnglish("hello"), true);
  assert.equal(looksMostlyEnglish("I have a reservation"), true);
  assert.equal(looksMostlyEnglish("gamarjoba"), false);
  assert.equal(looksMostlyEnglish("გამარჯობა"), false);
});
