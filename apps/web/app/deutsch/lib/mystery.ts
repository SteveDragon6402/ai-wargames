/**
 * Fair-play mystery engine — player finds → deduces → presents/asks.
 * NPCs never auto-solve. Soft hint after 2 failed presents.
 */

import {
  MISSING_INDEX_TITLES,
  PRESENT_RECIPES,
  evidenceById,
  recipeById,
  type PresentRecipe,
} from "../content/clues";
import { strikeSuspect, unlockSuspectBoard } from "../content/suspects";
import type {
  EvidenceId,
  PersonId,
  PresentRecipeId,
  SuspectCandidate,
} from "../types";

export interface PresentAttempt {
  recipeId: PresentRecipeId;
  evidenceIds: EvidenceId[];
  targetId: PersonId;
}

export type PresentOutcome =
  | {
      ok: true;
      recipeId: PresentRecipeId;
      successFlag: string;
      successNoteDe: string;
      flagsToAdd: string[];
      unlockPlaces?: string[];
      unlockPeople?: string[];
      suspectUpdate?: { strikeId: SuspectCandidate["id"]; noteDe: string };
      unlockSuspectBoard?: boolean;
    }
  | {
      ok: false;
      reason: "wrong_items" | "wrong_target" | "day_locked" | "missing_flag" | "already_done" | "unknown_recipe";
      messageDe: string;
      softHintDe?: string;
    };

const LEYLA_TITLE_PATTERNS = [
  /bodenbelastung/i,
  /mieterschutz/i,
  /kurzvermerk\s+boden/i,
  /vermerk\s+mieterschutz/i,
];

export function hasFlag(flags: string[], flag: string): boolean {
  return flags.includes(flag);
}

export function addFlags(flags: string[], ...more: string[]): string[] {
  const set = new Set(flags);
  for (const f of more) set.add(f);
  return [...set];
}

export function ownedEvidence(flags: string[]): EvidenceId[] {
  const owned: EvidenceId[] = [];
  for (const id of [
    "index_6",
    "file_4",
    "reclass_sheet",
    "steen_sig",
    "hafenlicht_rueckzug",
    "rundbrief_wohn",
    "elster_shortlist",
    "library_berger_rheinaue",
    "library_sister_notice",
    "tenant_memo_notes",
    "soil_retest",
  ] as EvidenceId[]) {
    const item = evidenceById(id);
    if (item && hasFlag(flags, item.findFlag)) owned.push(id);
  }
  return owned;
}

export function canFindEvidence(flags: string[], day: number, evidenceId: EvidenceId): boolean {
  const item = evidenceById(evidenceId);
  if (!item) return false;
  if (day < item.findDayMin) return false;
  if (hasFlag(flags, item.findFlag)) return false;
  // Gate some finds on prior progress
  if (evidenceId === "hafenlicht_rueckzug" && !hasFlag(flags, "steen_interviewed") && !hasFlag(flags, "suspect_board_open")) {
    // Allow find after board opens OR steen talk — board opens with steen
    return hasFlag(flags, "clerk_named_steen");
  }
  if (evidenceId === "rundbrief_wohn" && day < 3) return false;
  if (evidenceId === "elster_shortlist" && !hasFlag(flags, "talked_elster_src") && !hasFlag(flags, "unlock_elster_src")) {
    return false;
  }
  if (
    (evidenceId === "library_berger_rheinaue" || evidenceId === "library_sister_notice") &&
    day < 5
  ) {
    return false;
  }
  return true;
}

export function findEvidence(flags: string[], day: number, evidenceId: EvidenceId): string[] | null {
  if (!canFindEvidence(flags, day, evidenceId)) return null;
  const item = evidenceById(evidenceId);
  if (!item) return null;
  const next = addFlags(flags, item.findFlag);
  // Index flip also yields file pages + reclass + steen sig when flipping archive
  if (evidenceId === "index_6") {
    return addFlags(next, "found_file_4", "found_reclass_sheet", "found_steen_sig", "archive_flipped");
  }
  if (evidenceId === "file_4") {
    return addFlags(next, "found_index_6", "found_reclass_sheet", "found_steen_sig", "archive_flipped");
  }
  return next;
}

