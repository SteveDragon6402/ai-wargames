/** Beginner tourist vocab hooks. Items fill in content PRs; ids are stable. */
export type GeorgiaVocabDomain =
  | "greetings_politeness"
  | "hotel_stay"
  | "food_drink"
  | "shopping_money"
  | "taxi_directions"
  | "ski_mountain"
  | "health_weather";

export interface GeorgiaVocabItem {
  id: string;
  ka: string;
  latin: string;
  en: string;
  domain: GeorgiaVocabDomain;
  day: number;
  core: boolean;
  /** Extra accepted typed forms (latin variants). */
  acceptLatin?: string[];
}

/** Seed set for scaffolding / tests — expand in content PRs. */
export const GEORGIA_VOCAB_ITEMS: GeorgiaVocabItem[] = [
  {
    id: "gamarjoba",
    ka: "გამარჯობა",
    latin: "gamarjoba",
    en: "hello",
    domain: "greetings_politeness",
    day: 1,
    core: true,
  },
  {
    id: "madloba",
    ka: "მადლობა",
    latin: "madloba",
    en: "thank you",
    domain: "greetings_politeness",
    day: 1,
    core: true,
  },
  {
    id: "ki",
    ka: "კი",
    latin: "ki",
    en: "yes",
    domain: "greetings_politeness",
    day: 1,
    core: true,
  },
  {
    id: "ara",
    ka: "არა",
    latin: "ara",
    en: "no",
    domain: "greetings_politeness",
    day: 1,
    core: true,
  },
];

export function vocabForDay(day: number): GeorgiaVocabItem[] {
  return GEORGIA_VOCAB_ITEMS.filter((item) => item.day === day);
}
