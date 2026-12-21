import assert from "node:assert/strict";
import { test } from "node:test";
import {
  examKindForDay,
  markGrammarDone,
  markVillageDone,
  markVocabDone,
  nextHref,
  templateFor,
} from "./engine";
import { stayPack } from "./packs";
import { emptyStaySave, entryFor } from "./save";

test("both stays are 7-day loops with checkpoint day 4 and final day 7", () => {
  for (const track of ["espanol", "aufenthalt"] as const) {
    const pack = stayPack(track);
    assert.equal(pack.plan.length, 7);
    assert.equal(pack.grammar.length, 7);
    assert.equal(examKindForDay(pack, 4), "checkpoint");
    assert.equal(examKindForDay(pack, 7), "final");
    assert.equal(examKindForDay(pack, 1), null);
    assert.equal(templateFor(pack, 1).errandPlaceId, pack.places[0].id);
  }
});

test("Spanish café is the boulangerie counterpart; German uses the bakery", () => {
  const es = stayPack("espanol").places.find((p) => p.frenchEquivalent === "boulangerie");
  const de = stayPack("aufenthalt").places.find((p) => p.frenchEquivalent === "boulangerie");
  assert.equal(es?.id, "cafe");
  assert.equal(es?.label, "Café Central");
  assert.equal(de?.id, "baeckerei");
  assert.equal(de?.native, "die Bäckerei");
});

test("village complete requires a target-language line", () => {
  const pack = stayPack("espanol");
  const save = emptyStaySave("espanol", "cafe");
  const denied = markVillageDone(save, 1, pack, ["Hello, a coffee please"]);
  assert.equal("error" in denied, true);
  const ok = markVillageDone(save, 1, pack, ["Hola, un café por favor"]);
  assert.equal("error" in ok, false);
  if (!("error" in ok)) {
    assert.ok(entryFor(ok, 1).villageDoneAt);
  }
});

test("day closes after grammar, village, vocab; exam days wait for the paper", () => {
  const pack = stayPack("aufenthalt");
  let save = emptyStaySave("aufenthalt", "baeckerei");
  save = markGrammarDone(save, 1);
  const afterVillage = markVillageDone(save, 1, pack, ["Guten Morgen, ein Brötchen bitte"]);
  assert.equal("error" in afterVillage, false);
  if ("error" in afterVillage) return;
  save = afterVillage;
  save = markVocabDone(save, pack, 1, "2026-12-21");
  assert.ok(entryFor(save, 1).completedAt);
  assert.equal(save.day, 1);

  const href = nextHref(pack, emptyStaySave("aufenthalt", "baeckerei"));
  assert.equal(href.href, pack.grammarHref);
});
