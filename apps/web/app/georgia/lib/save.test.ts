import { test } from "node:test";
import assert from "node:assert/strict";
import { emptyGeorgiaSave, parseGeorgiaSave } from "./save";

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
