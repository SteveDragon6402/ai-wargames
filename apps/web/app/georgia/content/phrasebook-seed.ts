import type { GeorgiaPhrase } from "../lib/save";

/** Curriculum phrasebook seed (~55 lines from ski vocab map). latin primary. */
export interface PhrasebookSeedLine {
  latin: string;
  en: string;
  ka?: string;
  group: "always" | "food" | "getting_around" | "hotel_money" | "mountain_health";
}

export const GEORGIA_PHRASEBOOK_SEED: PhrasebookSeedLine[] = [
  // Always useful
  { group: "always", latin: "gamarjoba", en: "hello", ka: "გამარჯობა" },
  { group: "always", latin: "madloba", en: "thank you", ka: "მადლობა" },
  { group: "always", latin: "madlobt", en: "thank you (polite)", ka: "მადლობთ" },
  { group: "always", latin: "tu sheidzleba", en: "please / if possible", ka: "თუ შეიძლება" },
  { group: "always", latin: "ki", en: "yes", ka: "კი" },
  { group: "always", latin: "ara", en: "no", ka: "არა" },
  { group: "always", latin: "ukatsravad", en: "excuse me / sorry", ka: "უკაცრავად" },
  { group: "always", latin: "kartuli ar vitsi", en: "I don't speak Georgian", ka: "ქართული არ ვიცი" },
  { group: "always", latin: "inglisuri itsit", en: "do you speak English?", ka: "ინგლისური იცით?" },
  { group: "always", latin: "nela, tu sheidzleba", en: "slowly, please", ka: "ნელა, თუ შეიძლება" },
  { group: "always", latin: "gaimeoret, tu sheidzleba", en: "say that again, please", ka: "გაიმეორეთ, თუ შეიძლება" },
  { group: "always", latin: "ar mesmis", en: "I don't understand", ka: "არ მესმის" },
  { group: "always", latin: "gadatseret, tu sheidzleba", en: "write it down, please", ka: "გადაწერეთ, თუ შეიძლება" },
  { group: "always", latin: "nakhvamdis", en: "goodbye", ka: "ნახვამდის" },

  // Drinks & food
  { group: "food", latin: "tsqali, tu sheidzleba", en: "water, please", ka: "წყალი, თუ შეიძლება" },
  { group: "food", latin: "erti qava, tu sheidzleba", en: "one coffee, please", ka: "ერთი ყავა, თუ შეიძლება" },
  { group: "food", latin: "ori chai, tu sheidzleba", en: "two teas, please", ka: "ორი ჩაი, თუ შეიძლება" },
  { group: "food", latin: "erti ghvino", en: "one wine", ka: "ერთი ღვინო" },
  { group: "food", latin: "sashmeli, tu sheidzleba", en: "a snack / food, please", ka: "საჭმელი, თუ შეიძლება" },
  { group: "food", latin: "es ra aris", en: "what is this?", ka: "ეს რა არის?" },
  { group: "food", latin: "meniu, tu sheidzleba", en: "the menu, please", ka: "მენიუ, თუ შეიძლება" },
  { group: "food", latin: "angarishi, tu sheidzleba", en: "the bill, please", ka: "ანგარიში, თუ შეიძლება" },
  { group: "food", latin: "gemrielia", en: "it's delicious", ka: "გემრიელია" },
  { group: "food", latin: "khortsis gareshe", en: "without meat", ka: "ხორცის გარეშე" },
  { group: "food", latin: "vegetariani var", en: "I'm vegetarian", ka: "ვეგეტარიანი ვარ" },
  { group: "food", latin: "erti khachapuri", en: "one khachapuri", ka: "ერთი ხაჭაპური" },
  { group: "food", latin: "khinkali, tu sheidzleba", en: "khinkali, please", ka: "ხინკალი, თუ შეიძლება" },

  // Getting around
  { group: "getting_around", latin: "taksi", en: "taxi", ka: "ტაქსი" },
  { group: "getting_around", latin: "sastumro", en: "hotel", ka: "სასტუმრო" },
  { group: "getting_around", latin: "gudauri, tu sheidzleba", en: "to Gudauri, please", ka: "გუდაური, თუ შეიძლება" },
  { group: "getting_around", latin: "gaacheret aq", en: "stop here", ka: "გააჩერეთ აქ" },
  { group: "getting_around", latin: "ramdeni ghirs", en: "how much does it cost?", ka: "რამდენი ღირს?" },
  { group: "getting_around", latin: "ramdeni khania", en: "how long does it take?", ka: "რამდენი ხანია?" },
  { group: "getting_around", latin: "sad aris tualeti", en: "where is the toilet?", ka: "სად არის ტუალეტი?" },
  { group: "getting_around", latin: "sad aris sabagiro", en: "where is the lift?", ka: "სად არის საბაგირო?" },
  { group: "getting_around", latin: "martskhali", en: "left", ka: "მარცხნივ" },
  { group: "getting_around", latin: "marjvena", en: "right", ka: "მარჯვნივ" },
  { group: "getting_around", latin: "pirdapir", en: "straight", ka: "პირდაპირ" },
  { group: "getting_around", latin: "shors aris", en: "is it far?", ka: "შორს არის?" },

  // Hotel & money
  { group: "hotel_money", latin: "javshani makvs", en: "I have a reservation", ka: "ჯავშანი მაქვს" },
  { group: "hotel_money", latin: "chven ortni vart", en: "we are two", ka: "ჩვენ ორნი ვართ" },
  { group: "hotel_money", latin: "gasaghebi, tu sheidzleba", en: "the key, please", ka: "გასაღები, თუ შეიძლება" },
  { group: "hotel_money", latin: "wifi paroli", en: "wifi password?", ka: "ვაი-ფაი პაროლი?" },
  { group: "hotel_money", latin: "sauzme shedis", en: "is breakfast included?", ka: "საუზმე შედის?" },
  { group: "hotel_money", latin: "baratit sheidzleba", en: "can I pay by card?", ka: "ბარათით შეიძლება?" },
  { group: "hotel_money", latin: "tanxa", en: "cash", ka: "თანხა" },
  { group: "hotel_money", latin: "karti", en: "card", ka: "ბარათი" },
  { group: "hotel_money", latin: "cheki, tu sheidzleba", en: "receipt, please", ka: "ჩეკი, თუ შეიძლება" },
  { group: "hotel_money", latin: "dzviria", en: "it's expensive", ka: "ძვირია" },
  { group: "hotel_money", latin: "gatsereba", en: "check-out", ka: "გაწერა" },

  // Mountain & health
  { group: "mountain_health", latin: "gvchirdeba ori komplekti", en: "we need two sets", ka: "გვჭირდება ორი კომპლექტი" },
  { group: "mountain_health", latin: "zoma", en: "size", ka: "ზომა" },
  { group: "mountain_health", latin: "ski pass", en: "ski pass", ka: "სქი-პასი" },
  { group: "mountain_health", latin: "ghiaa", en: "open?", ka: "ღიაა?" },
  { group: "mountain_health", latin: "daketilia", en: "closed", ka: "დაკეტილია" },
  { group: "mountain_health", latin: "daxmareba", en: "help!", ka: "დახმარება!" },
  { group: "mountain_health", latin: "mishvelet", en: "help me!", ka: "მიშველეთ!" },
  { group: "mountain_health", latin: "aptiaki sad aris", en: "where is the pharmacy?", ka: "აფთიაქი სად არის?" },
  { group: "mountain_health", latin: "tavis tkivili makvs", en: "I have a headache", ka: "თავის ტკივილი მაქვს" },
  { group: "mountain_health", latin: "tsudad var", en: "I feel unwell", ka: "ცუდად ვარ" },
  { group: "mountain_health", latin: "tsamali, tu sheidzleba", en: "medicine, please", ka: "წამალი, თუ შეიძლება" },
  { group: "mountain_health", latin: "tsivi", en: "cold", ka: "ცივი" },
  { group: "mountain_health", latin: "tovli", en: "snow", ka: "თოვლი" },
  { group: "mountain_health", latin: "kargi", en: "good / OK", ka: "კარგი" },
];

/** Convert seed lines into saveable phrases (source: curriculum). */
export function phrasebookSeedAsPhrases(): Omit<GeorgiaPhrase, "id">[] {
  return GEORGIA_PHRASEBOOK_SEED.map((line) => ({
    ka: line.ka ?? "",
    latin: line.latin,
    en: line.en,
    day: 0,
    source: "curriculum",
  }));
}

export function findPhrasebookSeed(latin: string): PhrasebookSeedLine | undefined {
  const key = latin.trim().toLowerCase();
  return GEORGIA_PHRASEBOOK_SEED.find((p) => p.latin.toLowerCase() === key);
}
