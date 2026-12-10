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
  acceptLatin?: string[];
  exampleLatin?: string;
  exampleEn?: string;
}

function v(
  partial: GeorgiaVocabItem,
): GeorgiaVocabItem {
  return partial;
}

export const GEORGIA_VOCAB_ITEMS: GeorgiaVocabItem[] = [
  // Day 1 — cabin
  v({ id: "gamarjoba", ka: "გამარჯობა", latin: "gamarjoba", en: "hello", domain: "greetings_politeness", day: 1, core: true, acceptLatin: ["gamarjoba!"], exampleLatin: "Gamarjoba!", exampleEn: "Hello!" }),
  v({ id: "madloba", ka: "მადლობა", latin: "madloba", en: "thank you", domain: "greetings_politeness", day: 1, core: true, acceptLatin: ["madlobt", "madloba!", "gmadlobt", "gmadloba", "ki madloba", "ki, madloba"] }),
  v({ id: "ki", ka: "კი", latin: "ki", en: "yes", domain: "greetings_politeness", day: 1, core: true }),
  v({ id: "ara", ka: "არა", latin: "ara", en: "no", domain: "greetings_politeness", day: 1, core: true }),
  v({ id: "ukatsravad", ka: "უკაცრავად", latin: "ukatsravad", en: "sorry / excuse me", domain: "greetings_politeness", day: 1, core: true, acceptLatin: ["ukacrad"] }),
  v({ id: "tu_sheidzleba", ka: "თუ შეიძლება", latin: "tu sheidzleba", en: "please / if possible", domain: "greetings_politeness", day: 1, core: true }),
  v({ id: "tsqali", ka: "წყალი", latin: "tsqali", en: "water", domain: "food_drink", day: 1, core: true, acceptLatin: ["ts'qali", "wyali", "tsota tsqali"] }),
  v({ id: "sashmeli", ka: "საჭმელი", latin: "sashmeli", en: "snack / food", domain: "food_drink", day: 1, core: true, acceptLatin: ["sachmeli"] }),
  v({ id: "qava", ka: "ყავა", latin: "qava", en: "coffee", domain: "food_drink", day: 1, core: true, acceptLatin: ["kava"] }),
  v({ id: "chai", ka: "ჩაი", latin: "chai", en: "tea", domain: "food_drink", day: 1, core: true }),
  v({ id: "ghvino", ka: "ღვინო", latin: "ghvino", en: "wine", domain: "food_drink", day: 1, core: true, acceptLatin: ["ghvino tu sheidzleba"] }),
  v({ id: "kartuli_ar_vitsi", ka: "ქართული არ ვიცი", latin: "kartuli ar vitsi", en: "I don't speak Georgian", domain: "greetings_politeness", day: 1, core: true, acceptLatin: ["kartuli ar vici", "ar vitsi kartuli"] }),

  // Day 2 — order frame (+ light ori foreshadow)
  v({ id: "erti_qava", ka: "ერთი ყავა", latin: "erti qava", en: "one coffee", domain: "food_drink", day: 2, core: true, acceptLatin: ["erti kava"] }),
  v({ id: "gemrielia", ka: "გემრიელია", latin: "gemrielia", en: "it's delicious", domain: "food_drink", day: 2, core: true, acceptLatin: ["dzalian gemrielia"] }),
  v({ id: "erti", ka: "ერთი", latin: "erti", en: "one", domain: "food_drink", day: 2, core: true }),
  v({ id: "ori_d2", ka: "ორი", latin: "ori", en: "two", domain: "food_drink", day: 2, core: true }),

  // Day 3 — taxi
  v({ id: "taksi", ka: "ტაქსი", latin: "taksi", en: "taxi", domain: "taxi_directions", day: 3, core: true, acceptLatin: ["taxi", "t'aksi"] }),
  v({ id: "sastumro", ka: "სასტუმრო", latin: "sastumro", en: "hotel", domain: "hotel_stay", day: 3, core: true, acceptLatin: ["sast'umro"] }),
  v({ id: "aq", ka: "აქ", latin: "aq", en: "here", domain: "taxi_directions", day: 3, core: true }),
  v({ id: "ik", ka: "იქ", latin: "ik", en: "there", domain: "taxi_directions", day: 3, core: true }),
  v({ id: "gaacheret", ka: "გააჩერეთ", latin: "gaacheret", en: "stop here", domain: "taxi_directions", day: 3, core: true, acceptLatin: ["gaacheret aq"] }),
  v({ id: "ramdeni_ghirs", ka: "რამდენი ღირს?", latin: "ramdeni ghirs", en: "how much does it cost?", domain: "shopping_money", day: 3, core: true, acceptLatin: ["ramdeni girs"] }),

  // Day 3 — hotel (present teach with taxi)
  v({
    id: "javshani_makvs",
    ka: "ჯავშანი მაქვს",
    latin: "javshani makvs",
    en: "I have a reservation",
    domain: "hotel_stay",
    day: 3,
    core: true,
    acceptLatin: ["rezervatsia makvs", "rezervacia makvs", "me rezervatsia makvs"],
  }),
  v({
    id: "rezervatsia_makvs",
    ka: "რეზერვაცია მაქვს",
    latin: "rezervatsia makvs",
    en: "I have a reservation",
    domain: "hotel_stay",
    day: 3,
    core: false,
    acceptLatin: ["javshani makvs", "rezervacia makvs"],
  }),
  v({ id: "ori", ka: "ორი", latin: "ori", en: "two", domain: "hotel_stay", day: 3, core: true }),
  v({ id: "chven_ortni_vart", ka: "ჩვენ ორნი ვართ", latin: "chven ortni vart", en: "we are two", domain: "hotel_stay", day: 3, core: true, acceptLatin: ["chven ori vart"] }),
  v({ id: "otaghi", ka: "ოთახი", latin: "otaghi", en: "room", domain: "hotel_stay", day: 3, core: true }),
  v({ id: "gasaghebi", ka: "გასაღები", latin: "gasaghebi", en: "key", domain: "hotel_stay", day: 3, core: true, acceptLatin: ["gasaghebebi"] }),
  v({ id: "wifi", ka: "ვაი-ფაი", latin: "wifi", en: "wifi", domain: "hotel_stay", day: 3, core: true, acceptLatin: ["wi fi", "wi-fi", "interneti"] }),
  v({ id: "sauzme", ka: "საუზმე", latin: "sauzme", en: "breakfast", domain: "hotel_stay", day: 3, core: false }),

  // Day 5 — café + bill + pay cluster (shop teach canceled; pay folded here)
  v({ id: "ori_chai", ka: "ორი ჩაი", latin: "ori chai", en: "two teas", domain: "food_drink", day: 5, core: true }),
  v({ id: "erti_qava_d5", ka: "ერთი ყავა", latin: "erti qava", en: "one coffee", domain: "food_drink", day: 5, core: true, acceptLatin: ["erti kava"] }),
  v({ id: "angarishi", ka: "ანგარიში", latin: "angarishi", en: "the bill", domain: "food_drink", day: 5, core: true, acceptLatin: ["angarishi tu sheidzleba", "angarishi, tu sheidzleba", "angarishi gtxovt", "angarishi, gtxovt"] }),
  v({ id: "kafe", ka: "კაფე", latin: "kafe", en: "café", domain: "food_drink", day: 5, core: true, acceptLatin: ["cafe"] }),
  v({ id: "puri_cafe", ka: "პური", latin: "puri", en: "bread", domain: "food_drink", day: 5, core: false }),
  v({ id: "es_ra_aris", ka: "ეს რა არის?", latin: "es ra aris", en: "what is this?", domain: "food_drink", day: 5, core: true, acceptLatin: ["es ra aris?", "ra aris es"] }),
  v({ id: "karti", ka: "ბარათი", latin: "karti", en: "card", domain: "shopping_money", day: 5, core: true, acceptLatin: ["barati"] }),
  v({ id: "baratit_sheidzleba", ka: "ბარათით შეიძლება?", latin: "baratit sheidzleba", en: "can I pay by card?", domain: "shopping_money", day: 5, core: true, acceptLatin: ["baratit sheidzleba?", "karti tu sheidzleba"] }),
  v({ id: "tanxa", ka: "თანხა", latin: "tanxa", en: "cash", domain: "shopping_money", day: 5, core: true, acceptLatin: ["iazherebi", "nali"] }),
  v({ id: "dzviria", ka: "ძვირია", latin: "dzviria", en: "it's expensive", domain: "shopping_money", day: 5, core: true }),
  v({ id: "cheki", ka: "ჩეკი", latin: "cheki", en: "receipt", domain: "shopping_money", day: 5, core: true, acceptLatin: ["cheki tu sheidzleba"] }),
  v({ id: "suveniri", ka: "სუვენირი", latin: "suveniri", en: "souvenir", domain: "shopping_money", day: 5, core: false }),
  v({ id: "magazia", ka: "მაღაზია", latin: "magazia", en: "shop", domain: "shopping_money", day: 5, core: false }),
  v({ id: "ghiaa_d7", ka: "ღიაა", latin: "ghiaa", en: "open (door sign)", domain: "shopping_money", day: 5, core: false, acceptLatin: ["gakhsnilia"] }),

  // Day 6 — repair / English?
  v({ id: "nela", ka: "ნელა", latin: "nela", en: "slowly", domain: "greetings_politeness", day: 6, core: true, acceptLatin: ["nela tu sheidzleba", "nela, tu sheidzleba"] }),
  v({ id: "gaimeoret", ka: "გაიმეორეთ", latin: "gaimeoret", en: "say it again / repeat", domain: "greetings_politeness", day: 6, core: true, acceptLatin: ["gaimeore"] }),
  v({ id: "gadatseret", ka: "გადაწერეთ", latin: "gadatseret", en: "write it down please", domain: "greetings_politeness", day: 6, core: true, acceptLatin: ["gadatseret tu sheidzleba"] }),
  v({ id: "ar_vitsi", ka: "არ ვიცი", latin: "ar vitsi", en: "I don't know", domain: "greetings_politeness", day: 6, core: true }),
  v({ id: "ar_mesmis", ka: "არ მესმის", latin: "ar mesmis", en: "I don't understand", domain: "greetings_politeness", day: 6, core: true, acceptLatin: ["ar mesmis?"] }),
  v({ id: "inglisuri", ka: "ინგლისური იცით?", latin: "inglisuri itsit", en: "do you speak English?", domain: "greetings_politeness", day: 6, core: true, acceptLatin: ["inglisuri", "inglisuri itsit?", "inglisuri itsit"] }),

  // Day 10 — mountain taxi / weather
  v({ id: "gudauri", ka: "გუდაური", latin: "gudauri", en: "Gudauri", domain: "taxi_directions", day: 10, core: true }),
  v({ id: "aeroporti", ka: "აეროპორტი", latin: "aeroporti", en: "airport", domain: "taxi_directions", day: 10, core: false, acceptLatin: ["aeroport'i"] }),
  v({ id: "ramdeni_khania", ka: "რამდენი ხანია?", latin: "ramdeni khania", en: "how long does it take?", domain: "taxi_directions", day: 10, core: true }),
  v({ id: "tsivi", ka: "ცივი", latin: "tsivi", en: "cold", domain: "health_weather", day: 10, core: true }),
  v({ id: "tskheli", ka: "ცხელი", latin: "tskheli", en: "hot / warm", domain: "health_weather", day: 10, core: true }),
  v({ id: "kargi", ka: "კარგი", latin: "kargi", en: "good", domain: "greetings_politeness", day: 10, core: true }),
  v({ id: "tovli", ka: "თოვლი", latin: "tovli", en: "snow", domain: "health_weather", day: 10, core: true, acceptLatin: ["tovliani"] }),

  // Day 12 — directions
  v({ id: "sad_aris", ka: "სად არის", latin: "sad aris", en: "where is", domain: "taxi_directions", day: 12, core: true }),
  v({ id: "martskhali", ka: "მარცხნივ", latin: "martskhali", en: "left", domain: "taxi_directions", day: 12, core: true, acceptLatin: ["marcxniv"] }),
  v({ id: "marjvena", ka: "მარჯვნივ", latin: "marjvena", en: "right", domain: "taxi_directions", day: 12, core: true }),
  v({ id: "pirdapir", ka: "პირდაპირ", latin: "pirdapir", en: "straight", domain: "taxi_directions", day: 12, core: true, acceptLatin: ["p'irdap'ir"] }),
  v({ id: "bilieti", ka: "ბილეთი", latin: "bilieti", en: "ticket", domain: "taxi_directions", day: 12, core: true, acceptLatin: ["biliet'i"] }),
  v({ id: "marshrutka", ka: "მარშრუტკა", latin: "marshrutka", en: "marshrutka / minibus", domain: "taxi_directions", day: 12, core: false }),
  v({ id: "tualeti", ka: "ტუალეტი", latin: "tualeti", en: "toilet / WC", domain: "taxi_directions", day: 12, core: true, acceptLatin: ["sad aris tualeti", "tualeti?"] }),

  // Day 13 — rental
  v({ id: "dagireba", ka: "დაქირავება", latin: "dagireba", en: "rental / to rent", domain: "ski_mountain", day: 13, core: true, acceptLatin: ["dakireba"] }),
  v({ id: "tusehi", ka: "თხილამურები", latin: "tusehi", en: "skis", domain: "ski_mountain", day: 13, core: true, acceptLatin: ["tkhilamurebi", "skis"] }),
  v({ id: "zoma", ka: "ზომა", latin: "zoma", en: "size", domain: "ski_mountain", day: 13, core: true }),
  v({ id: "ori_komplekti", ka: "ორი კომპლექტი", latin: "ori komplekti", en: "two sets", domain: "ski_mountain", day: 13, core: true }),
  v({ id: "gvchirdeba", ka: "გვჭირდება", latin: "gvchirdeba", en: "we need", domain: "ski_mountain", day: 13, core: true }),

  // Day 13 — lift (with rental)
  v({ id: "ski_pass", ka: "სქი-პასი", latin: "ski pass", en: "ski pass", domain: "ski_mountain", day: 13, core: true, acceptLatin: ["skipasi", "ski-pass", "pasi", "abonementi"] }),
  v({ id: "sabagiro", ka: "საბაგირო", latin: "sabagiro", en: "lift / cable car", domain: "ski_mountain", day: 13, core: true, acceptLatin: ["sad aris sabagiro"] }),
  v({ id: "elevatori", ka: "ელევატორი", latin: "elevatori", en: "elevator (not ski lift)", domain: "ski_mountain", day: 13, core: false }),
  v({ id: "ghiaa", ka: "ღიაა", latin: "ghiaa", en: "open", domain: "ski_mountain", day: 13, core: true, acceptLatin: ["gakhsnilia", "gaxsnilia"] }),
  v({ id: "gakhsnilia", ka: "გახსნილია", latin: "gakhsnilia", en: "it is open", domain: "ski_mountain", day: 13, core: false, acceptLatin: ["ghiaa", "gaxsnilia"] }),
  v({ id: "daketilia", ka: "დაკეტილია", latin: "daketilia", en: "it is closed", domain: "ski_mountain", day: 13, core: true, acceptLatin: ["dakhurulia"] }),
  v({ id: "daxmareba", ka: "დახმარება", latin: "daxmareba", en: "help", domain: "ski_mountain", day: 13, core: true, acceptLatin: ["daxmareba!", "mishvelet", "mishvelet!", "damekhmaret", "damekhmaret!"] }),

  // Day 15 — pharmacy (after post-12 consolidation + dinner teach)
  v({ id: "aptiaki", ka: "აფთიაქი", latin: "aptiaki", en: "pharmacy", domain: "health_weather", day: 15, core: true, acceptLatin: ["apteka", "ap'teka", "sad aris aptiaki"] }),
  v({ id: "apteka", ka: "აფთიაქი", latin: "apteka", en: "pharmacy", domain: "health_weather", day: 15, core: false, acceptLatin: ["aptiaki"] }),
  v({ id: "tavis_tkivili", ka: "თავის ტკივილი", latin: "tavis tkivili", en: "headache", domain: "health_weather", day: 15, core: true, acceptLatin: ["tavis t'kivili", "tavis tkivili makvs"] }),
  v({ id: "tsqali_med", ka: "წამალი", latin: "tsamali", en: "medicine", domain: "health_weather", day: 15, core: true, acceptLatin: ["ts'amali", "wamali"] }),
  v({ id: "tsudad_var", ka: "ცუდად ვარ", latin: "tsudad var", en: "I feel unwell", domain: "health_weather", day: 15, core: true }),
  v({ id: "sitsive", ka: "სიცივე", latin: "sitsive", en: "cold (illness/chill)", domain: "health_weather", day: 15, core: false }),
  v({ id: "ekimi", ka: "ექიმი", latin: "ekimi", en: "doctor", domain: "health_weather", day: 15, core: false }),

  // Day 9 — dinner + checkout first teach
  v({ id: "khachapuri", ka: "ხაჭაპური", latin: "khachapuri", en: "khachapuri", domain: "food_drink", day: 9, core: true }),
  v({ id: "khinkali", ka: "ხინკალი", latin: "khinkali", en: "khinkali", domain: "food_drink", day: 9, core: true }),
  v({ id: "ludi", ka: "ლუდი", latin: "ludi", en: "beer", domain: "food_drink", day: 9, core: true }),
  v({ id: "khortsis_gareshe", ka: "ხორცის გარეშე", latin: "khortsis gareshe", en: "without meat", domain: "food_drink", day: 9, core: true, acceptLatin: ["vegetariani", "vegetariani var", "uetsxo"] }),
  v({ id: "uetsxo", ka: "უეცხო", latin: "uetsxo", en: "without meat (avoid)", domain: "food_drink", day: 9, core: false, acceptLatin: ["khortsis gareshe", "vegetariani"] }),
  v({ id: "vegetariani", ka: "ვეგეტარიანი", latin: "vegetariani", en: "vegetarian", domain: "food_drink", day: 9, core: true, acceptLatin: ["vegetariani var", "khortsis gareshe"] }),
  v({ id: "ghvino_d13", ka: "ღვინო", latin: "ghvino", en: "wine", domain: "food_drink", day: 9, core: true, acceptLatin: ["erti ghvino"] }),

  // Day 9 — checkout / exit with dinner
  v({ id: "nakhvamdis", ka: "ნახვამდის", latin: "nakhvamdis", en: "goodbye", domain: "greetings_politeness", day: 9, core: true, acceptLatin: ["naxvamdis", "gagimarjos"] }),
  v({ id: "gagimarjos", ka: "გაგიმარჯოს", latin: "gagimarjos", en: "hello reply (to gamarjoba)", domain: "greetings_politeness", day: 9, core: false }),
  v({ id: "check_out", ka: "გაწერა", latin: "gatsereba", en: "check-out", domain: "hotel_stay", day: 9, core: true, acceptLatin: ["checkout", "check out"] }),
  v({ id: "taksi_d14", ka: "ტაქსი", latin: "taksi", en: "taxi", domain: "taxi_directions", day: 9, core: true, acceptLatin: ["taxi"] }),
  v({ id: "madloba_d14", ka: "მადლობა", latin: "madloba", en: "thank you", domain: "greetings_politeness", day: 9, core: true }),
  v({ id: "wifi_d14", ka: "ვაი-ფაი", latin: "wifi", en: "wifi", domain: "hotel_stay", day: 9, core: false, acceptLatin: ["wi fi", "wi-fi", "interneti"] }),
];

