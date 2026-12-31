import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEUTSCH_SAVE_KEY,
  emptyDeutschSave,
  parseDeutschInProgress,
  parseDeutschSave,
  playDay,
  preferDeutschSave,
} from "./save";

test("emptyDeutschSave seeds four locked suspects and office rooms", () => {
  const s = emptyDeutschSave();
  assert.equal(s.version, 1);
  assert.equal(s.day, 0);
  assert.equal(s.suspects.length, 4);
  assert.ok(s.unlockedOfficeRooms.includes("dog_bed"));
  assert.ok(s.unlockedPeople.includes("mira"));
  assert.equal(s.mapNavTutorialDone, false);
  assert.equal(DEUTSCH_SAVE_KEY, "deutsch:v1");
});

test("parseDeutschSave defaults mapNavTutorialDone for legacy saves", () => {
  const raw = emptyDeutschSave() as unknown as Record<string, unknown>;
  delete raw.mapNavTutorialDone;
  raw.tutorialDone = true;
  const parsed = parseDeutschSave(raw);
  assert.ok(parsed);
  assert.equal(parsed!.mapNavTutorialDone, false);
});

test("parseDeutschSave rejects wrong version and accepts round-trip", () => {
  assert.equal(parseDeutschSave({ version: 2, day: 0 }), null);
  assert.equal(parseDeutschSave(null), null);
  const raw = emptyDeutschSave();
  raw.day = 2;
  raw.flags = ["clerk_named_steen"];
  raw.tutorialDone = true;
  const parsed = parseDeutschSave(JSON.parse(JSON.stringify(raw)));
  assert.ok(parsed);
  assert.equal(parsed!.day, 2);
  assert.ok(parsed!.flags.includes("clerk_named_steen"));
  assert.equal(playDay(parsed!), 3);
});

test("parseDeutschInProgress keeps mid-conversation resume", () => {
  const snap = parseDeutschInProgress({
    day: 1,
    phase: "conversation",
    placeId: "archive",
    personId: "clerk",
    history: [
      { who: "them", text: "Die Akte ist vollständig." },
      { who: "you", text: "Der Index listet sechs Dokumente." },
    ],
    updatedAt: "2026-12-11T01:00:00.000Z",
  });
  assert.ok(snap);
  assert.equal(snap!.phase, "conversation");
  assert.equal(snap!.history.length, 2);
  assert.equal(parseDeutschInProgress({ day: 0, phase: "hub" }), null);
});

test("parseDeutschInProgress keeps officePlan for map resume", () => {
  const snap = parseDeutschInProgress({
    day: 1,
    phase: "explore",
    placeId: "office",
    officeRoomId: "open_desk",
    officePlan: true,
    history: [],
    updatedAt: "2026-01-01T00:00:00.000Z",
  });
  assert.ok(snap);
  assert.equal(snap!.officePlan, true);
  const room = parseDeutschInProgress({
    day: 1,
    phase: "explore",
    placeId: "office",
    officeRoomId: "konferenz",
    officePlan: false,
    history: [],
    updatedAt: "2026-01-01T00:00:00.000Z",
  });
  assert.equal(room?.officePlan, false);
  assert.equal(room?.officeRoomId, "konferenz");
});

test("parseDeutschInProgress keeps pending leave-review for resume", () => {
  const snap = parseDeutschInProgress({
    day: 1,
    phase: "review",
    placeId: "office",
    personId: "anke",
    history: [
      { who: "you", text: "Wo ist das Archiv?" },
      { who: "them", text: "Karte, Treppe, UG." },
    ],
    pendingReview: {
      storySummary: "Weg zum Archiv.",
      storyUnlocks: ["Ort: Bürgerarchiv"],
      analysis: "Achsen:\nRegister: ok\n«Wo ist das Archiv?» — präziser fragen.",
      tip: "Karte öffnen.",
      ready: true,
    },
    updatedAt: "2026-12-11T13:00:00.000Z",
  });
  assert.ok(snap);
  assert.equal(snap!.phase, "review");
  assert.equal(snap!.pendingReview?.ready, true);
  assert.ok(snap!.pendingReview?.analysis.includes("Achsen"));
});

test("preferDeutschSave keeps richer progress", () => {
  const a = emptyDeutschSave();
  const b = emptyDeutschSave();
  b.day = 1;
  assert.equal(preferDeutschSave(a, b), b);
  a.day = 1;
  a.flags = ["a", "b"];
  assert.equal(preferDeutschSave(a, b).flags.length, 2);
});

test("preferDeutschSave prefers newer inProgress.updatedAt (server vs stale local)", () => {
  const local = emptyDeutschSave();
  const server = emptyDeutschSave();
  local.tutorialDone = true;
  server.tutorialDone = true;
  local.inProgress = {
    day: 1,
    phase: "conversation",
    placeId: "office",
    personId: "jonas",
    history: [{ who: "you", text: "alt" }],
    updatedAt: "2026-12-11T10:00:00.000Z",
  };
  server.inProgress = {
    day: 1,
    phase: "writing",
    placeId: "office",
    history: [
      { who: "you", text: "Hallo" },
      { who: "them", text: "Guten Tag." },
    ],
    draftText: "Mein Entwurf für die Spalte…",
    writingPass: 0,
    updatedAt: "2026-12-11T12:00:00.000Z",
  };
  // Merge order matches useDeutsch: preferDeutschSave(local, server)
  const merged = preferDeutschSave(local, server);
  assert.equal(merged.inProgress?.phase, "writing");
  assert.equal(merged.inProgress?.draftText, "Mein Entwurf für die Spalte…");
  assert.equal(merged.inProgress?.history.length, 2);
});
