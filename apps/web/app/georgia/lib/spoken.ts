import { sceneById, type GeorgiaScene } from "../content/scenes";
import { scriptTargetsThroughDay } from "../content/script-lessons";
import { GEORGIA_VOCAB_ITEMS, vocabForDay, vocabThroughDay } from "../content/vocab";

const GLUE = ["tu sheidzleba", "ki", "ara", "madloba", "erti", "ori"];

function rotate<T>(items: T[], start: number, count: number): T[] {
  if (!items.length || count <= 0) return [];
  const out: T[] = [];
  for (let i = 0; i < count && i < items.length; i++) out.push(items[(start + i) % items.length]!);
  return out;
}

function uniqueLatin(forms: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of forms) {
    const latin = raw.trim();
    if (!latin) continue;
    const key = latin.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(latin);
  }
  return out;
}

export interface SpokenPush {
  latin: string;
  en: string;
}

/**
 * Words the learner has already been taught by this day:
 * prior+today core vocab, same-day/prior script recognition targets (Mkhedruli → productive latin),
 * plus the active scene allowlist and goal cues.
 * Used so Soft Help / tutor / NPC never deny a word that already appeared in lesson or script.
 */
export function taughtLatinForDay(
  day: number,
  scene?: Pick<GeorgiaScene, "allowedLatin" | "goals"> | null,
): string[] {
  const forms: string[] = [];
  for (const item of vocabThroughDay(day)) {
    forms.push(item.latin);
  }
  for (const target of scriptTargetsThroughDay(day)) {
    forms.push(target.latin);
  }
  for (const latin of scene?.allowedLatin ?? []) forms.push(latin);
  for (const goal of scene?.goals ?? []) {
    for (const cue of goal.cueLatin ?? []) forms.push(cue);
  }
  return uniqueLatin(forms);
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
  const taught = taughtLatinForDay(day, scene);
  const unmet =
    scene?.goals
      .filter((g) => !(opts?.goalsDone ?? []).includes(g.id))
      .map((g) => g.label)
      .slice(0, 4) ?? [];
  const stumble = extra[0]?.latin ? ` They had a hard time with « ${extra[0].latin} ».` : "";
  const aims = unmet.length ? ` Aims still open: ${unmet.join("; ")}.` : "";
  const taughtNote = taught.length
    ? ` They already know these from lessons, prior days, and script labels (NEVER say any of these were not taught / not in the script): ${taught.slice(0, 64).join(", ")}.`
    : "";
  return `Language tutor, stopping in for a second: "Hey. This person is trying to learn tourist Georgian. We're gently pushing toward ${spoken.join(", ")}.${taughtNote}${aims}${stumble} If it comes up naturally, feel free to include it. No pressure."\n\nThe tutor leaves.`;
}