/** Notice missing titles on re-read (D3 bury-in-list payoff). */
export function noticeMissingTitles(flags: string[], day: number): string[] | null {
  if (day < 3) return null;
  if (!hasFlag(flags, "found_index_6") && !hasFlag(flags, "archive_flipped")) return null;
  if (hasFlag(flags, "missing_titles_noticed")) return null;
  return addFlags(flags, "missing_titles_noticed");
}

export function missingTitlesList(): readonly string[] {
  return MISSING_INDEX_TITLES;
}

/** Leyla ask-gate: only titled asks unlock memos path. */
export function evaluateLeylaAsk(
  flags: string[],
  day: number,
  playerText: string,
): { ok: true; flags: string[]; replyHintDe: string } | { ok: false; softHintDe?: string; replyHintDe: string } {
  if (day < 3) {
    return { ok: false, replyHintDe: "Leyla ist heute nicht erreichbar." };
  }
  if (!hasFlag(flags, "missing_titles_noticed")) {
    return {
      ok: false,
      softHintDe: "Vielleicht lohnt sich nochmal der Blick in den Archiv-Index — die Titelzeilen.",
      replyHintDe: "Formell, ausweichend. Amtsdeutsch.",
    };
  }
  const hits = LEYLA_TITLE_PATTERNS.filter((re) => re.test(playerText)).length;
  if (hits < 1) {
    return {
      ok: false,
      softHintDe: "Frag nach den konkreten Vermerken aus dem Index — Bodenbelastung und Mieterschutz.",
      replyHintDe: "Sie weicht aus: „Dazu kann ich so pauschal nichts sagen.“",
    };
  }
  if (hasFlag(flags, "leyla_memos_path")) {
    return {
      ok: true,
      flags,
      replyHintDe: "Sie bestätigt erneut: existierten, gemeldet, ignoriert, weg — ohne Fotokopien.",
    };
  }
  return {
    ok: true,
    flags: addFlags(flags, "leyla_memos_path", "unlock_tenants", "unlock_boden"),
    replyHintDe:
      "Ja — die Vermerke gab es. Sie hat gemeldet. Ignoriert. Verschwunden. Sie fühlt sich verrückt. Jemand sollte handeln. Keine Fotokopien.",
  };
}

function recipeMatches(recipe: PresentRecipe, attempt: PresentAttempt): boolean {
  if (attempt.recipeId !== recipe.id) return false;
  if (!recipe.targets.includes(attempt.targetId)) return false;
  const need = new Set(recipe.requiredEvidence);
  const got = new Set(attempt.evidenceIds);
  for (const id of need) {
    if (!got.has(id)) return false;
  }
  return true;
}

