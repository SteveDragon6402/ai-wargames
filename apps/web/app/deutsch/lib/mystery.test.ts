import assert from "node:assert/strict";
import { test } from "node:test";
import { SUSPECT_SEED } from "../content/suspects";
import {
  ankeCatchupSummary,
  ankeMayNameRheinaue,
  applyAnkeCatchup,
  applyPlayDayUnlocks,
  applyPresentSuccess,
  evaluateLeylaAsk,
  evaluatePresent,
  findEvidence,
  investigationEnough,
  noticeMissingTitles,
  openSuspectBoardAfterSteen,
  ownedEvidence,
  wouldAutoSolve,
} from "./mystery";

function freshSuspects() {
  return SUSPECT_SEED.map((s) => ({ ...s }));
}

test("D1 clue chain: flip archive → present 6vs4 → clerk names Steen", () => {
  let flags: string[] = [];
  const found = findEvidence(flags, 1, "index_6");
  assert.ok(found);
  flags = found!;
  assert.ok(flags.includes("found_index_6"));
  assert.ok(flags.includes("found_file_4"));
  assert.ok(flags.includes("found_reclass_sheet"));
  assert.ok(ownedEvidence(flags).includes("index_6"));
  assert.ok(ownedEvidence(flags).includes("file_4"));

  const { outcome, failCounts } = evaluatePresent(
    flags,
    1,
    { recipeId: "present_index_mismatch", evidenceIds: ["index_6", "file_4"], targetId: "clerk" },
    {},
  );
  assert.equal(outcome.ok, true);
  if (outcome.ok) {
    const applied = applyPresentSuccess(flags, freshSuspects(), 1, outcome);
    assert.ok(applied.flags.includes("clerk_named_steen"));
    assert.ok(applied.flags.includes("unlock_steen"));
  }
  assert.deepEqual(failCounts, {});
});

test("D1 present to wrong target fails; soft hint after 2 failures; never auto-solve", () => {
  let flags = findEvidence([], 1, "index_6")!;
  let fails: Record<string, number> = {};
  let r = evaluatePresent(
    flags,
    1,
    { recipeId: "present_index_mismatch", evidenceIds: ["index_6", "file_4"], targetId: "mira" },
    fails,
  );
  assert.equal(r.outcome.ok, false);
  fails = r.failCounts;
  r = evaluatePresent(
    flags,
    1,
    { recipeId: "present_index_mismatch", evidenceIds: ["index_6", "file_4"], targetId: "mira" },
    fails,
  );
  assert.equal(r.outcome.ok, false);
  if (!r.outcome.ok) {
    assert.ok(r.outcome.softHintDe);
    assert.match(r.outcome.softHintDe!, /Index|Akte/i);
  }
  assert.equal(wouldAutoSolve(flags), false);
});

test("D2: Steen board opens four suspects; Hafenlicht present eliminates Kultur", () => {
  let flags = ["clerk_named_steen", "found_index_6", "found_file_4"];
  let suspects = freshSuspects();
  const opened = openSuspectBoardAfterSteen(flags, suspects);
  flags = opened.flags;
  suspects = opened.suspects;
  assert.ok(flags.includes("suspect_board_open"));
  assert.equal(suspects.filter((s) => s.status === "open").length, 4);

  flags = findEvidence(flags, 2, "hafenlicht_rueckzug")!;
  const { outcome } = evaluatePresent(
    flags,
    2,
    { recipeId: "present_hafenlicht_out", evidenceIds: ["hafenlicht_rueckzug"], targetId: "anke" },
    {},
  );
  assert.equal(outcome.ok, true);
  if (outcome.ok) {
    const applied = applyPresentSuccess(flags, suspects, 2, outcome);
    const kultur = applied.suspects.find((s) => s.id === "cand_kultur");
    assert.equal(kultur?.status, "eliminated");
    assert.ok(applied.flags.includes("elim_hafenlicht"));
    // Anke must not get Rheinaue named early
    assert.equal(ankeMayNameRheinaue(applied.flags), false);
  }
});

test("D3: missing titles → Leyla ask-gate; vague asks fail; WohnGen elim", () => {
  let flags = [
    "clerk_named_steen",
    "archive_flipped",
    "found_index_6",
    "found_file_4",
    "found_reclass_sheet",
    "elim_hafenlicht",
    "suspect_board_open",
  ];
  assert.equal(noticeMissingTitles(flags, 2), null);
  const noticed = noticeMissingTitles(flags, 3);
  assert.ok(noticed);
  flags = noticed!;

  const vague = evaluateLeylaAsk(flags, 3, "Erzähl mir die Verschwörung.");
  assert.equal(vague.ok, false);

  const titled = evaluateLeylaAsk(
    flags,
    3,
    "Was ist mit dem Kurzvermerk Bodenbelastung und dem Vermerk Mieterschutz passiert?",
  );
  assert.equal(titled.ok, true);
  if (titled.ok) {
    flags = titled.flags;
    assert.ok(flags.includes("leyla_memos_path"));
  }

  flags = findEvidence(flags, 3, "rundbrief_wohn")!;
  let suspects = openSuspectBoardAfterSteen(["suspect_board_open"], freshSuspects()).suspects;
  const { outcome } = evaluatePresent(
    flags,
    3,
    {
      recipeId: "present_wohngen_mismatch",
      evidenceIds: ["rundbrief_wohn", "reclass_sheet"],
      targetId: "anke",
    },
    {},
  );
  assert.equal(outcome.ok, true);
  if (outcome.ok) {
    const applied = applyPresentSuccess(flags, suspects, 3, outcome);
    assert.equal(applied.suspects.find((s) => s.id === "cand_wohn")?.status, "eliminated");
  }
});

