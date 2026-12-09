import { test } from "node:test";
import assert from "node:assert/strict";
import { offlineHelp } from "./offline-help";

test("offlineHelp count 1 returns no pasteable latin", () => {
  const help = offlineHelp(["gamarjoba", "madloba", "tsqali"], 1);
  assert.deepEqual(help.phrasesToTry, []);
  assert.ok(help.advice.length > 0);
  assert.ok(help.npcPromptInjection);
});

test("offlineHelp count 2 returns a short starter only", () => {
  const help = offlineHelp(["gamarjoba", "madloba"], 2);
  assert.ok(help.phrasesToTry.length <= 1);
  assert.ok(help.phrasesToTry.every((p) => p.latin && p.en));
});

test("offlineHelp count 3+ may include usable lines", () => {
  const help = offlineHelp(["gamarjoba", "madloba"], 3);
  assert.ok(help.phrasesToTry.length >= 1);
  assert.ok(help.phrasesToTry.length <= 2);
});

test("offlineHelp notes gagimarjos is hello reply when goodbye mix is present", () => {
  const help = offlineHelp(["nakhvamdis", "gagimarjos", "madloba"], 1);
  assert.match(help.advice, /hello reply/i);
  assert.match(help.npcPromptInjection ?? "", /nakhvamdis/i);
});
