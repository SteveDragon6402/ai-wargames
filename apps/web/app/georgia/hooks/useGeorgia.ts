"use client";

import { useCallback, useEffect, useState } from "react";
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
      const kept = save.phrases.filter((p) => !(p.day === day && p.source === `day${day}`));
      const phrases = addGeorgiaPhrases(kept, dayBulk).slice(-GEORGIA_PHRASE_CAP);

      const visitBump: Partial<Record<GeorgiaPlaceId, number>> = {};
      for (const id of payload.scenariosDone) {
        const place = placeFromScene(id);
        if (place) visitBump[place] = (save.visits[place] ?? 0) + 1;
      }

      const next: GeorgiaSave = {
        ...save,
        day: Math.max(save.day, day),
        phrases,
        lessonsDone: Array.from(new Set([...save.lessonsDone, ...payload.lessonsDone])),
        scenariosDone: Array.from(new Set([...save.scenariosDone, ...payload.scenariosDone])),
        readingsDone: Array.from(new Set([...save.readingsDone, ...payload.readingsDone])),
        gaps: payload.gaps.slice(0, 12),
        drill: payload.drill.slice(0, 24),
        unlocked: Array.from(new Set([...save.unlocked, ...plan.unlockedPlaces])),
        mastered: Array.from(
          new Set([
            ...save.mastered.filter((id) => !payload.gaps.some((g) => g.id === id || g.id.includes(id))),
            ...vocabForDay(day)
              .map((v) => v.id)
              .filter((id) => !payload.gaps.some((g) => g.id === id || g.id.includes(id))),
          ]),
        ).slice(0, 96),
        visits: { ...save.visits, ...visitBump },
        inProgress: null,
      };
      setSave(next);
      await persist(next, `georgia_day${day}_complete`, { day });
      return next;
    },
    [save],
  );

  const markTutorialDone = useCallback(async () => {
    const next: GeorgiaSave = { ...save, tutorialDone: true };
    setSave(next);
    await persist(next, "georgia_tutorial_done");
  }, [save]);

  const markCheckpointDone = useCallback(
    async (day: number) => {
      const checkpointsDone = Array.from(new Set([...(save.checkpointsDone ?? []), day]));
      const next: GeorgiaSave = { ...save, checkpointsDone };
      setSave(next);
      await persist(next, `georgia_checkpoint_${day}`, { day });
    },
    [save],
  );

  const setListeningMode = useCallback(
    async (mode: GeorgiaListeningMode) => {
      const next: GeorgiaSave = { ...save, listeningMode: mode };
      setSave(next);
      await persist(next, "georgia_listening_mode", { mode });
    },
    [save],
  );

  const resetLocal = useCallback(async () => {
    const fresh = emptyGeorgiaSave();
    setSave(fresh);
    await persist(fresh, "georgia_reset");
  }, []);

  /** Persist mid-day position + conversation (localStorage + /api/save). */
  const saveInProgress = useCallback(
    async (snapshot: Omit<GeorgiaInProgress, "updatedAt">, event = "georgia_in_progress") => {
      const inProgress: GeorgiaInProgress = {
        ...snapshot,
        updatedAt: new Date().toISOString(),
      };
      let next: GeorgiaSave = emptyGeorgiaSave();
      setSave((curr) => {
        next = { ...curr, inProgress };
        return next;
      });
      await persist(next, event, { day: inProgress.day, phase: inProgress.phase });
      return next;
    },
    [],
  );

  const clearInProgress = useCallback(async () => {
    let next: GeorgiaSave | null = null;
    let cleared = false;
    setSave((curr) => {
      if (!curr.inProgress) {
        next = curr;
        return curr;
      }
      cleared = true;
      next = { ...curr, inProgress: null };
      return next;
    });
    if (cleared && next) {
      await persist(next, "georgia_clear_in_progress");
    }
    return next ?? emptyGeorgiaSave();
  }, []);

  const addOwnPhrase = useCallback(
    async (input: { latin: string; en: string; ka?: string; source?: string }) => {
      const day = Math.min(GEORGIA_MAX_DAY, Math.max(1, save.day + 1 > GEORGIA_MAX_DAY ? GEORGIA_MAX_DAY : save.day + 1));
      if (phraseAlreadySaved(save.phrases, input.latin)) {
        return { added: false as const, phrases: save.phrases };
      }
      const phrases = addGeorgiaPhrase(save.phrases, {
        ...input,
        day,
        source: input.source ?? "you",
      });
      const next: GeorgiaSave = { ...save, phrases };
      setSave(next);
      await persist(next, "georgia_phrase_add");
      return { added: true as const, phrases: next.phrases };
    },
    [save],
  );

  const mergePhrases = useCallback(
    async (
      batch: readonly { latin: string; en: string; ka?: string; source?: string }[],
      source = "scene",
    ) => {
      if (!batch.length) return save.phrases;
      const day = Math.min(GEORGIA_MAX_DAY, Math.max(1, save.day + 1 > GEORGIA_MAX_DAY ? GEORGIA_MAX_DAY : save.day + 1));
      const phrases = addGeorgiaPhrases(
        save.phrases,
        batch.map((item) => ({ ...item, day, source: item.source ?? source })),
      );
      const next: GeorgiaSave = { ...save, phrases };
      setSave(next);
      await persist(next, "georgia_phrases_merge", { count: batch.length });
      return phrases as GeorgiaPhrase[];
    },
    [save],
  );

  return {
    loaded,
    save,
    currentDay,
    streak: Math.max(save.day, save.day >= 1 ? save.day : 0),
    completeDay,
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
