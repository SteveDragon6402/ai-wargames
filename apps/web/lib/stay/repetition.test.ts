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
import { VOCAB_EMOJI_BY_ID, vocabEmoji } from "./vocab-emoji";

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

test("vocab pictures are emojis, never empty placeholders", () => {
  for (const track of ["espanol", "aufenthalt"] as const) {
    const pack = stayPack(track);
    for (const item of pack.vocab) {
      const emoji = vocabEmoji(item);
      assert.ok(emoji.length >= 1);
      assert.notEqual(emoji, "");
      assert.ok([...emoji].length >= 1 && !/[<>{}#]/.test(emoji) && emoji !== "svg");
    }
  }
});

test("each stay vocab item has a hand-picked picture, not a domain default", () => {
  for (const track of ["espanol", "aufenthalt"] as const) {
    const pack = stayPack(track);
    for (const item of pack.vocab) {
      assert.equal(VOCAB_EMOJI_BY_ID[item.id], vocabEmoji(item), item.id);
      assert.ok(VOCAB_EMOJI_BY_ID[item.id], `${item.id} (${item.native}) needs its own picture`);
    }
  }
});

/** Coloured squares, circles, diamonds and other geometric stand-ins. Arrows and meaning-bearing symbols stay allowed. */
const GEOMETRIC_SHAPE_EMOJI = new Set([
  "🟥",
  "🟧",
  "🟨",
  "🟩",
  "🟦",
  "🟪",
  "🟫",
  "⬛",
  "⬜",
  "🔴",
  "🟠",
  "🟡",
  "🟢",
  "🔵",
  "🟣",
  "🟤",
  "⚫",
  "⚪",
  "🔶",
  "🔷",
  "🔸",
  "🔹",
  "💠",
  "🔺",
  "🔻",
  "◾",
  "◽",
  "▪",
  "▫",
  "◼",
  "◻",
  "🔳",
  "🔲",
  "⭕",
]);

test("vocab pictures are not geometric-shape stand-ins", () => {
  for (const [id, emoji] of Object.entries(VOCAB_EMOJI_BY_ID)) {
    const chars = [...emoji];
    const isShape = GEOMETRIC_SHAPE_EMOJI.has(emoji) || chars.some((ch) => GEOMETRIC_SHAPE_EMOJI.has(ch));
    assert.equal(isShape, false, `${id} uses geometric shape ${emoji}`);
  }
});

test("substring-trap words get the picture that fits the meaning", () => {
  const es = stayPack("espanol");
  const de = stayPack("aufenthalt");
  const byNative = (pack: ReturnType<typeof stayPack>, native: string) => {
    const item = pack.vocab.find((row) => row.native === native);
    assert.ok(item, native);
    return item!;
  };
  assert.equal(vocabEmoji(byNative(es, "encantado")), "🤝");
  assert.equal(vocabEmoji(byNative(es, "Sevilla")), "🕌");
  assert.equal(vocabEmoji(byNative(es, "tortilla")), "🍳");
  assert.equal(vocabEmoji(byNative(es, "contento")), "😊");
  assert.equal(vocabEmoji(byNative(es, "manta")), "🛌");
  assert.equal(vocabEmoji(byNative(es, "amargo")), "😖");
  assert.equal(vocabEmoji(byNative(es, "amigo")), "🤝");
  assert.equal(vocabEmoji(byNative(es, "pastilla")), "💊");
  assert.equal(vocabEmoji(byNative(es, "Andalucía")), "🌞");
  assert.equal(vocabEmoji(byNative(es, "grande")), "🐘");
  assert.equal(vocabEmoji(byNative(es, "vacaciones")), "🏖️");
  assert.equal(vocabEmoji(byNative(es, "vestirse")), "👕");
  assert.equal(vocabEmoji(byNative(es, "ensaladilla")), "🥗");
  assert.equal(vocabEmoji(byNative(es, "gustar")), "💛");
  assert.equal(vocabEmoji(byNative(es, "cine")), "🎬");
  assert.equal(vocabEmoji(byNative(de, "Tschüss")), "✌️");
  assert.equal(vocabEmoji(byNative(es, "lo")), "☝️");
  assert.equal(vocabEmoji(byNative(es, "la")), "👇");
  assert.equal(vocabEmoji(byNative(es, "los")), "🙌");
  assert.equal(vocabEmoji(byNative(es, "las")), "👐");
});
