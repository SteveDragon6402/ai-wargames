"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  addGeorgiaPhrase,
  addGeorgiaPhrases,
  emptyGeorgiaSave,
  parseGeorgiaSave,
  phraseAlreadySaved,
  preferGeorgiaSave,
  type GeorgiaInProgress,
  type GeorgiaListeningMode,
  type GeorgiaPhrase,
  type GeorgiaPlaceId,
  type GeorgiaSave,
  GEORGIA_MAX_DAY,
  GEORGIA_PHRASE_CAP,
  GEORGIA_SAVE_KEY,
} from "../lib/save";
import { phrasebookSeedAsPhrases } from "../content/phrasebook-seed";
import { getGeorgiaDayPlan } from "../content/plan";
import { sceneById } from "../content/scenes";
import { vocabForDay } from "../content/vocab";
import { applySkipDay1 } from "../lib/skip-day1";
import {
  applySkipDay1Lesson,
  type Day1SkippableStep,
  type SkipDay1LessonResult,
} from "../lib/skip-day1-lesson";

async function persist(save: GeorgiaSave, event?: string, details?: Record<string, unknown>) {
  try {
    localStorage.setItem(GEORGIA_SAVE_KEY, JSON.stringify(save));
  } catch {
    // ignore quota
  }
  try {
    await fetch("/api/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ game: "georgia", save, event, details }),
    });
  } catch {
    // offline / unauth still keeps localStorage
  }
}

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