test("D4: Elster own doc elim; soil path does not require other-client quotes", () => {
  let flags = [
    "leyla_memos_path",
    "unlock_elster_src",
    "talked_elster_src",
    "elim_hafenlicht",
    "elim_wohngen",
    "suspect_board_open",
  ];
  flags = findEvidence(flags, 4, "elster_shortlist")!;
  flags = findEvidence(flags, 4, "tenant_memo_notes")!;
  flags = findEvidence(flags, 4, "soil_retest")!;
  assert.ok(flags.includes("found_soil_retest"));
  assert.ok(flags.includes("found_tenant_memo"));

  const { outcome } = evaluatePresent(
    flags,
    4,
    { recipeId: "present_elster_own_doc", evidenceIds: ["elster_shortlist"], targetId: "jonas" },
    {},
  );
  assert.equal(outcome.ok, true);
  if (outcome.ok) {
    const applied = applyPresentSuccess(flags, freshSuspects().map((s) => ({ ...s, status: "open" as const })), 4, outcome);
    assert.equal(applied.suspects.find((s) => s.id === "cand_logistik")?.status, "eliminated");
  }
});

test("D5: library family link confirms Rheinaue; no shared-surname gotcha required", () => {
  let flags = ["elim_hafenlicht", "elim_wohngen", "elim_elster", "suspect_board_open", "found_steen_sig"];
  flags = findEvidence(flags, 5, "library_berger_rheinaue")!;
  flags = findEvidence(flags, 5, "library_sister_notice")!;
  assert.ok(flags.includes("found_library_berger"));
  assert.ok(flags.includes("found_library_sister"));

  const { outcome } = evaluatePresent(
    flags,
    5,
    {
      recipeId: "present_steen_family_link",
      evidenceIds: ["library_berger_rheinaue", "library_sister_notice"],
      targetId: "mira",
    },
    {},
  );
  assert.equal(outcome.ok, true);
  if (outcome.ok) {
    const applied = applyPresentSuccess(
      flags,
      freshSuspects().map((s) => ({ ...s, status: "open" as const })),
      5,
      outcome,
    );
    assert.equal(applied.suspects.find((s) => s.id === "cand_rheinaue")?.status, "confirmed");
    assert.ok(applied.flags.includes("confirm_rheinaue"));
    assert.equal(ankeMayNameRheinaue(applied.flags), true);
  }
});

test("Anke catch-up if archive skipped; never names Rheinaue", () => {
  const summary = ankeCatchupSummary([], 2);
  assert.ok(summary);
  assert.doesNotMatch(summary!, /Rheinaue/i);
  const flags = applyAnkeCatchup([]);
  assert.ok(flags.includes("anke_catchup"));
  assert.ok(flags.includes("unlock_archive"));
  assert.equal(ankeMayNameRheinaue(flags), false);
});

test("Leyla without missing_titles_noticed stays closed", () => {
  const r = evaluateLeylaAsk(["found_index_6"], 3, "Was ist mit Bodenbelastung und Mieterschutz?");
  assert.equal(r.ok, false);
});

test("applyPlayDayUnlocks opens café D3, Amt D4, library D5", () => {
  const d2 = applyPlayDayUnlocks([], ["office"], ["mira"], 2);
  assert.ok(d2.unlockedPeople.includes("greta"));
  assert.ok(!d2.unlockedPlaces.includes("cafe"));

  const d3 = applyPlayDayUnlocks(d2.flags, d2.unlockedPlaces, d2.unlockedPeople, 3);
  assert.ok(d3.unlockedPlaces.includes("cafe"));
  assert.ok(d3.unlockedPeople.includes("leyla"));
  assert.ok(d3.flags.includes("unlock_cafe"));

  const d4 = applyPlayDayUnlocks(d3.flags, d3.unlockedPlaces, d3.unlockedPeople, 4);
  assert.ok(d4.unlockedPlaces.includes("amt_phone"));

  const d5 = applyPlayDayUnlocks(d4.flags, d4.unlockedPlaces, d4.unlockedPeople, 5);
  assert.ok(d5.unlockedPlaces.includes("library"));
  assert.ok(d5.unlockedPeople.includes("bibli"));
});

test("investigationEnough ignores mira_greenlight and published_story writing outcomes", () => {
  assert.equal(
    investigationEnough(
      ["confirm_rheinaue"],
      ["confirm_rheinaue", "wrote_day_6_book", "wrote_day_6_draft", "mira_greenlight"],
      "wrote_day_6_book",
    ),
    true,
  );
  assert.equal(
    investigationEnough(
      ["confirm_rheinaue"],
      ["confirm_rheinaue", "wrote_day_7", "published_story"],
      "wrote_day_7",
    ),
    true,
  );
  assert.equal(
    investigationEnough([], ["confirm_rheinaue", "wrote_day_6_book"], "wrote_day_6_book"),
    false,
  );
});