export function evaluatePresent(
  flags: string[],
  day: number,
  attempt: PresentAttempt,
  failCounts: Record<string, number>,
): { outcome: PresentOutcome; failCounts: Record<string, number> } {
  const recipe = recipeById(attempt.recipeId);
  if (!recipe) {
    return {
      outcome: { ok: false, reason: "unknown_recipe", messageDe: "Unbekanntes Vorlegen." },
      failCounts,
    };
  }

  if (hasFlag(flags, recipe.successFlag)) {
    return {
      outcome: {
        ok: false,
        reason: "already_done",
        messageDe: "Das hast du schon erfolgreich vorgelegt.",
      },
      failCounts,
    };
  }

  if (day < recipe.dayMin) {
    return {
      outcome: {
        ok: false,
        reason: "day_locked",
        messageDe: "Dafür ist es noch zu früh.",
        softHintDe: recipe.softHintDe,
      },
      failCounts,
    };
  }

  if (recipe.requireFlag && !hasFlag(flags, recipe.requireFlag)) {
    const nextFails = { ...failCounts, [recipe.id]: (failCounts[recipe.id] ?? 0) + 1 };
    const fails = nextFails[recipe.id] ?? 0;
    return {
      outcome: {
        ok: false,
        reason: "missing_flag",
        messageDe: "Noch fehlt ein Zwischenschritt.",
        softHintDe: fails >= 2 ? recipe.softHintDe : undefined,
      },
      failCounts: nextFails,
    };
  }

  // Must own the evidence
  const owned = new Set(ownedEvidence(flags));
  for (const id of attempt.evidenceIds) {
    if (!owned.has(id)) {
      const nextFails = { ...failCounts, [recipe.id]: (failCounts[recipe.id] ?? 0) + 1 };
      const fails = nextFails[recipe.id] ?? 0;
      return {
        outcome: {
          ok: false,
          reason: "wrong_items",
          messageDe: "Du hast diesen Beleg noch nicht.",
          softHintDe: fails >= 2 ? recipe.softHintDe : undefined,
        },
        failCounts: nextFails,
      };
    }
  }

  if (!recipe.targets.includes(attempt.targetId)) {
    const nextFails = { ...failCounts, [recipe.id]: (failCounts[recipe.id] ?? 0) + 1 };
    const fails = nextFails[recipe.id] ?? 0;
    return {
      outcome: {
        ok: false,
        reason: "wrong_target",
        messageDe: "Falsche Person für dieses Vorlegen.",
        softHintDe: fails >= 2 ? recipe.softHintDe : undefined,
      },
      failCounts: nextFails,
    };
  }

  if (!recipeMatches(recipe, attempt)) {
    const nextFails = { ...failCounts, [recipe.id]: (failCounts[recipe.id] ?? 0) + 1 };
    const fails = nextFails[recipe.id] ?? 0;
    return {
      outcome: {
        ok: false,
        reason: "wrong_items",
        messageDe: "Das reicht noch nicht — oder die Kombination stimmt nicht.",
        softHintDe: fails >= 2 ? recipe.softHintDe : undefined,
      },
      failCounts: nextFails,
    };
  }

  // Success — never auto-solve; only this present path
  const flagsToAdd = [recipe.successFlag];
  let unlockPlaces: string[] | undefined;
  let unlockPeople: string[] | undefined;
  let suspectUpdate: { strikeId: SuspectCandidate["id"]; noteDe: string } | undefined;
  let unlockBoard = false;

  switch (recipe.id) {
    case "present_index_mismatch":
      flagsToAdd.push("unlock_steen", "unlock_interview");
      unlockPeople = ["steen"];
      unlockPlaces = ["interview_booth"];
      break;
    case "present_hafenlicht_out":
      suspectUpdate = {
        strikeId: "cand_kultur",
        noteDe: "Rückzugsmitteilung März — Engagement eingestellt.",
      };
      break;
    case "present_wohngen_mismatch":
      suspectUpdate = {
        strikeId: "cand_wohn",
        noteDe: "Rundbrief: nur Wohnwidmung; Halle = Gewerbe-Pfad.",
      };
      break;
    case "present_elster_own_doc":
      suspectUpdate = {
        strikeId: "cand_logistik",
        noteDe: "Elsters eigene Shortlist: Hafenhalle nicht weiterverfolgt.",
      };
      break;
    case "present_steen_family_link":
      flagsToAdd.push("steen_kinship_unlock", "unlock_dorn");
      suspectUpdate = {
        strikeId: "cand_rheinaue",
        noteDe: "Bibliothek: Berger = Rheinaue-GF und Steens Schwester.",
      };
      break;
  }

  return {
    outcome: {
      ok: true,
      recipeId: recipe.id,
      successFlag: recipe.successFlag,
      successNoteDe: recipe.successNoteDe,
      flagsToAdd,
      unlockPlaces,
      unlockPeople,
      suspectUpdate,
      unlockSuspectBoard: unlockBoard,
    },
    failCounts,
  };
}

/** Open four candidates after Steen dismissal (D2). */
export function openSuspectBoardAfterSteen(
  flags: string[],
  suspects: SuspectCandidate[],
): { flags: string[]; suspects: SuspectCandidate[] } {
  if (hasFlag(flags, "suspect_board_open")) {
    return { flags, suspects };
  }
  return {
    flags: addFlags(flags, "suspect_board_open", "steen_interviewed"),
    suspects: unlockSuspectBoard(suspects),
  };
}

