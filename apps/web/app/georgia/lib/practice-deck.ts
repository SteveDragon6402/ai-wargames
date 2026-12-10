import { scriptLessonForDay, scriptTargetsThroughDay } from "../content/script-lessons";
import { vocabBeforeDay, vocabForDay, type GeorgiaVocabItem } from "../content/vocab";
import { acceptLatinForTouristLine, canonicalizeTouristLatin, sanitizeTouristLatin } from "./review-canon";

export interface GeorgiaPracticeCard {
  id: string;
  ka: string;
  latin: string;
  en: string;
  acceptLatin?: string[];
  direction: "from" | "to";
  fresh: boolean;
  exampleLatin?: string;
  exampleEn?: string;
  srs?: boolean;
  /** Mkhedruli recognition recycle (C13) — show ka, expect latin. */
  script?: boolean;
}

/**
 * Misses first (production), then SRS from prior days, then today warmup/production.
 * Cap ~12 cards so the 30-min budget holds.
 */
export function buildGeorgiaPracticeDeck(
  day: number,
  extra: readonly { ka: string; latin: string; en: string; id?: string }[],
  opts?: { gapIds?: string[]; masteredIds?: string[] },
): GeorgiaPracticeCard[] {
  const seen = new Set<string>();
  const take = (latin: string) => {
    const key = latin.trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  };

  const cards: GeorgiaPracticeCard[] = [];
  const push = (
    item: {
      id: string;
      ka: string;
      latin: string;
      en: string;
      acceptLatin?: string[];
      exampleLatin?: string;
      exampleEn?: string;
    },
    direction: "from" | "to",
    fresh: boolean,
    srs = false,
  ) => {
    if (!take(item.latin)) return;
    cards.push({
      id: item.id,
      ka: item.ka,
      latin: item.latin,
      en: item.en,
      acceptLatin: item.acceptLatin,
      direction,
      fresh,
      exampleLatin: item.exampleLatin,
      exampleEn: item.exampleEn,
      srs,
    });
  };

  for (const miss of extra) {
    const latin =
      canonicalizeTouristLatin(sanitizeTouristLatin(miss.latin), miss.en) || miss.latin;
    const acceptLatin = [
      ...acceptLatinForTouristLine(latin),
      ...((miss as { acceptLatin?: string[] }).acceptLatin ?? []),
    ];
    push(
      {
        id: miss.id ?? latin,
        ka: miss.ka,
        latin,
        en: miss.en,
        acceptLatin,
      },
      "to",
      false,
    );
  }

  // SRS: prior-day cores, prefer gap ids, then not-yet-mastered, then a rotating slice.
  const prior = vocabBeforeDay(day);
  const gapSet = new Set(opts?.gapIds ?? []);
  const mastered = new Set(opts?.masteredIds ?? []);
  const due = [
    ...prior.filter((item) => gapSet.has(item.id) || [...gapSet].some((g) => g.includes(item.id))),
    ...prior.filter((item) => !mastered.has(item.id)),
    ...prior,
  ];
  const srsCap = day >= 16 ? 8 : day >= 7 ? 5 : 3;
  let srsCount = 0;
  for (const item of due) {
    if (srsCount >= srsCap) break;
    const before = cards.length;
    push(asCard(item), srsCount % 2 === 0 ? "from" : "to", false, true);
    if (cards.length > before) srsCount += 1;
  }

  const dayVocab = vocabForDay(day).filter((item) => item.core);
  const warmup = dayVocab.slice(0, Math.min(3, dayVocab.length));
  const later = dayVocab.slice(warmup.length);

  for (const item of warmup) push(asCard(item), "from", false);
  for (const item of later) push(asCard(item), "to", true);

  if (!cards.some((c) => c.fresh) && dayVocab[0]) {
    const first = dayVocab[0];
    cards.push({
      id: `${first.id}-fresh`,
      ka: first.ka,
      latin: first.latin,
      en: first.en,
      acceptLatin: first.acceptLatin,
      direction: "to",
      fresh: true,
      exampleLatin: first.exampleLatin,
      exampleEn: first.exampleEn,
    });
  }

  // C13: spaced Mkhedruli recognition — today's mid-script + a couple prior signs.
  if (day >= 2) {
    const todayScript = scriptLessonForDay(day)?.targets ?? [];
    const priorScript = scriptTargetsThroughDay(day - 1);
    const scriptPool = [...todayScript, ...priorScript];
    let scriptCount = 0;
    const scriptCap = day >= 16 ? 3 : 2;
    for (const target of scriptPool) {
      if (scriptCount >= scriptCap) break;
      if (!take(`script:${target.latin}`)) continue;
      cards.push({
        id: `script-${target.id}`,
        ka: target.ka,
        latin: target.latin,
        en: target.en,
        // Expect latin (Mkhedruli → roman), same check path as spoken "to".
        direction: "to",
        fresh: false,
        srs: true,
        script: true,
      });
      scriptCount += 1;
    }
  }

  return cards.slice(0, day >= 16 ? 15 : 12);
}

function asCard(item: GeorgiaVocabItem) {
  return {
    id: item.id,
    ka: item.ka,
    latin: item.latin,
    en: item.en,
    acceptLatin: item.acceptLatin,
    exampleLatin: item.exampleLatin,
    exampleEn: item.exampleEn,
  };
}