export function useGeorgia() {
  const [loaded, setLoaded] = useState(false);
  const [save, setSave] = useState<GeorgiaSave>(emptyGeorgiaSave());
  /** Always-current save for async writers (roleplay turns) — never read out of setState updaters. */
  const saveRef = useRef<GeorgiaSave>(emptyGeorgiaSave());

  const commit = useCallback((next: GeorgiaSave, event?: string, details?: Record<string, unknown>) => {
    saveRef.current = next;
    setSave(next);
    return persist(next, event, details);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let next = emptyGeorgiaSave();
      try {
        const res = await fetch("/api/save?game=georgia");
        if (res.ok) {
          const data = (await res.json()) as { save?: unknown };
          const parsed = parseGeorgiaSave(data.save);
          if (parsed) next = parsed;
        }
      } catch {
        // fall through
      }
      try {
        const raw = localStorage.getItem(GEORGIA_SAVE_KEY);
        if (raw) {
          const parsed = parseGeorgiaSave(JSON.parse(raw));
          if (parsed) next = preferGeorgiaSave(parsed, next);
        }
      } catch {
        // ignore
      }
      if (!cancelled) {
        // C8: seed curriculum phrasebook once (keep learner adds; refresh curriculum rows).
        if (!next.phrases.some((p) => p.source === "curriculum")) {
          next = {
            ...next,
            phrases: addGeorgiaPhrases(next.phrases, phrasebookSeedAsPhrases()).slice(-GEORGIA_PHRASE_CAP),
          };
          void persist(next, "georgia_phrasebook_seed");
        }
        saveRef.current = next;
        setSave(next);
        setLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  /** Next playable day: 1..18. After finishing 18, stays on 18 for replay. */
  const currentDay = Math.min(
    GEORGIA_MAX_DAY,
    Math.max(1, save.day + 1 > GEORGIA_MAX_DAY ? GEORGIA_MAX_DAY : save.day + 1),
  );

  const completeDay = useCallback(
    async (
      day: number,
      payload: {
        scenariosDone: string[];
        lessonsDone: string[];
        readingsDone: string[];
        gaps: { id: string; note: string }[];
        drill: { ka: string; latin: string; en: string }[];
      },
    ) => {
      const curr = saveRef.current;
      const plan = getGeorgiaDayPlan(day);
      const dayBulk = vocabForDay(day).map((item) => ({
        id: item.id,
        ka: item.ka,
        latin: item.latin,
        en: item.en,
        day,
        source: `day${day}`,
      }));
      // Keep learner-added phrases; only refresh this day's bulk vocab source.
      const kept = curr.phrases.filter((p) => !(p.day === day && p.source === `day${day}`));
      const phrases = addGeorgiaPhrases(kept, dayBulk).slice(-GEORGIA_PHRASE_CAP);

      const visitBump: Partial<Record<GeorgiaPlaceId, number>> = {};
      for (const id of payload.scenariosDone) {
        const place = placeFromScene(id);
        if (place) visitBump[place] = (curr.visits[place] ?? 0) + 1;
      }

      const next: GeorgiaSave = {
        ...curr,
        day: Math.max(curr.day, day),
        phrases,
        lessonsDone: Array.from(new Set([...curr.lessonsDone, ...payload.lessonsDone])),
        scenariosDone: Array.from(new Set([...curr.scenariosDone, ...payload.scenariosDone])),
        readingsDone: Array.from(new Set([...curr.readingsDone, ...payload.readingsDone])),
        gaps: payload.gaps.slice(0, 12),
        drill: payload.drill.slice(0, 24),
        unlocked: Array.from(new Set([...curr.unlocked, ...plan.unlockedPlaces])),
        mastered: Array.from(
          new Set([
            ...curr.mastered.filter((id) => !payload.gaps.some((g) => g.id === id || g.id.includes(id))),
            ...vocabForDay(day)
              .map((v) => v.id)
              .filter((id) => !payload.gaps.some((g) => g.id === id || g.id.includes(id))),
          ]),
        ).slice(0, 96),
        visits: { ...curr.visits, ...visitBump },
        inProgress: null,
      };
      await commit(next, `georgia_day${day}_complete`, { day });
      return next;
    },
    [commit],
  );

  const markTutorialDone = useCallback(async () => {
    const next: GeorgiaSave = { ...saveRef.current, tutorialDone: true, inProgress: null };
    await commit(next, "georgia_tutorial_done");
  }, [commit]);

  /** Skip Day 1 only — seeds Day-1 unlocks/phrasebook and persists so Day 2 unlocks on re-login. */
  const skipDay1 = useCallback(async () => {
    const next = applySkipDay1(saveRef.current);
    await commit(next, "georgia_skip_day1", { day: 1 });
    return next;
  }, [commit]);

  /**
   * Skip one Day 1 lesson/phase — credits the unit, advances inProgress (or finishes Day 1),
   * and persists via the same Georgia save path so re-login resumes correctly.
   */
  const skipDay1Lesson = useCallback(
    async (step: Day1SkippableStep): Promise<SkipDay1LessonResult> => {
      const result = applySkipDay1Lesson(saveRef.current, step);
      await commit(result.save, "georgia_skip_day1_lesson", { day: 1, step, kind: result.kind });
      return result;
    },
    [commit],
  );

  const markCheckpointDone = useCallback(
    async (day: number) => {
      const curr = saveRef.current;
      const checkpointsDone = Array.from(new Set([...(curr.checkpointsDone ?? []), day]));
      const next: GeorgiaSave = { ...curr, checkpointsDone };
      await commit(next, `georgia_checkpoint_${day}`, { day });
    },
    [commit],
  );

  const setListeningMode = useCallback(
    async (mode: GeorgiaListeningMode) => {
      const next: GeorgiaSave = { ...saveRef.current, listeningMode: mode };
      await commit(next, "georgia_listening_mode", { mode });
    },
    [commit],
  );

  const resetLocal = useCallback(async () => {
    const fresh = emptyGeorgiaSave();
    await commit(fresh, "georgia_reset");
  }, [commit]);

  /** Persist mid-day position + conversation (localStorage + /api/save). */
  const saveInProgress = useCallback(
    async (snapshot: Omit<GeorgiaInProgress, "updatedAt">, event = "georgia_in_progress") => {
      const inProgress: GeorgiaInProgress = {
        ...snapshot,
        updatedAt: new Date().toISOString(),
      };
      const next: GeorgiaSave = { ...saveRef.current, inProgress };
      await commit(next, event, { day: inProgress.day, phase: inProgress.phase });
      return next;
    },
    [commit],
  );

  const clearInProgress = useCallback(async () => {
    const curr = saveRef.current;
    if (!curr.inProgress) return curr;
    const next: GeorgiaSave = { ...curr, inProgress: null };
    await commit(next, "georgia_clear_in_progress");
    return next;
  }, [commit]);

  const addOwnPhrase = useCallback(
    async (input: { latin: string; en: string; ka?: string; source?: string }) => {
      const curr = saveRef.current;
      const day = Math.min(GEORGIA_MAX_DAY, Math.max(1, curr.day + 1 > GEORGIA_MAX_DAY ? GEORGIA_MAX_DAY : curr.day + 1));
      if (phraseAlreadySaved(curr.phrases, input.latin)) {
        return { added: false as const, phrases: curr.phrases };
      }
      const phrases = addGeorgiaPhrase(curr.phrases, {
        ...input,
        day,
        source: input.source ?? "you",
      });
      const next: GeorgiaSave = { ...curr, phrases };
      await commit(next, "georgia_phrase_add");
      return { added: true as const, phrases: next.phrases };
    },
    [commit],
  );

  const mergePhrases = useCallback(
    async (
      batch: readonly { latin: string; en: string; ka?: string; source?: string }[],
      source = "scene",
    ) => {
      const curr = saveRef.current;
      if (!batch.length) return curr.phrases;
      const day = Math.min(GEORGIA_MAX_DAY, Math.max(1, curr.day + 1 > GEORGIA_MAX_DAY ? GEORGIA_MAX_DAY : curr.day + 1));
      const phrases = addGeorgiaPhrases(
        curr.phrases,
        batch.map((item) => ({ ...item, day, source: item.source ?? source })),
      );
      const next: GeorgiaSave = { ...curr, phrases };
      await commit(next, "georgia_phrases_merge", { count: batch.length });
      return phrases as GeorgiaPhrase[];
    },
    [commit],
  );

  return {
    loaded,
    save,
    currentDay,
    streak: Math.max(save.day, save.day >= 1 ? save.day : 0),
    completeDay,
    skipDay1,
    skipDay1Lesson,
    markTutorialDone,
    markCheckpointDone,
    setListeningMode,
    resetLocal,
    saveInProgress,
    clearInProgress,
    addOwnPhrase,
    mergePhrases,
  };
}
