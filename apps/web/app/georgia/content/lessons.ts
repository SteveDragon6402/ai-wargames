export interface GeorgiaLesson {
  id: string;
  day: number;
  title: string;
  teach: string;
  examples: { ka: string; latin: string; en: string }[];
}

export const GEORGIA_LESSONS: GeorgiaLesson[] = [
  {
    id: "greetings",
    day: 1,
    title: "Hello, please, thank you",
    teach:
      "Start every encounter with gamarjoba. Close with madloba. Ki and ara are yes and no. When you need attention, ukatsravad. If someone speaks too fast: nela, tu sheidzleba. Type latin for now — recognize Mkhedruli on signs.",
    examples: [
      { ka: "გამარჯობა", latin: "gamarjoba", en: "hello" },
      { ka: "მადლობა", latin: "madloba", en: "thank you" },
      { ka: "უკაცრავად", latin: "ukatsravad", en: "excuse me" },
      { ka: "ნელა, თუ შეიძლება", latin: "nela, tu sheidzleba", en: "slowly, please" },
    ],
  },
  {
    id: "wifi_breakfast",
    day: 2,
    title: "Wifi and breakfast",
    teach: "Ask where wifi is, ask for the code (kodi), then ask for breakfast (sauzme) for two.",
    examples: [
      { ka: "სად არის ვაი-ფაი?", latin: "sad aris wifi", en: "where is the wifi?" },
      { ka: "კოდი, თუ შეიძლება", latin: "kodi, tu sheidzleba", en: "the code, please" },
      { ka: "საუზმე", latin: "sauzme", en: "breakfast" },
    ],
  },
  {
    id: "where_is",
    day: 3,
    title: "Where is…?",
    teach: "Sad aris + place. Bathroom is abazana, café is kafe, shop is magazia. Aq is here, ik is there.",
    examples: [
      { ka: "სად არის აბაზანა?", latin: "sad aris abazana", en: "where is the bathroom?" },
      { ka: "სად არის კაფე?", latin: "sad aris kafe", en: "where is the café?" },
    ],
  },
  {
    id: "ordering",
    day: 4,
    title: "One X, please",
    teach: "Number + drink + tu sheidzleba. Erti qava, ori chai, tsqali. Close with madloba or gemrielia.",
    examples: [
      { ka: "ერთი ყავა, თუ შეიძლება", latin: "erti qava, tu sheidzleba", en: "one coffee, please" },
      { ka: "ორი ჩაი", latin: "ori chai", en: "two teas" },
    ],
  },
  {
    id: "prices",
    day: 5,
    title: "How much?",
    teach: "Ramdeni ghirs? for price. Answer with karti (card) or tanxa (cash). Dzviria means it’s expensive.",
    examples: [
      { ka: "რამდენი ღირს?", latin: "ramdeni ghirs", en: "how much?" },
      { ka: "ბარათი", latin: "karti", en: "card" },
      { ka: "ძვირია", latin: "dzviria", en: "expensive" },
    ],
  },
  {
    id: "bill",
    day: 6,
    title: "Dietary need and the bill",
    teach: "Uetsxo / vegetariani for diet. Angarishi, tu sheidzleba for the bill. Es ra aris? if you don’t know a dish.",
    examples: [
      { ka: "ვეგეტარიანი", latin: "vegetariani", en: "vegetarian" },
      { ka: "ანგარიში, თუ შეიძლება", latin: "angarishi, tu sheidzleba", en: "the bill, please" },
    ],
  },
  {
    id: "repair",
    day: 7,
    title: "When you get stuck",
    teach: "Nela (slowly), gaimeoret (repeat), gadatseret (write it), ar vitsi (I don’t know). These unlock every other scenario.",
    examples: [
      { ka: "გაიმეორეთ", latin: "gaimeoret", en: "say it again" },
      { ka: "გადაწერეთ", latin: "gadatseret", en: "write it down" },
      { ka: "არ ვიცი", latin: "ar vitsi", en: "I don’t know" },
    ],
  },
  {
    id: "destinations",
    day: 8,
    title: "Destination + stop here",
    teach: "Say the place name clearly: Gudauri. When you arrive: gaacheret or gaacheret aq.",
    examples: [
      { ka: "გუდაური", latin: "gudauri", en: "Gudauri" },
      { ka: "გააჩერეთ აქ", latin: "gaacheret aq", en: "stop here" },
    ],
  },
  {
    id: "directions",
    day: 9,
    title: "Left, right, straight",
    teach: "Martskhali left, marjvena right, pirdapir straight. Bilieti is ticket; marshrutka is the shared van.",
    examples: [
      { ka: "მარცხნივ", latin: "martskhali", en: "left" },
      { ka: "მარჯვნივ", latin: "marjvena", en: "right" },
      { ka: "პირდაპირ", latin: "pirdapir", en: "straight" },
    ],
  },
  {
    id: "we_need",
    day: 10,
    title: "We need…",
    teach: "Gvchirdeba (we need) + ori komplekti. Zoma for size. Dagireba for rental.",
    examples: [
      { ka: "გვჭირდება ორი კომპლექტი", latin: "gvchirdeba ori komplekti", en: "we need two sets" },
      { ka: "ზომა", latin: "zoma", en: "size" },
    ],
  },
  {
    id: "ski_pass",
    day: 11,
    title: "Pass, open, help",
    teach: "Ski pass at the window. Gakhsnilia open, daketilia closed. Daxmareba for help. Tsivi = cold.",
    examples: [
      { ka: "სქი-პასი", latin: "ski pass", en: "ski pass" },
      { ka: "გახსნილია?", latin: "gakhsnilia", en: "is it open?" },
      { ka: "დახმარება!", latin: "daxmareba", en: "help!" },
    ],
  },
  {
    id: "pharmacy",
    day: 12,
    title: "Pharmacy basics",
    teach: "Apteka. Tavis tkivili for headache. Tsamali for medicine. Keep it humble — tourist phrases, not a diagnosis.",
    examples: [
      { ka: "აფთიაქი", latin: "apteka", en: "pharmacy" },
      { ka: "თავის ტკივილი", latin: "tavis tkivili", en: "headache" },
      { ka: "წამალი", latin: "tsamali", en: "medicine" },
    ],
  },
  {
    id: "combine",
    day: 13,
    title: "Reuse under noise",
    teach: "No new grammar — stack ordering + shopping. Local stretch words: khachapuri, khinkali, ludi, shokoladi.",
    examples: [
      { ka: "ხაჭაპური", latin: "khachapuri", en: "khachapuri" },
      { ka: "ხინკალი", latin: "khinkali", en: "khinkali" },
    ],
  },
  {
    id: "capstone",
    day: 14,
    title: "Strategy reminder",
    teach: "Greet, ask, repair, thank. New stretch: gatsereba (check-out) and gagimarjos (goodbye). Everything else is review.",
    examples: [
      { ka: "გაწერა", latin: "gatsereba", en: "check-out" },
      { ka: "გაგიმარჯოს", latin: "gagimarjos", en: "goodbye" },
    ],
  },
];

export function lessonById(id: string): GeorgiaLesson | undefined {
  return GEORGIA_LESSONS.find((lesson) => lesson.id === id);
}
