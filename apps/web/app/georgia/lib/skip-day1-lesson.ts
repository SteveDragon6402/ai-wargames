/**
 * Per-lesson Skip for Georgia Day 1 only.
 * Each player-facing Day 1 unit can be skipped with confirm; skipped units
 * count as done for forward progress. Whole-day Skip Day 1 stays separate.
 */

import { getGeorgiaDayPlan, planSceneIds } from "../content/plan";
import { vocabForDay } from "../content/vocab";
import {
  addGeorgiaPhrases,
  GEORGIA_PHRASE_CAP,
  type GeorgiaInProgress,
  type GeorgiaResumePhase,
  type GeorgiaSave,
} from "./save";
import { applySkipDay1 } from "./skip-day1";

/** Day 1 units the player sees and can skip individually. */
export const DAY1_SKIPPABLE_STEPS = [
  "tutorial",
  "open",
  "lesson",
  "roleplay",
  "review",
  "flashcards",
  "reading",
] as const;

export type Day1SkippableStep = (typeof DAY1_SKIPPABLE_STEPS)[number];

export function isDay1SkippableStep(phase: string): phase is Day1SkippableStep {
  return (DAY1_SKIPPABLE_STEPS as readonly string[]).includes(phase);
}

/** True when per-lesson Skip should show (Day 1 only, Day 1 not already finished). */
export function canSkipDay1Lesson(
  save: GeorgiaSave,
  activeDay: number | null,
  phase: string,
): boolean {
  if (save.day >= 1) return false;
  if (activeDay != null && activeDay !== 1) return false;
  return isDay1SkippableStep(phase);
}

export type SkipDay1LessonResult =
  | {
      kind: "advance";
      save: GeorgiaSave;
      nextPhase: GeorgiaResumePhase;
      /** UI overrides when entering the next phase. */
      overrides?: Partial<{
        history: GeorgiaInProgress["history"];
        roleplayGoalsDone: string[];
        roleplayPhrases: GeorgiaInProgress["roleplayPhrases"];
        reviewLines: GeorgiaInProgress["reviewLines"];
        afterReview: GeorgiaInProgress["afterReview"];
        goalsDone: string[];
      }>;
    }
  | {
      kind: "complete";
      save: GeorgiaSave;
    };

function emptyProgressOverrides() {
  return {
    history: [] as GeorgiaInProgress["history"],
    roleplayGoalsDone: [] as string[],
    roleplayPhrases: [] as GeorgiaInProgress["roleplayPhrases"],
  };
}

function creditLesson(curr: GeorgiaSave): GeorgiaSave {
  const plan = getGeorgiaDayPlan(1);
  return {
    ...curr,
    lessonsDone: Array.from(new Set([...curr.lessonsDone, plan.lessonId])),
  };
}

function creditScenario(curr: GeorgiaSave): GeorgiaSave {
  const plan = getGeorgiaDayPlan(1);
  const scenes = planSceneIds(plan);
  return {
    ...curr,
    scenariosDone: Array.from(new Set([...curr.scenariosDone, ...scenes])),
  };
}

function withInProgress(
  curr: GeorgiaSave,
  nextPhase: GeorgiaResumePhase,
  extra?: Partial<Omit<GeorgiaInProgress, "updatedAt">>,
): GeorgiaSave {
  const base = curr.inProgress;
  const inProgress: GeorgiaInProgress = {
    day: 1,
    phase: nextPhase,
    sceneIndex: base?.sceneIndex ?? 0,
    afterReview: extra?.afterReview ?? base?.afterReview ?? "flashcards",
    history: extra?.history ?? [],
    roleplayGoalsDone: extra?.roleplayGoalsDone ?? [],
    roleplayPhrases: extra?.roleplayPhrases ?? [],
    goalsDone: extra?.goalsDone ?? base?.goalsDone ?? [],
    misses: extra?.misses ?? base?.misses ?? [],
    reviewLines: extra?.reviewLines ?? [],
    reviewPhrases: extra?.reviewPhrases ?? base?.reviewPhrases ?? [],
    checkpointScore: extra?.checkpointScore ?? base?.checkpointScore ?? null,
    updatedAt: new Date().toISOString(),
  };
  return { ...curr, inProgress };
}

/**
 * Apply a single Day 1 lesson skip: credit the unit, advance to the next
 * phase (or finish Day 1 when skipping reading). Idempotent credits via Set.
 */