/** Teach/C days use that day's deck; pure R days remix prior core bands. */
export function vocabForDay(day: number): GeorgiaVocabItem[] {
  const rBands: Record<number, number[]> = {
    4: [1, 2, 3],
    7: [1, 3, 5],
    8: [1, 3, 5],
    11: [3, 5, 9, 10],
    14: [5, 9, 10, 13],
    16: [3, 5, 9],
    17: [6, 10, 12, 13],
    18: [5, 6, 9, 15],
  };
  if (rBands[day]) {
    const days = rBands[day]!;
    return GEORGIA_VOCAB_ITEMS.filter((item) => item.core && days.includes(item.day));
  }
  return GEORGIA_VOCAB_ITEMS.filter((item) => item.day === day);
}

export function vocabById(id: string): GeorgiaVocabItem | undefined {
  return GEORGIA_VOCAB_ITEMS.find((item) => item.id === id);
}

/** Best-effort English gloss for a latin phrase (exact, then first-token match). */
export function glossEnForLatin(latin: string): string | undefined {
  const needle = latin.trim().toLowerCase().replace(/\s+/g, " ");
  if (!needle) return undefined;
  const exact = GEORGIA_VOCAB_ITEMS.find(
    (item) =>
      item.latin.toLowerCase() === needle ||
      item.acceptLatin?.some((form) => form.toLowerCase().replace(/\s+/g, " ") === needle),
  );
  if (exact) return exact.en;
  const first = needle.split(" ")[0] ?? "";
  if (first.length < 3) return undefined;
  return GEORGIA_VOCAB_ITEMS.find((item) => item.latin.toLowerCase() === first)?.en;
}

/** Prior-day core items for SRS injection (newest first preference handled by caller). */
export function vocabBeforeDay(day: number): GeorgiaVocabItem[] {
  return GEORGIA_VOCAB_ITEMS.filter((item) => item.core && item.day < day && item.day >= 1);
}

/** Core vocab taught on or before this day (productive latin). */
export function vocabThroughDay(day: number): GeorgiaVocabItem[] {
  return GEORGIA_VOCAB_ITEMS.filter((item) => item.core && item.day >= 1 && item.day <= day);
}
