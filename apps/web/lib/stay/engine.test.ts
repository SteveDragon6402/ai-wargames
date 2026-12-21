import assert from "node:assert/strict";
import { test } from "node:test";
import {
  examKindForDay,
  jumpStayToDay,
  markGrammarDone,
  markHostDone,
  markVillageDone,
  markVocabDone,
  markVocabIntroDone,
  newVocabForDay,
  nextHref,
  templateFor,
  vocabForDay,
} from "./engine";
import { stayPack } from "./packs";
import { emptyStaySave, entryFor } from "./save";

test("both stays are 28-day loops with weekly exams on days 7, 14, 21, 28", () => {
  for (const track of ["espanol", "aufenthalt"] as const) {
    const pack = stayPack(track);
    assert.equal(pack.plan.length, 28);
    assert.equal(pack.grammar.length, 28);
    assert.ok(pack.vocab.length >= 280);
    assert.equal(pack.exam.filter((item) => item.kind === "w1").length, 24);
    assert.equal(pack.exam.filter((item) => item.kind === "w2").length, 24);
    assert.equal(pack.exam.filter((item) => item.kind === "w3").length, 24);
    assert.equal(pack.exam.filter((item) => item.kind === "w4").length, 24);
    assert.equal(pack.placement.length, 12);
    assert.equal(examKindForDay(pack, 7), "w1");
    assert.equal(examKindForDay(pack, 14), "w2");
    assert.equal(examKindForDay(pack, 21), "w3");
    assert.equal(examKindForDay(pack, 28), "w4");
    assert.equal(examKindForDay(pack, 1), null);
    assert.equal(templateFor(pack, 1).errandPlaceId, pack.morningPlaceId);
  }
});

test("weekly papers are distinct and scaled by week", () => {
  for (const track of ["espanol", "aufenthalt"] as const) {
    const pack = stayPack(track);
    const first = (kind: "w1" | "w2" | "w3" | "w4") =>
      pack.exam.find((item) => item.kind === kind && item.section === "listening")?.stimulusNative;
    const weeks = [first("w1"), first("w2"), first("w3"), first("w4")];
    assert.equal(new Set(weeks).size, 4, `${track} week-1 listening lines must differ`);
    const blob = (kind: "w1" | "w2" | "w3" | "w4") =>
      pack.exam.filter((item) => item.kind === kind).map((item) => item.stimulusNative || item.prompt).join("|");
    assert.notEqual(blob("w1"), blob("w2"));
    assert.notEqual(blob("w2"), blob("w3"));
    assert.notEqual(blob("w3"), blob("w4"));
    const ids = pack.exam.map((item) => item.id);
    assert.equal(new Set(ids).size, ids.length);
  }
  const es = stayPack("espanol");
  assert.match(es.exam.find((i) => i.id === "es_w2_l1")?.stimulusNative ?? "", /jamón/);
  assert.match(es.exam.find((i) => i.id === "es_w3_l1")?.stimulusNative ?? "", /cine/);
  assert.match(es.exam.find((i) => i.id === "es_w4_l1")?.stimulusNative ?? "", /garganta/);
  const de = stayPack("aufenthalt");
  assert.match(de.exam.find((i) => i.id === "de_w2_l1")?.stimulusNative ?? "", /Pils/);
  assert.match(de.exam.find((i) => i.id === "de_w3_l1")?.stimulusNative ?? "", /Kino/);
  assert.match(de.exam.find((i) => i.id === "de_w4_l1")?.stimulusNative ?? "", /Hals/);
});

test("each stay has 28 grammar lessons for the overlay", () => {
  for (const track of ["espanol", "aufenthalt"] as const) {
    const pack = stayPack(track);
    assert.equal(pack.grammar.length, 28);
    assert.equal(new Set(pack.grammar.map((l) => l.day)).size, 28);
    assert.ok(pack.grammar.every((l) => l.examples.length >= 1 && l.useItPrompt));
  }
  assert.match(stayPack("espanol").people.find((p) => p.id === "carmen")?.name ?? "", /Carmen/);
  assert.match(stayPack("aufenthalt").people.find((p) => p.id === "keller")?.name ?? "", /Keller/);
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
  assert.equal(href.href, pack.wordsHref);
});

test("new-day order is words, host, grammar, outing, cards; old grammar-first saves still load", () => {
  const pack = stayPack("espanol");
  let save = emptyStaySave("espanol", "cafe");
  assert.equal(nextHref(pack, save).href, pack.wordsHref);
  save = markVocabIntroDone(save, 1);
  assert.equal(nextHref(pack, save).href, pack.villageHref);
  assert.equal(nextHref(pack, save).cta, pack.chrome.hostCta);
  const afterHost = markHostDone(save, 1, pack, ["Hola, me llamo Ana"]);
  assert.equal("error" in afterHost, false);
  if ("error" in afterHost) return;
  save = afterHost;
  assert.equal(nextHref(pack, save).href, pack.grammarHref);
  save = markGrammarDone(save, 1);
  assert.equal(nextHref(pack, save).href, pack.villageHref);
  assert.equal(nextHref(pack, save).cta, pack.chrome.villageCta);

  const legacy = markGrammarDone(emptyStaySave("espanol", "cafe"), 1);
  assert.equal(nextHref(pack, legacy).href, pack.villageHref, "existing grammar-done saves skip the new words step");
});

test("opening vocab is that day's new words only", () => {
  for (const track of ["espanol", "aufenthalt"] as const) {
    const pack = stayPack(track);
    for (let day = 1; day <= 28; day += 1) {
      const items = newVocabForDay(pack, day);
      assert.ok(items.length >= 1, `${track} day ${day} has new words`);
      assert.ok(items.every((item) => item.day === day), `${track} day ${day} intro must not mix earlier words`);
    }
  }
});

test("evening cards keep today's new words even when older due words would fill 12 slots", () => {
  const pack = stayPack("espanol");
  const save = emptyStaySave("espanol", "cafe");
  for (const item of pack.vocab.filter((row) => row.day < 8)) {
    save.vocab[item.id] = { itemId: item.id, box: 0, correct: 0, wrong: 1, lastSeenAt: null };
  }
  const cards = vocabForDay(pack, 8, save);
  assert.equal(cards.length, 12);
  const todayIds = new Set(newVocabForDay(pack, 8).map((item) => item.id));
  const todayOnCards = cards.filter((item) => todayIds.has(item.id));
  assert.ok(todayOnCards.length >= 4, "day-8 new words must appear on the evening cards");
  assert.ok(cards.some((item) => item.day < 8), "earlier due words still get a few slots");
});

test("admin jumpStayToDay sets finished-days so play day matches the jumped day", () => {
  const pack = stayPack("espanol");
  const jumped = jumpStayToDay(emptyStaySave("espanol", "cafe"), pack, 12);
  assert.equal(jumped.day, 11);
  assert.equal(jumped.placed, true);
  assert.equal(jumped.address, "formal");
  assert.ok(jumped.unlocked.length >= 1);
});
