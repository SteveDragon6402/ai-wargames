import assert from "node:assert/strict";
import { test } from "node:test";
import {
  examKindForDay,
  fundStaySaveForPlace,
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

test("hub Start follows inProgress mid-stage work, not only done timestamps", () => {
  const pack = stayPack("espanol");
  const intro = markVocabIntroDone(emptyStaySave("espanol", "cafe"), 1);
  const midHost = {
    ...intro,
    inProgress: {
      day: 1,
      phase: "village_place" as const,
      villagePhase: "morning" as const,
      placeId: "host",
      history: [{ who: "them" as const, text: "Buenos días" }],
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
  };
  assert.equal(nextHref(pack, midHost).href, pack.villageHref);

  const midArrival = {
    ...intro,
    inProgress: {
      day: 1,
      phase: "village_host" as const,
      villagePhase: "arrival" as const,
      placeId: null,
      history: [{ who: "you" as const, text: "Hola, me llamo Ana" }],
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
  };
  assert.equal(nextHref(pack, midArrival).href, pack.villageHref);
  assert.match(nextHref(pack, midArrival).detail, /host|conversation/i);

  const midWords = {
    ...emptyStaySave("espanol", "cafe"),
    inProgress: {
      day: 1,
      phase: "words" as const,
      placeId: null,
      history: [],
      cardIdx: 3,
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
  };
  assert.equal(nextHref(pack, midWords).href, pack.wordsHref);

  const afterHost = markHostDone(intro, 1, pack, ["Hola, me llamo Ana"]);
  assert.equal("error" in afterHost, false);
  if ("error" in afterHost) return;
  const midGrammar = {
    ...afterHost,
    inProgress: {
      day: 1,
      phase: "grammar" as const,
      placeId: null,
      history: [],
      grammarStep: "practice" as const,
      grammarExIdx: 2,
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
  };
  assert.equal(nextHref(pack, midGrammar).href, pack.grammarHref);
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

test("evening cards include every today's new word and still keep earlier due words", () => {
  const pack = stayPack("espanol");
  const save = emptyStaySave("espanol", "cafe");
  for (const item of pack.vocab.filter((row) => row.day < 8)) {
    save.vocab[item.id] = { itemId: item.id, box: 0, correct: 0, wrong: 1, lastSeenAt: null };
  }
  const today = newVocabForDay(pack, 8);
  const missed = pack.vocab.find((item) => item.native === "hola");
  assert.ok(missed);
  save.bringBackMisses = [{ native: missed.native, en: missed.en, fromDay: missed.day }];
  const cards = vocabForDay(pack, 8, save);
  const cardIds = new Set(cards.map((item) => item.id));
  assert.ok(today.length > 8, "days after day 1 introduce more than 8 new words");
  assert.ok(
    today.every((item) => cardIds.has(item.id)),
    "every day-8 new word must appear on the evening cards",
  );
  assert.ok(cardIds.has(missed.id), "missed bring-backs still get a slot after today's full set");
  assert.ok(cards.length > 12, "session grows past 12 so earlier due words still fit");
  assert.ok(cards.some((item) => item.day < 8 && item.id !== missed.id), "earlier due words still get a few slots");
});

test("admin jumpStayToDay sets finished-days so play day matches the jumped day", () => {
  const pack = stayPack("espanol");
  const jumped = jumpStayToDay(emptyStaySave("espanol", "cafe"), pack, 12);
  assert.equal(jumped.day, 11);
  assert.equal(jumped.placed, true);
  assert.equal(jumped.address, "formal");
  assert.ok(jumped.unlocked.length >= 1);
});

test("stay wallet is topped up for a paid place, including jump-to-day and the day-1 bakery", () => {
  const de = stayPack("aufenthalt");
  const empty = emptyStaySave("aufenthalt", "baeckerei");
  assert.equal(empty.wallet, 0);
  const bakery = fundStaySaveForPlace(empty, de, "baeckerei");
  assert.ok(bakery.added >= 700, `day-1 bakery top-up ${bakery.added}`);
  assert.equal(bakery.save.wallet, bakery.added);
  const again = fundStaySaveForPlace(bakery.save, de, "baeckerei");
  assert.equal(again.added, 0);
  const jumped = jumpStayToDay(empty, de, 1);
  assert.ok(jumped.wallet >= 700, `jump-to-day 1 wallet ${jumped.wallet}`);
  const grocer = fundStaySaveForPlace(emptyStaySave("aufenthalt", "laden"), de, "laden");
  assert.ok(grocer.save.wallet >= 1200);
});
