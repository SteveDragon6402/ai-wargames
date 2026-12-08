import { test } from "node:test";
import assert from "node:assert/strict";
import {
  hasMkhedruli,
  romanizeSpokenLine,
  scrubLatinFromProse,
  stripDeliveryTags,
  stripEnglishSpoilers,
} from "./npc-line";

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

test("stripDeliveryTags removes TTS brackets from on-screen line", () => {
  assert.equal(stripDeliveryTags("გამარჯობა! [warm] სუვენირი?"), "გამარჯობა! სუვენირი?");
  assert.equal(stripDeliveryTags("Gamarjoba! [warm] [short pause] tsqali?"), "Gamarjoba! tsqali?");
  assert.equal(stripDeliveryTags("gamarjoba! [pleased] gatsereba?"), "gamarjoba! gatsereba?");
});

test("romanizeSpokenLine strips Mkhedruli from chat lines", () => {
  assert.equal(romanizeSpokenLine("გამარჯობა! წყალი?", "gamarjoba! tsqali?"), "gamarjoba! tsqali?");
  assert.equal(
    romanizeSpokenLine("გამარჯობა! (gamarjoba!) Hello! Tsqali - water?", "gamarjoba"),
    "(gamarjoba!) Hello! Tsqali - water?",
  );
  assert.equal(romanizeSpokenLine("Gamarjoba! tsqali tu sashmeli?", "gamarjoba"), "Gamarjoba! tsqali tu sashmeli?");
  assert.equal(hasMkhedruli("გამარჯობა"), true);
  assert.equal(hasMkhedruli("gamarjoba"), false);
});

test("scrubLatinFromProse removes cue words on soft-help count 1", () => {
  const scrubbed = scrubLatinFromProse(
    "pick one (tsqali for water, suveniri for souvenir), then ask how much",
    ["tsqali", "suveniri", "ramdeni ghirs"],
  );
  assert.ok(!/\btsqali\b/i.test(scrubbed));
  assert.ok(!/\bsuveniri\b/i.test(scrubbed));
  assert.ok(/water|souvenir|how much/i.test(scrubbed));

  const dinner = scrubLatinFromProse(
    "order khachapuri or khinkali and say tu sheidzleba",
    ["khachapuri", "khinkali", "tu sheidzleba"],
  );
  assert.ok(!/\bkhachapuri\b/i.test(dinner));
  assert.ok(!/\bkhinkali\b/i.test(dinner));
  assert.ok(!/\btu sheidzleba\b/i.test(dinner));
});