export function applySkipDay1Lesson(
  curr: GeorgiaSave,
  step: Day1SkippableStep,
): SkipDay1LessonResult {
  // Already past Day 1 — nothing to skip.
  if (curr.day >= 1) {
    return { kind: "complete", save: applySkipDay1(curr) };
  }

  switch (step) {
    case "tutorial": {
      const save = withInProgress({ ...curr, tutorialDone: true }, "open", emptyProgressOverrides());
      return { kind: "advance", save, nextPhase: "open", overrides: emptyProgressOverrides() };
    }
    case "open": {
      const save = withInProgress(curr, "lesson", emptyProgressOverrides());
      return { kind: "advance", save, nextPhase: "lesson", overrides: emptyProgressOverrides() };
    }
    case "lesson": {
      const credited = creditLesson(curr);
      const save = withInProgress(credited, "roleplay", emptyProgressOverrides());
      return { kind: "advance", save, nextPhase: "roleplay", overrides: emptyProgressOverrides() };
    }
    case "roleplay": {
      // Skip conversation → review. Keep any lines already played; otherwise a skip placeholder.
      const credited = creditScenario(curr);
      const history = curr.inProgress?.history ?? [];
      const reviewLines: GeorgiaInProgress["reviewLines"] = history.length
        ? history.map((turn) => ({
            role: turn.who === "you" ? ("you" as const) : ("them" as const),
            text: turn.text,
            pointed: turn.pointed,
          }))
        : [{ role: "them", text: "(Skipped — no lines recorded.)" }];
      const plan = getGeorgiaDayPlan(1);
      const sceneId = planSceneIds(plan)[0];
      const scopedFromRoleplay = (curr.inProgress?.roleplayGoalsDone ?? []).map((id) =>
        sceneId ? `${sceneId}:${id}` : id,
      );
      const goalsDone = Array.from(
        new Set([...(curr.inProgress?.goalsDone ?? []), ...scopedFromRoleplay]),
      );
      const overrides = {
        history,
        roleplayGoalsDone: curr.inProgress?.roleplayGoalsDone ?? [],
        roleplayPhrases: curr.inProgress?.roleplayPhrases ?? [],
        reviewLines,
        afterReview: "flashcards" as const,
        goalsDone,
      };
      const save = withInProgress(credited, "review", overrides);
      return { kind: "advance", save, nextPhase: "review", overrides };
    }
    case "review": {
      const save = withInProgress(curr, "flashcards", emptyProgressOverrides());
      return { kind: "advance", save, nextPhase: "flashcards", overrides: emptyProgressOverrides() };
    }
    case "flashcards": {
      const save = withInProgress(curr, "reading", emptyProgressOverrides());
      return { kind: "advance", save, nextPhase: "reading", overrides: emptyProgressOverrides() };
    }
    case "reading": {
      // Last Day 1 unit — finish Day 1 like a normal completion (seeds unlocks/phrasebook).
      const plan = getGeorgiaDayPlan(1);
      const seeded = applySkipDay1({
        ...curr,
        lessonsDone: Array.from(new Set([...curr.lessonsDone, plan.lessonId])),
        scenariosDone: Array.from(new Set([...curr.scenariosDone, ...planSceneIds(plan)])),
        readingsDone: Array.from(new Set([...curr.readingsDone, plan.readingId])),
      });
      // applySkipDay1 already seeds vocab; ensure day-bulk phrases if somehow missing.
      const dayBulk = vocabForDay(1).map((item) => ({
        id: item.id,
        ka: item.ka,
        latin: item.latin,
        en: item.en,
        day: 1,
        source: "day1",
      }));
      const kept = seeded.phrases.filter((p) => !(p.day === 1 && p.source === "day1"));
      const phrases = addGeorgiaPhrases(kept, dayBulk).slice(-GEORGIA_PHRASE_CAP);
      return { kind: "complete", save: { ...seeded, phrases } };
    }
    default: {
      const _exhaustive: never = step;
      return _exhaustive;
    }
  }
}

/** Human label for confirm dialogs. */
export function day1StepLabel(step: Day1SkippableStep): string {
  switch (step) {
    case "tutorial":
      return "tutorial";
    case "open":
      return "day brief";
    case "lesson":
      return "lesson";
    case "roleplay":
      return "conversation";
    case "review":
      return "review";
    case "flashcards":
      return "flashcards";
    case "reading":
      return "reading";
    default: {
      const _exhaustive: never = step;
      return _exhaustive;
    }
  }
}
