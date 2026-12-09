import { sceneById, type GeorgiaScene } from "../content/scenes";
import { GEORGIA_VOCAB_ITEMS, vocabForDay } from "../content/vocab";

const GLUE = ["tu sheidzleba", "ki", "ara", "madloba", "erti", "ori"];

function rotate<T>(items: T[], start: number, count: number): T[] {
  if (!items.length || count <= 0) return [];
  const out: T[] = [];
  for (let i = 0; i < count && i < items.length; i++) out.push(items[(start + i) % items.length]!);
  return out;
}

export interface SpokenPush {
  latin: string;
  en: string;
}

/**
 * ~6 latin chunks to push into today's scene (French spokenForDay pattern).
 * When a scene is provided, prefer that scene's allowedLatin + unmet goal cues.
 */
export function spokenForDay(
  day: number,
  scene?: Pick<GeorgiaScene, "allowedLatin" | "goals"> | null,
  goalsDone: readonly string[] = [],
): SpokenPush[] {
  const done = new Set(goalsDone);
  const unmetCues =
    scene?.goals
      .filter((g) => !done.has(g.id))
      .flatMap((g) => g.cueLatin ?? [])
      .filter(Boolean) ?? [];
  const sceneLatin = scene?.allowedLatin ?? [];

  const today = vocabForDay(day).filter((v) => v.core);
  const prior = GEORGIA_VOCAB_ITEMS.filter((v) => v.core && v.day < day && v.day >= 1);
  const glue = rotate(
    GLUE.map((latin) => ({ latin, en: latin })),
    (day - 1) % GLUE.length,
    2,
  );
  const fromUnmet = unmetCues.slice(0, 3).map((latin) => ({ latin, en: latin }));
  const fromScene = rotate(
    sceneLatin.map((latin) => ({ latin, en: latin })),
    0,
    3,
  );
  const fromToday = rotate(
    today.map((v) => ({ latin: v.latin, en: v.en })),
    0,
    3,
  );
  const fromPrior = rotate(
    prior.map((v) => ({ latin: v.latin, en: v.en })),
    ((day - 1) * 2) % Math.max(1, prior.length),
    1,
  );
  const seen = new Set<string>();
  const out: SpokenPush[] = [];
  for (const item of [...fromUnmet, ...glue, ...fromScene, ...fromToday, ...fromPrior]) {
    const key = item.latin.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
    if (out.length >= 6) break;
  }
  return out;
}

/** One-shot tutor aside for the first NPC line (French tutorDropsBy). Dual scenes: pass sceneId. */
export function tutorDropsBy(
  day: number,
  extra: readonly { latin: string }[] = [],
  opts?: { sceneId?: string; goalsDone?: readonly string[] },
): string {
  const scene = opts?.sceneId ? sceneById(opts.sceneId) : undefined;
  const spoken = spokenForDay(day, scene, opts?.goalsDone ?? []).map((item) => item.latin);
  const unmet =
    scene?.goals
      .filter((g) => !(opts?.goalsDone ?? []).includes(g.id))
      .map((g) => g.label)
      .slice(0, 4) ?? [];
  const stumble = extra[0]?.latin ? ` They had a hard time with « ${extra[0].latin} ».` : "";
  const aims = unmet.length ? ` Aims still open: ${unmet.join("; ")}.` : "";
  return `Language tutor, stopping in for a second: "Hey. This person is trying to learn tourist Georgian. We're around ${spoken.join(", ")}.${aims}${stumble} If it comes up naturally, feel free to include it. No pressure."\n\nThe tutor leaves.`;
}
