import { test } from "node:test";
import assert from "node:assert/strict";
import { stripEnglishSpoilers } from "./npc-line";

test("stripEnglishSpoilers removes English parentheticals from latin lines", () => {
  assert.equal(
    stripEnglishSpoilers("gamarjoba! tsqali tu sashmeli gindat? (hello! water or a snack, would you like?)"),
    "gamarjoba! tsqali tu sashmeli gindat?",
  );
  assert.equal(
    stripEnglishSpoilers("Gamarjoba! Sad midikhar? (Where are you going?)"),
    "Gamarjoba! Sad midikhar?",
  );
  assert.equal(
    stripEnglishSpoilers("gamarjoba! ras dalevt? (hello! what will you drink?)"),
    "gamarjoba! ras dalevt?",
  );
});

test("stripEnglishSpoilers keeps Mkhedruli parentheticals", () => {
  assert.equal(stripEnglishSpoilers("გამარჯობა (გამარჯობა)"), "გამარჯობა (გამარჯობა)");
});

test("stripEnglishSpoilers leaves clean lines alone", () => {
  assert.equal(stripEnglishSpoilers("gamarjoba! tsqali tu sheidzleba?"), "gamarjoba! tsqali tu sheidzleba?");
});
