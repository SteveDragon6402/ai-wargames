import assert from "node:assert/strict";
import { test } from "node:test";
import { reactToDogCommand } from "./dog";

test("Kalle reacts to Komm and never dumps mystery", () => {
  const r = reactToDogCommand("Kalle, Komm.");
  assert.equal(r.emote, "wag");
  assert.doesNotMatch(r.lineDe, /Rheinaue|Steen|Käufer/i);
  const soft = reactToDogCommand("Wer ist der Böse?");
  assert.doesNotMatch(soft.lineDe, /Rheinaue/i);
});
