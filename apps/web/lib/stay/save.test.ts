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

test("stay save round-trips formProfile for intercambio / Stammtisch fiches", () => {
  const raw = {
    ...emptyStaySave("espanol", "cafe"),
    formProfile: { nom: "García", prenom: "Ana", nationalite: "irlandesa", loisirs: "fútbol" },
  };
  const parsed = parseStaySave(raw, "espanol");
  assert.equal(parsed?.formProfile.nom, "García");
  assert.equal(parsed?.formProfile.prenom, "Ana");
});

test("parseStaySave keeps hello address and walk village phase, rejects French address tokens", () => {
  const hello = parseStaySave({ ...emptyStaySave("espanol", "cafe"), address: "hello" }, "espanol");
  assert.equal(hello?.address, "hello");
  const formal = parseStaySave({ ...emptyStaySave("aufenthalt", "baeckerei"), address: "formal" }, "aufenthalt");
  assert.equal(formal?.address, "formal");
  const frenchAddress = parseStaySave({ ...emptyStaySave("espanol", "cafe"), address: "monsieur" }, "espanol");
  assert.equal(frenchAddress, null);
  const walking = parseStaySave(
    {
      ...emptyStaySave("aufenthalt", "baeckerei"),
      inProgress: {
        day: 1,
        phase: "village_place",
        villagePhase: "walk",
        placeId: "baeckerei",
        history: [],
        updatedAt: "2026-01-01T00:00:00.000Z",
      },
    },
    "aufenthalt",
  );
  assert.equal(walking?.inProgress?.villagePhase, "walk");
});

test("stay save round-trips 0–4 skills, skipped lessons and errors", () => {
  const raw = {
    ...emptyStaySave("espanol", "cafe"),
    assessments: [{ scene: "host", day: 1, ratings: { intro: 4, listening: 3 } }],
    lessonsSkipped: ["es_d1_saludos_ser"],
    errors: [{ id: "e1", topic: "ser", said: "yo es Ana", correct: "yo soy Ana", day: 1 }],
    gaps: [{ id: "es_d2_estar", note: "estar vs ser" }],
  };
  const parsed = parseStaySave(raw, "espanol");
  assert.ok(parsed);
  assert.equal(parsed!.assessments[0].ratings.intro, 4);
  assert.equal(parsed!.lessonsSkipped[0], "es_d1_saludos_ser");
  assert.equal(parsed!.errors[0].correct, "yo soy Ana");
  assert.equal(parsed!.gaps[0].id, "es_d2_estar");
});
