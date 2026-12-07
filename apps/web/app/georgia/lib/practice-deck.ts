import { vocabForDay, type GeorgiaVocabItem } from "../content/vocab";

export interface GeorgiaPracticeCard {
  id: string;
  ka: string;
  latin: string;
  en: string;
  acceptLatin?: string[];
  /** "from" shows Georgian (ka+latin) and asks for English. "to" shows English and asks for latin. */
  direction: "from" | "to";
  fresh: boolean;
  exampleLatin?: string;
  exampleEn?: string;
}

/**
 * Warm up with recognition (ka → English), then production (English → latin).
 * Missed scenario lines in `extra` are always production drills.
 */
export function buildGeorgiaPracticeDeck(
  day: number,
  extra: readonly { ka: string; latin: string; en: string; id?: string }[],
): GeorgiaPracticeCard[] {
  const seen = new Set<string>();
  const take = (latin: string) => {
    const key = latin.trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  };

  const cards: GeorgiaPracticeCard[] = [];
  const push = (item: {
    id: string;
    ka: string;
    latin: string;
    en: string;
    acceptLatin?: string[];
    exampleLatin?: string;
    exampleEn?: string;
  }, direction: "from" | "to", fresh: boolean) => {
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
    });
  };

  for (const miss of extra) {
    push(
      {
        id: miss.id ?? miss.latin,
        ka: miss.ka,
        latin: miss.latin,
        en: miss.en,
      },
      "to",
      false,
    );
  }

  const dayVocab = vocabForDay(day).filter((item) => item.core);
  const warmup = dayVocab.slice(0, Math.min(4, dayVocab.length));
  const later = dayVocab.slice(warmup.length);

  for (const item of warmup) push(asCard(item), "from", false);
  for (const item of later) push(asCard(item), "to", true);
  // Ensure at least one fresh production card on day 1.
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

  return cards.slice(0, 10);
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
