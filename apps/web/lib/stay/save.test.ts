import assert from "node:assert/strict";
import { test } from "node:test";
import { parseDeutschSave } from "@/app/deutsch/lib/save";
import { emptyGeorgiaSave } from "@/app/georgia/lib/save";
import { emptyStaySave, mergeStaySaves, parseStaySave, preferStaySave, AUFENTHALT_SAVE_KEY, ESPANOL_SAVE_KEY } from "./save";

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

test("old stay saves without lesson indexes still parse", () => {
  const raw = {
    ...emptyStaySave("espanol", "cafe"),
    inProgress: {
      day: 1,
      phase: "village_place",
      placeId: "cafe",
      history: [{ who: "them", text: "Hola" }],
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
  };
  const parsed = parseStaySave(raw, "espanol");
  assert.ok(parsed?.inProgress);
  assert.equal(parsed!.inProgress!.cardIdx, undefined);
  assert.equal(parsed!.inProgress!.history.length, 1);
});

test("in-progress lesson indexes and exam answers round-trip", () => {
  const raw = {
    ...emptyStaySave("aufenthalt", "baeckerei"),
    inProgress: {
      day: 1,
      phase: "words",
      placeId: null,
      history: [],
      cardIdx: 4,
      quizIdx: 1,
      vocabStage: "flashcards",
      grammarStep: "practice",
      grammarExIdx: 2,
      examAnswers: { de_w1_l1: "Brötchen" },
      examKind: "w1",
      counter: [{ id: "kaffee", qty: 2 }],
      paidCents: 250,
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
  };
  const parsed = parseStaySave(raw, "aufenthalt");
  assert.equal(parsed?.inProgress?.phase, "words");
  assert.equal(parsed!.inProgress!.cardIdx, 4);
  assert.equal(parsed!.inProgress!.grammarExIdx, 2);
  assert.equal(parsed!.inProgress!.examAnswers?.de_w1_l1, "Brötchen");
  assert.equal(parsed!.inProgress!.counter?.[0]?.id, "kaffee");
});

test("mergeStaySaves keeps later conversation when a stale persist omits inProgress", () => {
  const base = {
    ...emptyStaySave("espanol", "cafe"),
    inProgress: {
      day: 1,
      phase: "village_place" as const,
      villagePhase: "morning" as const,
      placeId: "host",
      history: [
        { who: "them" as const, text: "Hola" },
        { who: "you" as const, text: "Hola, soy Ana" },
        { who: "them" as const, text: "Encantada" },
      ],
      updatedAt: "2026-01-01T00:01:00.000Z",
    },
  };
  const stale = {
    ...emptyStaySave("espanol", "cafe"),
    address: "hello" as const,
    inProgress: null,
  };
  const merged = mergeStaySaves(base, stale);
  assert.equal(merged.address, "hello");
  assert.equal(merged.inProgress?.history.length, 3);
  assert.equal(merged.inProgress?.history[1]?.text, "Hola, soy Ana");
});

test("mergeStaySaves does not un-place or drop day stamps from a stale persist", () => {
  const base = {
    ...emptyStaySave("espanol", "cafe"),
    placed: true,
    placementDay: 1,
    day: 0,
    days: {
      "1": {
        vocabIntroDoneAt: "2026-01-01T00:01:00.000Z",
        hostDoneAt: "2026-01-01T00:02:00.000Z",
        grammarDoneAt: null,
        villageDoneAt: null,
        vocabDoneAt: null,
        examDoneAt: null,
        completedAt: null,
      },
    },
    inProgress: {
      day: 1,
      phase: "grammar" as const,
      placeId: null,
      history: [],
      grammarStep: "practice" as const,
      grammarExIdx: 1,
      updatedAt: "2026-01-01T00:03:00.000Z",
    },
  };
  const stale = {
    ...emptyStaySave("espanol", "cafe"),
    placed: false,
    inProgress: {
      day: 1,
      phase: "words" as const,
      placeId: null,
      history: [],
      cardIdx: 2,
      updatedAt: "2026-01-01T00:00:30.000Z",
    },
  };
  const merged = mergeStaySaves(base, stale);
  assert.equal(merged.placed, true);
  assert.equal(merged.days["1"]?.vocabIntroDoneAt, "2026-01-01T00:01:00.000Z");
  assert.equal(merged.days["1"]?.hostDoneAt, "2026-01-01T00:02:00.000Z");
  assert.equal(merged.inProgress?.phase, "grammar");
  assert.equal(merged.inProgress?.grammarExIdx, 1);
});

test("mergeStaySaves drops inProgress once that stage is marked done", () => {
  const base = {
    ...emptyStaySave("espanol", "cafe"),
    inProgress: {
      day: 1,
      phase: "words" as const,
      placeId: null,
      history: [],
      cardIdx: 3,
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
  };
  const done = {
    ...emptyStaySave("espanol", "cafe"),
    days: {
      "1": {
        vocabIntroDoneAt: "2026-01-01T00:02:00.000Z",
        grammarDoneAt: null,
        villageDoneAt: null,
        vocabDoneAt: null,
        examDoneAt: null,
        completedAt: null,
        hostDoneAt: null,
      },
    },
    inProgress: null,
  };
  const merged = mergeStaySaves(base, done);
  assert.equal(merged.inProgress, null);
});

test("mergeStaySaves prefers the next stage over a completed shop snapshot", () => {
  const grocer = {
    ...emptyStaySave("aufenthalt", "baeckerei"),
    inProgress: {
      day: 1,
      phase: "village_place" as const,
      villagePhase: "grocer" as const,
      placeId: "laden",
      history: [{ who: "you" as const, text: "Wurst, bitte." }],
      counter: [{ id: "wurst", qty: 1 }],
      updatedAt: "2026-01-01T00:04:00.000Z",
    },
  };
  const cards = {
    ...emptyStaySave("aufenthalt", "baeckerei"),
    days: {
      "1": {
        vocabIntroDoneAt: "2026-01-01T00:01:00.000Z",
        hostDoneAt: "2026-01-01T00:02:00.000Z",
        grammarDoneAt: "2026-01-01T00:03:00.000Z",
        villageDoneAt: "2026-01-01T00:04:00.000Z",
        vocabDoneAt: null,
        examDoneAt: null,
        completedAt: null,
      },
    },
    inProgress: {
      day: 1,
      phase: "vocab" as const,
      placeId: null,
      history: [],
      cardIdx: 2,
      vocabStage: "flashcards" as const,
      updatedAt: "2026-01-01T00:04:00.000Z",
    },
  };
  const merged = mergeStaySaves(grocer, cards);
  assert.equal(merged.inProgress?.phase, "vocab");
  assert.equal(merged.inProgress?.cardIdx, 2);
});
