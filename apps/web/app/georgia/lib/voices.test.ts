import { test } from "node:test";
import assert from "node:assert/strict";
import {
  GEORGIA_CHARACTER_VOICES,
  GEORGIA_LANGUAGE_CODE,
  GEORGIA_TTS_MODEL,
  GEORGIA_VOICE_CATALOG,
  georgiaVoiceIdFor,
} from "./voices";

/** French Séjour voice IDs — Georgia must not reuse these. */
const FRENCH_SEJOUR_VOICE_IDS = new Set([
  "UBXZKOKbt62aLQHhc1Jm",
  "EIdfNdxb4fnsE39tEAB1",
  "SLhJQg3VdZI7WdEazpYM",
  "enPZfpGclBAMBXlHv766",
  "kmuUqyzoZLUXn7KeBkuY",
  "pB0wYnYoA5t7xU302lqw",
  "sQfOhaIRbFZ7R8bP1x9f",
  "kiw9hkUW1gcPQwsQSs4e",
  "txtf1EDouKke753vN8SL",
  "ZLI7yULK3cOkcZl6GABN",
  "FvmvwvObRqIHojkEGh5N",
  "mN8UWPJNnmcExNpfrkd2",
  "xNtG3W2oqJs0cJZuTyBc",
  "Zi7dUK1wmV84QNPgB6Hc",
  "w4FDa0ya9UrortMOEDXi",
  "BewlJwjEWiFLWoXrbGMf",
  "K8nDX2f6wjv6bCh5UeZi",
]);

test("Georgia TTS uses eleven_v3 + ka (not multilingual_v2)", () => {
  assert.equal(GEORGIA_TTS_MODEL, "eleven_v3");
  assert.equal(GEORGIA_LANGUAGE_CODE, "ka");
});

test("catalog voice IDs are unique Georgian library voices", () => {
  const ids = Object.values(GEORGIA_VOICE_CATALOG).map((v) => v.voiceId);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) {
    assert.ok(id.length >= 16, `voice id too short: ${id}`);
    assert.equal(FRENCH_SEJOUR_VOICE_IDS.has(id), false, `reuses French voice ${id}`);
  }
});

test("every Hear character maps to a catalog voice and never a French id", () => {
  for (const [character, voiceId] of Object.entries(GEORGIA_CHARACTER_VOICES)) {
    assert.equal(georgiaVoiceIdFor(character), voiceId);
    assert.equal(FRENCH_SEJOUR_VOICE_IDS.has(voiceId), false, `${character} reuses French ${voiceId}`);
    assert.ok(
      Object.values(GEORGIA_VOICE_CATALOG).some((v) => v.voiceId === voiceId),
      `${character} voice not in catalog`,
    );
  }
  assert.equal(georgiaVoiceIdFor("unknown-npc"), GEORGIA_CHARACTER_VOICES.tutor);
});
