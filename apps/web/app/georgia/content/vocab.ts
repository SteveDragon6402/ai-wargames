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
  // Day 1
  v({ id: "gamarjoba", ka: "გამარჯობა", latin: "gamarjoba", en: "hello", domain: "greetings_politeness", day: 1, core: true, acceptLatin: ["gamarjoba!"], exampleLatin: "Gamarjoba!", exampleEn: "Hello!" }),
  v({ id: "madloba", ka: "მადლობა", latin: "madloba", en: "thank you", domain: "greetings_politeness", day: 1, core: true, acceptLatin: ["madlobt", "madloba!"] }),
  v({ id: "ki", ka: "კი", latin: "ki", en: "yes", domain: "greetings_politeness", day: 1, core: true }),
  v({ id: "ara", ka: "არა", latin: "ara", en: "no", domain: "greetings_politeness", day: 1, core: true }),
  v({ id: "ukatsravad", ka: "უკაცრავად", latin: "ukatsravad", en: "sorry / excuse me", domain: "greetings_politeness", day: 1, core: true, acceptLatin: ["ukacrad"] }),
  v({ id: "nela", ka: "ნელა", latin: "nela", en: "slowly", domain: "greetings_politeness", day: 1, core: true, acceptLatin: ["nela tu sheidzleba", "nela, tu sheidzleba"] }),
  v({ id: "tu_sheidzleba", ka: "თუ შეიძლება", latin: "tu sheidzleba", en: "please / if possible", domain: "greetings_politeness", day: 1, core: true }),
  v({ id: "taksi", ka: "ტაქსი", latin: "taksi", en: "taxi", domain: "taxi_directions", day: 1, core: true, acceptLatin: ["taxi", "t'aksi"] }),
  v({ id: "sastumro", ka: "სასტუმრო", latin: "sastumro", en: "hotel", domain: "hotel_stay", day: 1, core: true, acceptLatin: ["sast'umro"] }),
  v({ id: "rezervatsia_makvs", ka: "რეზერვაცია მაქვს", latin: "rezervatsia makvs", en: "I have a reservation", domain: "hotel_stay", day: 1, core: true, acceptLatin: ["rezervacia makvs", "me rezervatsia makvs"] }),
  v({ id: "ori", ka: "ორი", latin: "ori", en: "two", domain: "hotel_stay", day: 1, core: true }),
  v({ id: "chven_ortni_vart", ka: "ჩვენ ორნი ვართ", latin: "chven ortni vart", en: "we are two", domain: "hotel_stay", day: 1, core: true, acceptLatin: ["chven ori vart"] }),

  // Day 2
  v({ id: "wifi", ka: "ვაი-ფაი", latin: "wifi", en: "wifi", domain: "hotel_stay", day: 2, core: true, acceptLatin: ["wi fi", "wi-fi", "interneti"] }),
  v({ id: "kodi", ka: "კოდი", latin: "kodi", en: "code / password", domain: "hotel_stay", day: 2, core: true }),
  v({ id: "sauzme", ka: "საუზმე", latin: "sauzme", en: "breakfast", domain: "hotel_stay", day: 2, core: true, acceptLatin: ["sashualeebi", "sashualebi"] }),
  v({ id: "gasaghebi", ka: "გასაღები", latin: "gasaghebi", en: "key", domain: "hotel_stay", day: 2, core: true, acceptLatin: ["gasaghebebi"] }),
  v({ id: "otaghi", ka: "ოთახი", latin: "otaghi", en: "room", domain: "hotel_stay", day: 2, core: true }),
  v({ id: "sad_aris_wifi", ka: "სად არის ვაი-ფაი?", latin: "sad aris wifi", en: "where is the wifi?", domain: "hotel_stay", day: 2, core: true, acceptLatin: ["sad aris wi fi", "sad aris interneti"] }),

  // Day 3
  v({ id: "sad_aris", ka: "სად არის", latin: "sad aris", en: "where is", domain: "taxi_directions", day: 3, core: true }),
  v({ id: "abazana", ka: "აბაზანა", latin: "abazana", en: "bathroom", domain: "hotel_stay", day: 3, core: true }),
  v({ id: "kafe", ka: "კაფე", latin: "kafe", en: "café", domain: "food_drink", day: 3, core: true, acceptLatin: ["cafe"] }),
  v({ id: "magazia", ka: "მაღაზია", latin: "magazia", en: "shop", domain: "shopping_money", day: 3, core: true }),
  v({ id: "aq", ka: "აქ", latin: "aq", en: "here", domain: "taxi_directions", day: 3, core: true }),
  v({ id: "ik", ka: "იქ", latin: "ik", en: "there", domain: "taxi_directions", day: 3, core: true }),

  // Day 4
  v({ id: "qava", ka: "ყავა", latin: "qava", en: "coffee", domain: "food_drink", day: 4, core: true, acceptLatin: ["kava"] }),
  v({ id: "chai", ka: "ჩაი", latin: "chai", en: "tea", domain: "food_drink", day: 4, core: true }),
  v({ id: "tsqali", ka: "წყალი", latin: "tsqali", en: "water", domain: "food_drink", day: 4, core: true, acceptLatin: ["ts'qali", "wyali"] }),
  v({ id: "erti_qava", ka: "ერთი ყავა", latin: "erti qava", en: "one coffee", domain: "food_drink", day: 4, core: true, acceptLatin: ["erti kava"] }),
  v({ id: "ori_chai", ka: "ორი ჩაი", latin: "ori chai", en: "two teas", domain: "food_drink", day: 4, core: true }),
  v({ id: "gemrielia", ka: "გემრიელია", latin: "gemrielia", en: "it's delicious", domain: "food_drink", day: 4, core: true, acceptLatin: ["dzalian gemrielia"] }),

  // Day 5
  v({ id: "ramdeni_ghirs", ka: "რამდენი ღირს?", latin: "ramdeni ghirs", en: "how much does it cost?", domain: "shopping_money", day: 5, core: true, acceptLatin: ["ramdeni girs"] }),
  v({ id: "karti", ka: "ბარათი", latin: "karti", en: "card", domain: "shopping_money", day: 5, core: true, acceptLatin: ["barati"] }),
  v({ id: "tanxa", ka: "თანხა", latin: "tanxa", en: "cash", domain: "shopping_money", day: 5, core: true, acceptLatin: ["iazherebi", "nali"] }),
  v({ id: "dzviria", ka: "ძვირია", latin: "dzviria", en: "it's expensive", domain: "shopping_money", day: 5, core: true }),
  v({ id: "tsqali_buy", ka: "წყალი", latin: "tsqali", en: "water (to buy)", domain: "shopping_money", day: 5, core: true }),
  v({ id: "suveniri", ka: "სუვენირი", latin: "suveniri", en: "souvenir", domain: "shopping_money", day: 5, core: true }),

  // Day 6
  v({ id: "uetsxo", ka: "უეცხო", latin: "uetsxo", en: "without meat", domain: "food_drink", day: 6, core: true, acceptLatin: ["uetsxo", "without meat"] }),
  v({ id: "vegetariani", ka: "ვეგეტარიანი", latin: "vegetariani", en: "vegetarian", domain: "food_drink", day: 6, core: true }),
  v({ id: "angarishi", ka: "ანგარიში", latin: "angarishi", en: "the bill", domain: "food_drink", day: 6, core: true, acceptLatin: ["angarishi tu sheidzleba"] }),
  v({ id: "ghvino", ka: "ღვინო", latin: "ghvino", en: "wine", domain: "food_drink", day: 6, core: true }),
  v({ id: "puri", ka: "პური", latin: "puri", en: "bread", domain: "food_drink", day: 6, core: true }),
  v({ id: "es_ra_aris", ka: "ეს რა არის?", latin: "es ra aris", en: "what is this?", domain: "food_drink", day: 6, core: true }),

  // Day 7 repair
  v({ id: "gaimeoret", ka: "გაიმეორეთ", latin: "gaimeoret", en: "say it again / repeat", domain: "greetings_politeness", day: 7, core: true, acceptLatin: ["gaimeore"] }),
  v({ id: "gadatseret", ka: "გადაწერეთ", latin: "gadatseret", en: "write it down please", domain: "greetings_politeness", day: 7, core: true, acceptLatin: ["gadatseret tu sheidzleba"] }),
  v({ id: "ar_vitsi", ka: "არ ვიცი", latin: "ar vitsi", en: "I don't know", domain: "greetings_politeness", day: 7, core: true }),
  v({ id: "inglisuri", ka: "ინგლისური", latin: "inglisuri", en: "English", domain: "greetings_politeness", day: 7, core: true, acceptLatin: ["inglisuri itsit"] }),

  // Day 8
  v({ id: "gudauri", ka: "გუდაური", latin: "gudauri", en: "Gudauri", domain: "taxi_directions", day: 8, core: true }),
  v({ id: "gaacheret", ka: "გააჩერეთ", latin: "gaacheret", en: "stop here", domain: "taxi_directions", day: 8, core: true, acceptLatin: ["gaacheret aq"] }),
  v({ id: "aeroporti", ka: "აეროპორტი", latin: "aeroporti", en: "airport", domain: "taxi_directions", day: 8, core: true, acceptLatin: ["aeroport'i"] }),
  v({ id: "ramdeni_khania", ka: "რამდენი ხანია?", latin: "ramdeni khania", en: "how long does it take?", domain: "taxi_directions", day: 8, core: true }),

  // Day 9
  v({ id: "martskhali", ka: "მარცხნივ", latin: "martskhali", en: "left", domain: "taxi_directions", day: 9, core: true, acceptLatin: ["marcxniv"] }),
  v({ id: "marjvena", ka: "მარჯვნივ", latin: "marjvena", en: "right", domain: "taxi_directions", day: 9, core: true }),
  v({ id: "pirdapir", ka: "პირდაპირ", latin: "pirdapir", en: "straight", domain: "taxi_directions", day: 9, core: true, acceptLatin: ["p'irdap'ir"] }),
  v({ id: "bilieti", ka: "ბილეთი", latin: "bilieti", en: "ticket", domain: "taxi_directions", day: 9, core: true, acceptLatin: ["biliet'i"] }),
  v({ id: "marshrutka", ka: "მარშრუტკა", latin: "marshrutka", en: "marshrutka / minibus", domain: "taxi_directions", day: 9, core: true }),

  // Day 10
  v({ id: "dagireba", ka: "დაქირავება", latin: "dagireba", en: "rental / to rent", domain: "ski_mountain", day: 10, core: true, acceptLatin: ["dakireba"] }),
  v({ id: "tusehi", ka: "თხილამურები", latin: "tusehi", en: "skis", domain: "ski_mountain", day: 10, core: true, acceptLatin: ["tkhilamurebi", "skis"] }),
  v({ id: "zoma", ka: "ზომა", latin: "zoma", en: "size", domain: "ski_mountain", day: 10, core: true }),
  v({ id: "ori_komplekti", ka: "ორი კომპლექტი", latin: "ori komplekti", en: "two sets", domain: "ski_mountain", day: 10, core: true }),
  v({ id: "gvchirdeba", ka: "გვჭირდება", latin: "gvchirdeba", en: "we need", domain: "ski_mountain", day: 10, core: true }),

  // Day 11
  v({ id: "ski_pass", ka: "სქი-პასი", latin: "ski pass", en: "ski pass", domain: "ski_mountain", day: 11, core: true, acceptLatin: ["skipasi", "ski-pass", "pasi"] }),
  v({ id: "elevatori", ka: "ელევატორი", latin: "elevatori", en: "lift", domain: "ski_mountain", day: 11, core: true }),
  v({ id: "gakhsnilia", ka: "გახსნილია", latin: "gakhsnilia", en: "it is open", domain: "ski_mountain", day: 11, core: true, acceptLatin: ["gaxsnilia"] }),
  v({ id: "daketilia", ka: "დაკეტილია", latin: "daketilia", en: "it is closed", domain: "ski_mountain", day: 11, core: true }),
  v({ id: "daxmareba", ka: "დახმარება", latin: "daxmareba", en: "help", domain: "ski_mountain", day: 11, core: true, acceptLatin: ["daxmareba!"] }),
  v({ id: "tsivi", ka: "ცივი", latin: "tsivi", en: "cold", domain: "health_weather", day: 11, core: true }),

  // Day 12
  v({ id: "apteka", ka: "აფთიაქი", latin: "apteka", en: "pharmacy", domain: "health_weather", day: 12, core: true, acceptLatin: ["ap'teka"] }),
  v({ id: "tavis_tkivili", ka: "თავის ტკივილი", latin: "tavis tkivili", en: "headache", domain: "health_weather", day: 12, core: true, acceptLatin: ["tavis t'kivili"] }),
  v({ id: "tsqali_med", ka: "წამალი", latin: "tsamali", en: "medicine", domain: "health_weather", day: 12, core: true, acceptLatin: ["ts'amali", "wamali"] }),
  v({ id: "sitsive", ka: "სიცივე", latin: "sitsive", en: "cold (illness/chill)", domain: "health_weather", day: 12, core: true }),
  v({ id: "ekimi", ka: "ექიმი", latin: "ekimi", en: "doctor", domain: "health_weather", day: 12, core: true }),

  // Day 13 local food stretch
  v({ id: "khachapuri", ka: "ხაჭაპური", latin: "khachapuri", en: "khachapuri", domain: "food_drink", day: 13, core: true }),
  v({ id: "khinkali", ka: "ხინკალი", latin: "khinkali", en: "khinkali", domain: "food_drink", day: 13, core: true }),
  v({ id: "ludi", ka: "ლუდი", latin: "ludi", en: "beer", domain: "food_drink", day: 13, core: true }),
  v({ id: "shokoladi", ka: "შოკოლადი", latin: "shokoladi", en: "chocolate", domain: "shopping_money", day: 13, core: true }),

  // Day 14 stretch
  v({ id: "gagimarjos", ka: "გაგიმარჯოს", latin: "gagimarjos", en: "goodbye / take care", domain: "greetings_politeness", day: 14, core: true, acceptLatin: ["nakhvamdis", "naxvamdis"] }),
  v({ id: "check_out", ka: "გაწერა", latin: "gatsereba", en: "check-out", domain: "hotel_stay", day: 14, core: true, acceptLatin: ["checkout", "check out"] }),
];

export function vocabForDay(day: number): GeorgiaVocabItem[] {
  return GEORGIA_VOCAB_ITEMS.filter((item) => item.day === day);
}

export function vocabById(id: string): GeorgiaVocabItem | undefined {
  return GEORGIA_VOCAB_ITEMS.find((item) => item.id === id);
}

/** Prior-day core items for SRS injection (newest first preference handled by caller). */
export function vocabBeforeDay(day: number): GeorgiaVocabItem[] {
  return GEORGIA_VOCAB_ITEMS.filter((item) => item.core && item.day < day && item.day >= 1);
}
