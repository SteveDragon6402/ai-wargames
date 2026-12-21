import assert from "node:assert/strict";
import { test } from "node:test";
import { parseDeutschSave } from "@/app/deutsch/lib/save";
import { emptyGeorgiaSave } from "@/app/georgia/lib/save";
import { emptyStaySave, parseStaySave, preferStaySave, AUFENTHALT_SAVE_KEY, ESPANOL_SAVE_KEY } from "./save";

test("stay save keys are isolated from french, georgia, and deutsch", () => {
  assert.equal(ESPANOL_SAVE_KEY, "espanol:v1");
  assert.equal(AUFENTHALT_SAVE_KEY, "aufenthalt:v1");
  assert.notEqual(ESPANOL_SAVE_KEY, AUFENTHALT_SAVE_KEY);
  assert.notEqual(ESPANOL_SAVE_KEY, "sejour:v2");
  assert.notEqual(AUFENTHALT_SAVE_KEY, "deutsch:v1");
});

test("empty stay save round-trips through parseStaySave", () => {
  const es = emptyStaySave("espanol", "cafe");
  const parsed = parseStaySave(es, "espanol");
  assert.ok(parsed);
  assert.equal(parsed!.track, "espanol");
  assert.equal(parsed!.day, 0);
  assert.deepEqual(parsed!.unlocked, ["cafe"]);
  assert.equal(parseStaySave(es, "aufenthalt"), null);
});

test("parseStaySave rejects french, georgia, and deutsch payloads", () => {
  const french = {
    version: 2,
    day: 3,
    cooked: ["soupe"],
    phrases: [{ fr: "bonjour", en: "hello" }],
  };
  const georgia = emptyGeorgiaSave();
  const deutsch = {
    version: 1,
    day: 1,
    flags: ["office"],
    unlockedPlaces: ["office"],
  };
  assert.equal(parseStaySave(french, "espanol"), null);
  assert.equal(parseStaySave(georgia, "espanol"), null);
  assert.equal(parseStaySave(deutsch, "aufenthalt"), null);
  assert.ok(parseDeutschSave(deutsch));
});

test("preferStaySave does not mix Spanish and German stays", () => {
  const es = emptyStaySave("espanol", "cafe");
  const de = { ...emptyStaySave("aufenthalt", "baeckerei"), day: 4 };
  const picked = preferStaySave(es, de);
  assert.equal(picked?.track, "espanol");
});

test("in-progress village history round-trips", () => {
  const raw = {
    ...emptyStaySave("aufenthalt", "baeckerei"),
    inProgress: {
      day: 1,
      phase: "village_place",
      placeId: "baeckerei",
      history: [
        { who: "them", text: "Guten Morgen!" },
        { who: "you", text: "Guten Morgen, ein Brötchen bitte" },
      ],
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
  };
  const parsed = parseStaySave(raw, "aufenthalt");
  assert.ok(parsed?.inProgress);
  assert.equal(parsed!.inProgress!.phase, "village_place");
  assert.equal(parsed!.inProgress!.history.length, 2);
});
