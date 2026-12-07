/** Beginner tourist vocab. Day 1 = flight → arrival → hotel check-in. */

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
  exampleLatin?: string;
  exampleEn?: string;
}

export const GEORGIA_VOCAB_ITEMS: GeorgiaVocabItem[] = [
  {
    id: "gamarjoba",
    ka: "გამარჯობა",
    latin: "gamarjoba",
    en: "hello",
    domain: "greetings_politeness",
    day: 1,
    core: true,
    acceptLatin: ["gamarjoba!", "gamajoba"],
    exampleLatin: "Gamarjoba!",
    exampleEn: "Hello!",
  },
  {
    id: "madloba",
    ka: "მადლობა",
    latin: "madloba",
    en: "thank you",
    domain: "greetings_politeness",
    day: 1,
    core: true,
    acceptLatin: ["madlobt", "madloba!"],
    exampleLatin: "Madloba!",
    exampleEn: "Thank you!",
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
  {
    id: "ukatsravad",
    ka: "უკაცრავად",
    latin: "ukatsravad",
    en: "sorry / excuse me",
    domain: "greetings_politeness",
    day: 1,
    core: true,
    acceptLatin: ["ukacrad", "ukatsravad!"],
    exampleLatin: "Ukatsravad.",
    exampleEn: "Excuse me.",
  },
  {
    id: "nela",
    ka: "ნელა",
    latin: "nela",
    en: "slowly",
    domain: "greetings_politeness",
    day: 1,
    core: true,
    acceptLatin: ["nela tu sheidzleba", "nela, tu sheidzleba"],
    exampleLatin: "Nela, tu sheidzleba.",
    exampleEn: "Slowly, please.",
  },
  {
    id: "tu_sheidzleba",
    ka: "თუ შეიძლება",
    latin: "tu sheidzleba",
    en: "please / if possible",
    domain: "greetings_politeness",
    day: 1,
    core: true,
    acceptLatin: ["tu sheidzleba", "tusheidzleba"],
  },
  {
    id: "taksi",
    ka: "ტაქსი",
    latin: "taksi",
    en: "taxi",
    domain: "taxi_directions",
    day: 1,
    core: true,
    acceptLatin: ["taxi", "t'aksi"],
  },
  {
    id: "sastumro",
    ka: "სასტუმრო",
    latin: "sastumro",
    en: "hotel",
    domain: "hotel_stay",
    day: 1,
    core: true,
    acceptLatin: ["sast'umro", "sastumro"],
  },
  {
    id: "rezervatsia_makvs",
    ka: "რეზერვაცია მაქვს",
    latin: "rezervatsia makvs",
    en: "I have a reservation",
    domain: "hotel_stay",
    day: 1,
    core: true,
    acceptLatin: ["rezervacia makvs", "rezervatsia makvs", "me rezervatsia makvs"],
    exampleLatin: "Gamarjoba, rezervatsia makvs.",
    exampleEn: "Hello, I have a reservation.",
  },
  {
    id: "ori",
    ka: "ორი",
    latin: "ori",
    en: "two",
    domain: "hotel_stay",
    day: 1,
    core: true,
  },
  {
    id: "chven_ortni_vart",
    ka: "ჩვენ ორნი ვართ",
    latin: "chven ortni vart",
    en: "we are two",
    domain: "hotel_stay",
    day: 1,
    core: true,
    acceptLatin: ["chven ori vart", "chven ortni vart"],
  },
];

export function vocabForDay(day: number): GeorgiaVocabItem[] {
  return GEORGIA_VOCAB_ITEMS.filter((item) => item.day === day);
}

export function vocabById(id: string): GeorgiaVocabItem | undefined {
  return GEORGIA_VOCAB_ITEMS.find((item) => item.id === id);
}
