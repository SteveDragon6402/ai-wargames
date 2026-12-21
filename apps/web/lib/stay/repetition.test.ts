import assert from "node:assert/strict";
import { test } from "node:test";
import { examEarlierShare, selectExamItems } from "./exam-select";
import { stayPack } from "./packs";
import {
  grammarWithReview,
  laterReturnSlots,
  npcBringBackBlock,
  phraseWasUsed,
  returnCounts,
  stayDayRepetition,
} from "./repetition";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { VOCAB_PICTURE_SLUG_BY_ID, vocabPictureSlug, vocabPictureSrc } from "./vocab-picture";

test("every topic from days 1–21 returns at least twice more by day 28", () => {
  for (const track of ["espanol", "aufenthalt"] as const) {
    const rows = returnCounts(track);
    for (const row of rows.filter((item) => item.day <= 21)) {
      assert.ok(
        row.count >= 2,
        `${track} day ${row.day} has ${row.count} later returns (${row.slots.join(", ")})`,
      );
    }
    const d20 = rows.find((row) => row.day === 20);
    assert.ok((d20?.count ?? 0) >= 3, `${track} invitations (day 20) need the extra return`);
  }
  const de13 = laterReturnSlots("aufenthalt", 13);
  assert.ok(de13.length >= 3, `German compounds day 13 extra return: ${de13.join(", ")}`);
  assert.ok(de13.includes("d23c2"));
  const es20 = laterReturnSlots("espanol", 20);
  assert.ok(es20.includes("d24c2"));
});

test("German repetition is not thicker than Spanish on shared basics", () => {
  const es = returnCounts("espanol");
  const de = returnCounts("aufenthalt");
  for (const day of [1, 3, 20]) {
    const a = es.find((row) => row.day === day)?.count ?? 0;
    const b = de.find((row) => row.day === day)?.count ?? 0;
    assert.ok(Math.abs(a - b) <= 2, `day ${day} ES ${a} vs DE ${b}`);
  }
  const de13 = es.find((row) => row.day === 13);
  void de13;
  assert.ok((de.find((row) => row.day === 13)?.count ?? 0) <= (es.find((row) => row.day === 13)?.count ?? 0) + 1);
});

test("setup phrases and npc prompt carry the planned bring-back days", () => {
  const pack = stayPack("espanol");
  const row = stayDayRepetition("espanol", 8);
  assert.deepEqual(row.c2.bringBackDays, [1, 3, 4, 7]);
  const block = npcBringBackBlock(pack, 8, "c2");
  assert.match(block, /Steer the guest to reuse these earlier topics/);
  assert.match(block, /greeting/i);
  assert.equal(phraseWasUsed("un café con leche", ["Quiero un café con leche, por favor"]), true);
  assert.equal(phraseWasUsed("un café con leche", ["Hola, buenos días"]), false);
});

test("grammar keeps 8 exercises and swaps 2–3 for earlier-day review", () => {
  for (const track of ["espanol", "aufenthalt"] as const) {
    const pack = stayPack(track);
    const d1 = grammarWithReview(pack, 1);
    assert.equal(d1.exercises.filter((ex) => ex.review).length, 0);
    const d5 = grammarWithReview(pack, 5);
    assert.equal(d5.exercises.length, 8);
    const reviews = d5.exercises.filter((ex) => ex.review);
    assert.ok(reviews.length >= 2 && reviews.length <= 3);
    assert.ok(reviews.every((ex) => ex.prompt.startsWith("Review · ")));
  }
});

test("week 4 exam mixes earlier weeks instead of serving only kind w4", () => {
  for (const track of ["espanol", "aufenthalt"] as const) {
    const pack = stayPack(track);
    const w1 = selectExamItems(pack, "w1");
    assert.equal(w1.length, 24);
    assert.ok(w1.every((item) => item.kind === "w1"));
    const w4 = selectExamItems(pack, "w4");
    assert.equal(w4.length, 24);
    const share = examEarlierShare(w4, "w4");
    assert.ok(share >= 0.4 && share <= 0.6, `${track} w4 earlier share ${share}`);
    assert.ok(w4.some((item) => item.kind === "w1"));
    assert.ok(w4.some((item) => item.kind === "w4"));
    assert.ok(!w4.every((item) => item.kind === "w4"));
  }
});

test("every stay vocab item has a painted jpeg picture on disk", () => {
  const publicDir = join(process.cwd(), "public");
  const slugs = new Set<string>();
  for (const track of ["espanol", "aufenthalt"] as const) {
    const pack = stayPack(track);
    for (const item of pack.vocab) {
      const slug = vocabPictureSlug(item);
      slugs.add(slug);
      assert.equal(VOCAB_PICTURE_SLUG_BY_ID[item.id], slug, item.id);
      const src = vocabPictureSrc(item);
      assert.ok(src.startsWith("/stay/vocab/") && src.endsWith(".jpg"), src);
      assert.ok(!/[<>{}#]/.test(src) && !src.includes("svg"));
      const file = join(publicDir, src.slice(1));
      assert.ok(existsSync(file), `missing ${file} for ${item.id} (${item.native})`);
      assert.ok(statSync(file).size > 8000, `${file} is too small to be a painting`);
      const header = readFileSync(file).subarray(0, 3);
      assert.deepEqual([...header], [0xff, 0xd8, 0xff], `${file} is not a jpeg`);
    }
  }
  assert.ok(slugs.size >= 300, `expected hundreds of unique pictures, got ${slugs.size}`);
});

test("sample words map to meaning-fitting picture slugs, not substring traps", () => {
  const es = stayPack("espanol");
  const de = stayPack("aufenthalt");
  const byNative = (pack: ReturnType<typeof stayPack>, native: string) => {
    const item = pack.vocab.find((row) => row.native === native);
    assert.ok(item, native);
    return item!;
  };
  assert.equal(vocabPictureSlug(byNative(es, "encantado")), "nice-to-meet-you");
  assert.equal(vocabPictureSlug(byNative(es, "Sevilla")), "seville");
  assert.equal(vocabPictureSlug(byNative(es, "tortilla")), "omelette");
  assert.equal(vocabPictureSlug(byNative(es, "contento")), "glad");
  assert.equal(vocabPictureSlug(byNative(es, "manta")), "blanket");
  assert.equal(vocabPictureSlug(byNative(es, "amargo")), "bitter");
  assert.equal(vocabPictureSlug(byNative(es, "amigo")), "friend");
  assert.equal(vocabPictureSlug(byNative(es, "pastilla")), "tablet");
  assert.equal(vocabPictureSlug(byNative(es, "Andalucía")), "andalusia");
  assert.equal(vocabPictureSlug(byNative(es, "grande")), "big");
  assert.equal(vocabPictureSlug(byNative(es, "vacaciones")), "holiday");
  assert.equal(vocabPictureSlug(byNative(es, "vestirse")), "to-get-dressed");
  assert.equal(vocabPictureSlug(byNative(es, "ensaladilla")), "potato-salad");
  assert.equal(vocabPictureSlug(byNative(es, "gustar")), "to-be-pleasing");
  assert.equal(vocabPictureSlug(byNative(es, "cine")), "cinema");
  assert.equal(vocabPictureSlug(byNative(de, "Tschüss")), "bye");
  assert.equal(vocabPictureSlug(byNative(es, "lo")), "it-m");
  assert.equal(vocabPictureSlug(byNative(es, "la")), "it-f");
  assert.equal(vocabPictureSlug(byNative(es, "los")), "them-m");
  assert.equal(vocabPictureSlug(byNative(es, "las")), "them-f");
});
