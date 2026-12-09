import { test } from "node:test";
import assert from "node:assert/strict";
import { georgiaAnswersMatch } from "./answers";
import {
  acceptLatinForTouristLine,
  canonicalizePhrase,
  canonicalizePracticeItem,
  canonicalizeTouristLatin,
  sanitizeTouristLatin,
} from "./review-canon";

test("canonicalize maps invented polite forms to curriculum chunks", () => {
  assert.equal(canonicalizeTouristLatin("inglisurad laparakobt?"), "inglisuri itsit");
  assert.equal(canonicalizeTouristLatin("angarishi, gtxovt"), "angarishi, tu sheidzleba");
  assert.equal(canonicalizeTouristLatin("ki, gmadlobt"), "ki, madloba");
  assert.equal(canonicalizeTouristLatin("ki, gmadloba"), "ki, madloba");
});

test("sanitize strips Mkhedruli; EN hint recovers thank-you garble", () => {
  assert.equal(sanitizeTouristLatin("ki, gმადloba"), "ki, globa");
  assert.equal(canonicalizeTouristLatin("ki, gმადloba", "Yes, thank you."), "ki, madloba");
});

test("practice item dropped when student already used curriculum English?", () => {
  assert.equal(
    canonicalizePracticeItem({
      topic: "Asking if someone speaks English",
      said: "inglisuri itsit",
      correct: "inglisurad laparakobt?",
    }),
    null,
  );
  const kept = canonicalizePracticeItem({
    topic: "Coffee word",
    said: "kafe",
    correct: "qava",
  });
  assert.ok(kept);
  assert.equal(kept!.correct, "qava");
});

test("flashcard accepts angarishi + tu sheidzleba and ki madloba", () => {
  const bill = canonicalizePhrase({
    latin: "angarishi, gtxovt",
    en: "The bill, please",
    ka: "ანგარიში, გთხოვთ",
  });
  assert.equal(bill.latin, "angarishi, tu sheidzleba");
  assert.equal(
    georgiaAnswersMatch("angarishi, tu sheidzleba", {
      latin: bill.latin,
      acceptLatin: bill.acceptLatin,
    }),
    true,
  );
  assert.equal(
    georgiaAnswersMatch("angarishi", {
      latin: bill.latin,
      acceptLatin: acceptLatinForTouristLine(bill.latin),
    }),
    true,
  );

  const thanks = canonicalizePhrase({
    latin: "ki, gmadlobt",
    en: "Yes, thank you.",
    ka: "კი, გმადლობთ",
  });
  assert.equal(thanks.latin, "ki, madloba");
  assert.equal(
    georgiaAnswersMatch("ki, madloba", {
      latin: thanks.latin,
      acceptLatin: thanks.acceptLatin,
    }),
    true,
  );
});
