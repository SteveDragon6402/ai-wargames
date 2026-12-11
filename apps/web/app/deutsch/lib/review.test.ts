import assert from "node:assert/strict";
import { test } from "node:test";
import {
  GENERIC_REVIEW_FALLBACK,
  computeStoryUnlocks,
  localConversationReview,
} from "./review";

test("localConversationReview quotes player and avoids generic one-liner", () => {
  const r = localConversationReview(
    [
      { role: "them", text: "Archiv zuerst. Ich rate keinen Käufer." },
      { role: "you", text: "Wo finde ich die Hafenhalle-Akte denn?" },
      { role: "them", text: "Karte, Treppe, UG — Lesesaal." },
      { role: "you", text: "Okay, ich schau mir den Index an." },
    ],
    "anke",
    1,
  );
  assert.ok(r.analysis.length > 120);
  assert.notEqual(r.analysis, GENERIC_REVIEW_FALLBACK);
  assert.ok(/«/.test(r.analysis));
  assert.ok(/Achsen:/.test(r.analysis));
  assert.ok(/Korrekturen:/.test(r.analysis));
  assert.ok(r.storySummary.includes("Anke"));
  assert.ok(r.corrections.length >= 1);
});

test("computeStoryUnlocks notes archive stairs route and new people", () => {
  const unlocks = computeStoryUnlocks({
    beforeFlags: [],
    afterFlags: ["unlock_archive", "met_anke", "suspect_board_open"],
    beforePeople: ["mira"],
    afterPeople: ["mira", "anke", "clerk"],
    beforePlaces: ["office"],
    afterPlaces: ["office", "archive"],
    personId: "steen",
    notebooksUnlocked: ["Anke Richter"],
  });
  assert.ok(unlocks.some((u) => /Archiv/.test(u) && /Treppe|UG/.test(u)));
  assert.ok(unlocks.some((u) => /clerk|Archiv-Sachbearbeitung|Besucherbuch/i.test(u)));
  assert.ok(unlocks.some((u) => /Verdachtstafel/.test(u)));
});
