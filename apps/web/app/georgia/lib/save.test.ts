import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addGeorgiaPhrase,
  emptyGeorgiaSave,
  parseGeorgiaSave,
  phraseAlreadySaved,
} from "./save";

test("empty Georgia save starts at airport day 0", () => {
  const save = emptyGeorgiaSave();
  assert.equal(save.version, 1);
  assert.equal(save.day, 0);
  assert.deepEqual(save.unlocked, ["airport"]);
});

test("parseGeorgiaSave accepts scaffold payload and rejects wrong version", () => {
  const ok = parseGeorgiaSave({
    version: 1,
    day: 2,
    unlocked: ["airport", "hotel", "nope"],
    phrases: [],
    mastered: ["gamarjoba"],
  });
  assert.ok(ok);
  assert.equal(ok!.day, 2);
  assert.deepEqual(ok!.unlocked, ["airport", "hotel"]);
  assert.deepEqual(ok!.mastered, ["gamarjoba"]);

  assert.equal(parseGeorgiaSave({ version: 2, day: 0 }), null);
  assert.equal(parseGeorgiaSave(null), null);
});

test("addGeorgiaPhrase dedupes by latin and round-trips through parse", () => {
  const once = addGeorgiaPhrase([], {
    latin: "gamarjoba",
    en: "hello",
    ka: "გამარჯობა",
    day: 1,
    source: "you",
  });
  assert.equal(once.length, 1);
  assert.equal(
    addGeorgiaPhrase(once, { latin: "Gamarjoba!", en: "hi again", day: 1, source: "you" }).length,
    1,
  );
  assert.equal(phraseAlreadySaved(once, "gamarjoba"), true);

  const parsed = parseGeorgiaSave({
    version: 1,
    day: 1,
    phrases: once,
    unlocked: ["airport"],
  });
  assert.ok(parsed);
  assert.equal(parsed!.phrases.length, 1);
  assert.equal(parsed!.phrases[0]!.latin, "gamarjoba");
  assert.equal(parsed!.phrases[0]!.en, "hello");
});
