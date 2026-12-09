import type { GeorgiaSceneGoal } from "../content/scenes";
import { glossEnForLatin, vocabById } from "../content/vocab";
import { georgiaAnswersMatch } from "./answers";

export function requiredGoals(goals: GeorgiaSceneGoal[]): GeorgiaSceneGoal[] {
  return goals.filter((g) => !g.optional);
}

export function optionalGoals(goals: GeorgiaSceneGoal[]): GeorgiaSceneGoal[] {
  return goals.filter((g) => Boolean(g.optional));
}

/** Credit goals from the guest's typed line without waiting on the LLM. */
export function detectGoalsFromLatin(
  said: string,
  goals: GeorgiaSceneGoal[],
  alreadyDone: readonly string[] = [],
): string[] {
  const done = new Set(alreadyDone);
  const hits: string[] = [];
  for (const goal of goals) {
    if (done.has(goal.id) || hits.includes(goal.id)) continue;
    const cues = goal.cueLatin ?? [];
    if (!cues.length) continue;
    const matched = cues.some((latin) =>
      georgiaAnswersMatch(said, { latin, acceptLatin: cues.filter((c) => c !== latin) }),
    );
    if (matched) hits.push(goal.id);
  }
  return hits;
}

export function mergeGoalIds(...lists: readonly (readonly string[])[]): string[] {
  return Array.from(new Set(lists.flat().filter(Boolean)));
}

export function missForUnmetGoal(goal: GeorgiaSceneGoal): {
  id: string;
  ka: string;
  latin: string;
  en: string;
  note: string;
} {
  const latin = goal.cueLatin?.[0] ?? goal.id;
  const vocab = goal.vocabId ? vocabById(goal.vocabId) : undefined;
  return {
    id: goal.vocabId ?? goal.id,
    ka: vocab?.ka ?? "",
    latin: vocab?.latin ?? latin,
    en: vocab?.en ?? glossEnForLatin(latin) ?? goal.label,
    note: `Goal not clearly hit: ${goal.note}`,
  };
}

export function goalsMissingForHelp(goals: GeorgiaSceneGoal[], goalsDone: readonly string[]): string[] {
  // Meaning-only notes — never include cueLatin here or Soft Help #1 echoes exact latin.
  return requiredGoals(goals)
    .filter((g) => !goalsDone.includes(g.id))
    .map((g) => `${g.id}: ${g.note}`);
}

export function goalProgressLabel(goals: GeorgiaSceneGoal[], goalsDone: readonly string[]): string {
  const required = requiredGoals(goals);
  const done = required.filter((g) => goalsDone.includes(g.id)).length;
  return `${done}/${required.length} aims`;
}

/** True when every required (non-optional) goal is done. Empty required list = not complete. */
export function requiredGoalsComplete(
  goals: GeorgiaSceneGoal[],
  goalsDone: readonly string[],
): boolean {
  const required = requiredGoals(goals);
  if (required.length === 0) return false;
  return required.every((g) => goalsDone.includes(g.id));
}
