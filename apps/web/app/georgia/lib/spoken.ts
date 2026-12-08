import { GEORGIA_VOCAB_ITEMS, vocabForDay } from "../content/vocab";

const GLUE = ["tu sheidzleba", "ki", "ara", "madloba", "erti", "ori"];

function rotate<T>(items: T[], start: number, count: number): T[] {
  if (!items.length || count <= 0) return [];
  const out: T[] = [];
  for (let i = 0; i < count && i < items.length; i++) out.push(items[(start + i) % items.length]!);
  return out;
}

/** ~6 latin chunks to push into today's scene (French spokenForDay pattern). */
export function spokenForDay(day: number): { latin: string; en: string }[] {
  const today = vocabForDay(day).filter((v) => v.core);
  const prior = GEORGIA_VOCAB_ITEMS.filter((v) => v.core && v.day < day && v.day >= 1);
  const glue = rotate(
    GLUE.map((latin) => ({ latin, en: latin })),
    (day - 1) % GLUE.length,
    2,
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
  const out: { latin: string; en: string }[] = [];
  for (const item of [...glue, ...fromToday, ...fromPrior]) {
    const key = item.latin.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
    if (out.length >= 6) break;
  }
  return out;
}

/** One-shot tutor aside for the first NPC line (French tutorDropsBy). */
export function tutorDropsBy(day: number, extra: readonly { latin: string }[] = []): string {
  const spoken = spokenForDay(day).map((item) => item.latin);
  const stumble = extra[0]?.latin ? ` They had a hard time with « ${extra[0].latin} ».` : "";
  return `Language tutor, stopping in for a second: "Hey. This person is trying to learn tourist Georgian. We're around ${spoken.join(", ")}.${stumble} If it comes up naturally, feel free to include it. No pressure."\n\nThe tutor leaves.`;
}
