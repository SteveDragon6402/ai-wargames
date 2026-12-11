/**
 * Skip Day 1 → land on Day 2 with Day-1 unlocks/phrasebook seeded.
 * Day 1 only — not a general skip-any-day helper.
 */

import { getGeorgiaDayPlan, planSceneIds } from "../content/plan";
import { sceneById } from "../content/scenes";
import { vocabForDay } from "../content/vocab";
import {
  addGeorgiaPhrases,
  GEORGIA_PHRASE_CAP,
  type GeorgiaPlaceId,
  type GeorgiaSave,
} from "./save";

function placeFromScene(sceneId: string): GeorgiaPlaceId | null {
  const scene = sceneById(sceneId);
  if (!scene) return null;
  const map: Record<string, GeorgiaPlaceId> = {
    cabin: "airport",
    taxi: "taxi",
    hotel: "hotel",
    cafe: "cafe",
    shop: "shop",
    village: "hotel",
    rental: "rental",
    slopes: "slopes",
    pharmacy: "pharmacy",
    restaurant: "restaurant",
  };
  return map[scene.place] ?? "airport";
}

/**
 * Marks Day 1 complete/skipped and seeds everything Day 2 expects
 * (vocab phrases, lesson/scenario/reading done flags, unlocks, mastered, tutorial).
 * Idempotent when day is already ≥ 1 (still clears mid-day progress + ensures tutorial).
 */
export function applySkipDay1(curr: GeorgiaSave): GeorgiaSave {
  if (curr.day >= 1) {
    return {
      ...curr,
      tutorialDone: true,
      inProgress: null,
    };
  }

  const day = 1;
  const plan = getGeorgiaDayPlan(day);
  const scenariosDone = planSceneIds(plan);
  const dayBulk = vocabForDay(day).map((item) => ({
    id: item.id,
    ka: item.ka,
    latin: item.latin,
    en: item.en,
    day,
    source: `day${day}`,
  }));
  const kept = curr.phrases.filter((p) => !(p.day === day && p.source === `day${day}`));
  const phrases = addGeorgiaPhrases(kept, dayBulk).slice(-GEORGIA_PHRASE_CAP);

  const visitBump: Partial<Record<GeorgiaPlaceId, number>> = {};
  for (const id of scenariosDone) {
    const place = placeFromScene(id);
    if (place) visitBump[place] = (curr.visits[place] ?? 0) + 1;
  }

  const dayVocabIds = vocabForDay(day).map((v) => v.id);

  return {
    ...curr,
    day: Math.max(curr.day, day),
    phrases,
    lessonsDone: Array.from(new Set([...curr.lessonsDone, plan.lessonId])),
    scenariosDone: Array.from(new Set([...curr.scenariosDone, ...scenariosDone])),
    readingsDone: Array.from(new Set([...curr.readingsDone, plan.readingId])),
    unlocked: Array.from(new Set([...curr.unlocked, ...plan.unlockedPlaces])),
    mastered: Array.from(new Set([...curr.mastered, ...dayVocabIds])).slice(0, 96),
    visits: { ...curr.visits, ...visitBump },
    tutorialDone: true,
    inProgress: null,
  };
}

/** True when Skip Day 1 should be offered (fresh or mid-Day-1, not past Day 1). */
export function canSkipDay1(save: GeorgiaSave, activeDay: number | null): boolean {
  if (save.day >= 1) return false;
  // Hub (no active day) or currently playing Day 1.
  if (activeDay == null) return true;
  return activeDay === 1;
}
