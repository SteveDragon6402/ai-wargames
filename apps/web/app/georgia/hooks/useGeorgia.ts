"use client";

import { useCallback, useEffect, useState } from "react";
import { emptyGeorgiaSave, parseGeorgiaSave, type GeorgiaSave, GEORGIA_SAVE_KEY } from "../lib/save";
import { getGeorgiaDayPlan } from "../content/plan";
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
        // fall through to local
      }
      try {
        const raw = localStorage.getItem(GEORGIA_SAVE_KEY);
        if (raw) {
          const parsed = parseGeorgiaSave(JSON.parse(raw));
          // Prefer the newer of server vs local by day progress.
          if (parsed && parsed.day >= next.day) next = parsed;
        }
      } catch {
        // ignore
      }
      if (!cancelled) {
        setSave(next);
        setLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const completeDay1 = useCallback(
    async (payload: {
      scenariosDone: string[];
      lessonsDone: string[];
      readingsDone: string[];
      gaps: { id: string; note: string }[];
      drill: { ka: string; latin: string; en: string }[];
    }) => {
      const plan = getGeorgiaDayPlan(1);
      const phrases = vocabForDay(1).map((item) => ({
        id: item.id,
        ka: item.ka,
        latin: item.latin,
        en: item.en,
        day: 1,
        source: "day1",
      }));
      const next: GeorgiaSave = {
        ...save,
        day: Math.max(save.day, 1),
        phrases: [...save.phrases.filter((p) => p.day !== 1), ...phrases].slice(0, 200),
        lessonsDone: Array.from(new Set([...save.lessonsDone, ...payload.lessonsDone])),
        scenariosDone: Array.from(new Set([...save.scenariosDone, ...payload.scenariosDone])),
        readingsDone: Array.from(new Set([...save.readingsDone, ...payload.readingsDone])),
        gaps: payload.gaps.slice(0, 12),
        drill: payload.drill.slice(0, 24),
        unlocked: Array.from(new Set([...save.unlocked, ...plan.unlockedPlaces])),
        mastered: Array.from(
          new Set([
            ...save.mastered,
            ...vocabForDay(1)
              .map((v) => v.id)
              .filter((id) => !payload.gaps.some((g) => g.id === id || g.id.includes(id))),
          ]),
        ).slice(0, 64),
        visits: {
          ...save.visits,
          airport: (save.visits.airport ?? 0) + 1,
          taxi: (save.visits.taxi ?? 0) + 1,
          hotel: (save.visits.hotel ?? 0) + 1,
        },
      };
      setSave(next);
      await persist(next, "georgia_day1_complete", { day: 1 });
      return next;
    },
    [save],
  );

  const resetLocal = useCallback(async () => {
    const fresh = emptyGeorgiaSave();
    setSave(fresh);
    await persist(fresh, "georgia_reset");
  }, []);

  return {
    loaded,
    save,
    /** Finished mornings — Day 1 complete ⇒ streak at least 1. */
    streak: Math.max(1, save.day),
    completeDay1,
    resetLocal,
  };
}
