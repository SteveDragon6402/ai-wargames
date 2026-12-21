import assert from "node:assert/strict";
import { test } from "node:test";
import { ESPANOL_CHARACTER_VOICES } from "@/app/espanol/lib/voices";
import { GEORGIA_CHARACTER_VOICES } from "@/app/georgia/lib/voices";
import {
  AUFENTHALT_CHARACTER_VOICES,
  AUFENTHALT_LANGUAGE_CODE,
  AUFENTHALT_TTS_MODEL,
  AUFENTHALT_VOICE_CATALOG,
  aufenthaltVoiceIdFor,
} from "./voices";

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

test("Der Aufenthalt TTS uses eleven_v3 + de", () => {
  assert.equal(AUFENTHALT_TTS_MODEL, "eleven_v3");
  assert.equal(AUFENTHALT_LANGUAGE_CODE, "de");
});

test("German stay voices are disjoint from French, Georgian, and La Estancia", () => {
  const ids = Object.values(AUFENTHALT_VOICE_CATALOG).map((v) => v.voiceId);
  assert.equal(new Set(ids).size, ids.length);
  const georgia = new Set(Object.values(GEORGIA_CHARACTER_VOICES));
  const espanol = new Set(Object.values(ESPANOL_CHARACTER_VOICES));
  for (const [character, voiceId] of Object.entries(AUFENTHALT_CHARACTER_VOICES)) {
    assert.equal(aufenthaltVoiceIdFor(character), voiceId);
    assert.equal(FRENCH_SEJOUR_VOICE_IDS.has(voiceId), false, `${character} reuses French ${voiceId}`);
    assert.equal(georgia.has(voiceId), false, `${character} reuses Georgian ${voiceId}`);
    assert.equal(espanol.has(voiceId), false, `${character} reuses Spanish stay ${voiceId}`);
  }
});