export function applyPresentSuccess(
  flags: string[],
  suspects: SuspectCandidate[],
  day: number,
  outcome: Extract<PresentOutcome, { ok: true }>,
): { flags: string[]; suspects: SuspectCandidate[] } {
  let nextFlags = addFlags(flags, ...outcome.flagsToAdd);
  let nextSuspects = suspects;
  if (outcome.suspectUpdate) {
    nextSuspects = strikeSuspect(
      nextSuspects,
      outcome.suspectUpdate.strikeId,
      day,
      outcome.suspectUpdate.noteDe,
    );
  }
  return { flags: nextFlags, suspects: nextSuspects };
}

/** Anke catch-up: partial summary if no archive by Tue — never names Rheinaue. */
export function ankeCatchupSummary(flags: string[], day: number): string | null {
  if (day < 2) return null;
  if (hasFlag(flags, "clerk_named_steen") || hasFlag(flags, "anke_catchup")) return null;
  if (hasFlag(flags, "archive_flipped")) return null;
  return "Anke (Teil-Summary): Es gibt Gerüchte, dass die öffentliche Hafenhalle-Akte unvollständig wirkt — Index und Inhalt sollen nicht zusammenpassen. Selbst hin: Karte → Treppe → UG Lesesaal. Sie nennt keinen Käufer.";
}

export function applyAnkeCatchup(flags: string[]): string[] {
  return addFlags(flags, "anke_catchup", "unlock_archive");
}

/**
 * Flags that are writing/publish *outcomes*, not investigation preconditions.
 * Must not gate „Zum Schreiben“ or players hard-lock on D6/D7.
 */
const WRITING_OUTCOME_FLAGS = new Set([
  "mira_greenlight",
  "published_story",
]);

/** Soft investigation-enough check for a day (excludes wrote_* and writing outcomes). */
export function investigationEnough(flags: string[], requiredFlags: string[], writingFlag: string): boolean {
  const mysteryRequired = requiredFlags.filter(
    (f) => f !== writingFlag && !f.startsWith("wrote_") && !WRITING_OUTCOME_FLAGS.has(f),
  );
  return mysteryRequired.every((f) => hasFlag(flags, f));
}

/** Day-advance unlocks for city places / people (café, Amt, library). Pure — safe to re-run. */
export function applyPlayDayUnlocks(
  flags: string[],
  unlockedPlaces: string[],
  unlockedPeople: string[],
  playDay: number,
): { flags: string[]; unlockedPlaces: string[]; unlockedPeople: string[] } {
  let nextFlags = flags;
  let places = [...unlockedPlaces];
  let people = [...unlockedPeople];

  if (playDay >= 2) {
    people = [...new Set([...people, "greta"])];
  }
  if (playDay >= 3) {
    nextFlags = addFlags(nextFlags, "unlock_leyla", "unlock_cafe");
    places = [...new Set([...places, "cafe"])];
    people = [...new Set([...people, "leyla"])];
  }
  if (playDay >= 4) {
    nextFlags = addFlags(nextFlags, "unlock_amt_phone");
    places = [...new Set([...places, "amt_phone"])];
  }
  if (playDay >= 5) {
    nextFlags = addFlags(nextFlags, "unlock_library");
    places = [...new Set([...places, "library"])];
    people = [...new Set([...people, "bibli"])];
  }
  return { flags: nextFlags, unlockedPlaces: places, unlockedPeople: people };
}

export function allPresentRecipes(): PresentRecipe[] {
  return PRESENT_RECIPES;
}

/** Guard: Anke dialogue must never inject Rheinaue early. */
export function ankeMayNameRheinaue(flags: string[]): boolean {
  return hasFlag(flags, "confirm_rheinaue") || hasFlag(flags, "steen_kinship_unlock");
}

/** Guard: no auto-solve helpers. */
export function wouldAutoSolve(_flags: string[]): boolean {
  return false;
}
