export interface GeorgiaLessonExample {
  ka: string;
  latin: string;
  en: string;
  /** Usage cluster label for layout (separate lines by usage). */
  usage: string;
}

export interface GeorgiaLessonDrill {
  id: string;
  promptEn: string;
  /** Soft hint — not the full answer. */
  softHint: string;
  /** Meaning restated when they miss. */
  meaningEn: string;
  expectLatin: string;
  acceptLatin?: string[];
  expectKa?: string;
}

export interface GeorgiaLesson {
  id: string;
  day: number;
  title: string;
  teach: string;
  /** Optional one-line tourist “why” tip (C16) — not a grammar lesson. */
  whyTip?: string;
  examples: GeorgiaLessonExample[];
  drills: GeorgiaLessonDrill[];
}

export const GEORGIA_LESSONS: GeorgiaLesson[] = [
  {
    id: "cabin_basics",
    day: 1,
    title: "Hello + drink pack",
    whyTip: "Thank after something is handed to you — madloba lands after the bottle, not before.",
    teach:
      "Cabin cart day. Greet with gamarjoba, thank with madloba, and point or say drinks: tsqali, sashmeli, qava (kava OK), chai, ghvino. Kartuli ar vitsi when stuck. Ki / ara for yes and no. Type latin — Listen plays Georgian.",
    examples: [
      { usage: "Greet", ka: "გამარჯობა", latin: "gamarjoba", en: "hello" },
      { usage: "Thank", ka: "მადლობა", latin: "madloba", en: "thank you" },
      { usage: "Yes / no", ka: "კი", latin: "ki", en: "yes" },
      { usage: "Yes / no", ka: "არა", latin: "ara", en: "no" },
      { usage: "Excuse me", ka: "უკაცრავად", latin: "ukatsravad", en: "excuse me / sorry" },
      { usage: "Please", ka: "თუ შეიძლება", latin: "tu sheidzleba", en: "please / if possible" },
      { usage: "Drinks", ka: "წყალი", latin: "tsqali", en: "water" },
      { usage: "Drinks", ka: "საჭმელი", latin: "sashmeli", en: "snack / food" },
      { usage: "Drinks", ka: "ყავა", latin: "qava", en: "coffee" },
      { usage: "Drinks", ka: "ჩაი", latin: "chai", en: "tea" },
      { usage: "Drinks", ka: "ღვინო", latin: "ghvino", en: "wine" },
      { usage: "Survival", ka: "ქართული არ ვიცი", latin: "kartuli ar vitsi", en: "I don't speak Georgian" },
    ],
    drills: [
      {
        id: "d1_greet",
        promptEn: "A flight attendant smiles at your row. What would you say?",
        softHint: "Starts with ga… — the hello you just heard.",
        meaningEn: "You were going for hello.",
        expectLatin: "gamarjoba",
        acceptLatin: ["gamarjoba!"],
        expectKa: "გამარჯობა",
      },
      {
        id: "d1_coffee",
        promptEn: "You want coffee from the cart. What would you say?",
        softHint: "The coffee word — starts with q… (or the k… form).",
        meaningEn: "You were asking for coffee.",
        expectLatin: "qava",
        acceptLatin: ["kava", "erti qava", "qava tu sheidzleba"],
        expectKa: "ყავა",
      },
      {
        id: "d1_water",
        promptEn: "You want water. What would you say? (pointing words OK)",
        softHint: "The drink word from the Drinks lines — starts with ts…",
        meaningEn: "You were asking for water.",
        expectLatin: "tsqali",
        acceptLatin: ["ts'qali", "tsota tsqali", "tsot'a tsqali", "erti tsqali", "tsqali tu sheidzleba"],
        expectKa: "წყალი",
      },
      {
        id: "d1_thanks",
        promptEn: "They hand you a bottle. What would you say?",
        softHint: "The thank-you line.",
        meaningEn: "You were saying thank you.",
        expectLatin: "madloba",
        acceptLatin: ["madloba!", "madlobt"],
        expectKa: "მადლობა",
      },
    ],
  },
  {
    id: "inflight_food",
    day: 2,
    title: "One coffee, please",
    whyTip: "Number + drink is one frozen order chunk: erti qava.",
    teach: "Reinforce Day-1 drinks with the order frame: erti / ori + drink (erti qava). Close with thanks or gemrielia — not a first coffee intro.",
    examples: [
      { usage: "Order", ka: "ერთი", latin: "erti", en: "one" },
      { usage: "Order", ka: "ერთი ყავა", latin: "erti qava", en: "one coffee" },
      { usage: "Drinks", ka: "ყავა", latin: "qava", en: "coffee" },
      { usage: "Drinks", ka: "ჩაი", latin: "chai", en: "tea" },
      { usage: "Drinks", ka: "წყალი", latin: "tsqali", en: "water" },
      { usage: "Polite", ka: "თუ შეიძლება", latin: "tu sheidzleba", en: "please" },
      { usage: "Yes / no", ka: "კი", latin: "ki", en: "yes" },
      { usage: "Yes / no", ka: "არა", latin: "ara", en: "no" },
      { usage: "React", ka: "გემრიელია", latin: "gemrielia", en: "it's delicious" },
      { usage: "React", ka: "მადლობა", latin: "madloba", en: "thank you" },
    ],
    drills: [
      {
        id: "d2_coffee",
        promptEn: "You want one coffee. What would you say?",
        softHint: "Number + drink.",
        meaningEn: "You were ordering one coffee.",
        expectLatin: "erti qava",
        acceptLatin: ["erti kava", "qava", "qava tu sheidzleba", "kava"],
      },
      {
        id: "d2_no",
        promptEn: "They offer wine. You don't want it. What would you say?",
        softHint: "The no word.",
        meaningEn: "You were refusing.",
        expectLatin: "ara",
      },
      {
        id: "d2_thanks",
        promptEn: "They hand you tea. What would you say?",
        softHint: "Thank-you line.",
        meaningEn: "You were saying thank you.",
        expectLatin: "madloba",
        acceptLatin: ["madloba!", "madlobt"],
      },
    ],
  },
  {
    id: "taxi_basics",
    day: 3,
    title: "Taxi words",
    whyTip: "Place words on signs match the sounds you say in latin.",
    teach: "Taxi, hotel, here, stop. Ask how much if you need to.",
    examples: [
      { usage: "Ride", ka: "ტაქსი", latin: "taksi", en: "taxi" },
      { usage: "Place", ka: "სასტუმრო", latin: "sastumro", en: "hotel" },
      { usage: "Here / there", ka: "აქ", latin: "aq", en: "here" },
      { usage: "Here / there", ka: "იქ", latin: "ik", en: "there" },
      { usage: "Stop", ka: "გააჩერეთ", latin: "gaacheret", en: "stop (please)" },
      { usage: "Price", ka: "რამდენი ღირს?", latin: "ramdeni ghirs", en: "how much?" },
    ],
    drills: [
      {
        id: "d3_hotel",
        promptEn: "The driver asks where. What would you say?",
        softHint: "Hotel word.",
        meaningEn: "You were saying hotel.",
        expectLatin: "sastumro",
        acceptLatin: ["sast'umro", "hotel sastumro"],
      },
      {
        id: "d3_stop",
        promptEn: "You're at the door. What would you say?",
        softHint: "Stop + here.",
        meaningEn: "You wanted to stop here.",
        expectLatin: "gaacheret",
        acceptLatin: ["gaacheret aq", "aq"],
      },
    ],
  },
  {
    id: "hotel_checkin",
    day: 4,
    title: "Check-in lines",
    whyTip: "Soft …ი shows up on door/noun words you’ve already seen (sastumro).",
    teach: "Prefer javshani makvs for reservation (rezervatsia makvs also fine). We are two, room, key, wifi.",
    examples: [
      { usage: "Arrive", ka: "გამარჯობა", latin: "gamarjoba", en: "hello" },
      { usage: "Booking", ka: "ჯავშანი მაქვს", latin: "javshani makvs", en: "I have a reservation" },
      { usage: "Booking", ka: "რეზერვაცია მაქვს", latin: "rezervatsia makvs", en: "I have a reservation (accept)" },
      { usage: "Party", ka: "ჩვენ ორნი ვართ", latin: "chven ortni vart", en: "we are two" },
      { usage: "Party", ka: "ორი", latin: "ori", en: "two" },
      { usage: "Room", ka: "ოთახი", latin: "otaghi", en: "room" },
      { usage: "Room", ka: "გასაღები", latin: "gasaghebi", en: "key" },
      { usage: "Wifi", ka: "ვაი-ფაი", latin: "wifi", en: "wifi" },
      { usage: "Meals", ka: "საუზმე", latin: "sauzme", en: "breakfast" },
      { usage: "Close", ka: "მადლობა", latin: "madloba", en: "thank you" },
    ],
    drills: [
      {
        id: "d4_res",
        promptEn: "Desk asks how they can help. What would you say?",
        softHint: "Reservation phrase — j… form preferred.",
        meaningEn: "You were saying you have a reservation.",
        expectLatin: "javshani makvs",
        acceptLatin: ["rezervatsia makvs", "rezervacia makvs", "me rezervatsia makvs"],
      },
      {
        id: "d4_two",
        promptEn: "They ask how many. What would you say?",
        softHint: "Two / we are two.",
        meaningEn: "You were saying there are two of you.",
        expectLatin: "ori",
        acceptLatin: ["chven ortni vart", "chven ori vart"],
      },
    ],
  },
  {
    id: "cafe_order",
    day: 5,
    title: "Café order",
    whyTip: "Ordering for two = number + drink (ori chai).",
    teach: "Number + drink + please. Point at a mystery dish with es ra aris. Bill (angarishi) still useful later.",
    examples: [
      { usage: "Order", ka: "ერთი ყავა", latin: "erti qava", en: "one coffee" },
      { usage: "Order", ka: "ორი ჩაი", latin: "ori chai", en: "two teas" },
      { usage: "Order", ka: "წყალი", latin: "tsqali", en: "water" },
      { usage: "Point", ka: "ეს რა არის?", latin: "es ra aris", en: "what is this?" },
      { usage: "Bill", ka: "ანგარიში", latin: "angarishi", en: "the bill" },
      { usage: "Close", ka: "მადლობა", latin: "madloba", en: "thank you" },
    ],
    drills: [
      {
        id: "d5_two_tea",
        promptEn: "Order two teas. What would you say?",
        softHint: "Number + the tea word from today's order lines.",
        meaningEn: "You were ordering two teas.",
        expectLatin: "ori chai",
        acceptLatin: ["ori chai tu sheidzleba"],
      },
      {
        id: "d5_what",
        promptEn: "You see a dish you don't know. What would you ask?",
        softHint: "Pointing question — what is this?",
        meaningEn: "You were asking what this is.",
        expectLatin: "es ra aris",
        acceptLatin: ["es ra aris?", "ra aris es"],
      },
    ],
  },
  {
    id: "repair_english",
    day: 6,
    title: "Can't speak Georgian?",
    whyTip: "Repair lines are frozen chunks — say the whole line, don’t invent grammar.",
    teach: "Ask for English, slowly, again, or write it. Ar vitsi = I don't know. Ar mesmis = I don't understand.",
    examples: [
      { usage: "Repair", ka: "ინგლისური იცით?", latin: "inglisuri itsit", en: "do you speak English?" },
      { usage: "Repair", ka: "ნელა", latin: "nela", en: "slowly" },
      { usage: "Repair", ka: "გაიმეორეთ", latin: "gaimeoret", en: "say it again" },
      { usage: "Repair", ka: "გადაწერეთ", latin: "gadatseret", en: "write it down" },
      { usage: "Repair", ka: "არ ვიცი", latin: "ar vitsi", en: "I don't know" },
      { usage: "Repair", ka: "არ მესმის", latin: "ar mesmis", en: "I don't understand" },
    ],
    drills: [
      {
        id: "d6_english",
        promptEn: "You're lost in the Georgian. What would you ask?",
        softHint: "English…?",
        meaningEn: "You were asking if they speak English.",
        expectLatin: "inglisuri itsit",
        acceptLatin: ["inglisuri", "inglisuri itsit?"],
      },
      {
        id: "d6_slowly",
        promptEn: "They're talking too fast. What would you say?",
        softHint: "Slowly…",
        meaningEn: "You wanted them to speak slowly.",
        expectLatin: "nela",
        acceptLatin: ["nela tu sheidzleba", "nela, tu sheidzleba"],
      },
    ],
  },
  {
    id: "shop_prices",
    day: 7,
    title: "How much?",
    whyTip: "Card/cash asks are fixed phrases (baratit sheidzleba?).",
    teach: "Ask price, say expensive, pay with baratit sheidzleba? / karti / tanxa, ask for a receipt (cheki). Souvenir is soft — not a core flashcard.",
    examples: [
      { usage: "Price", ka: "რამდენი ღირს?", latin: "ramdeni ghirs", en: "how much?" },
      { usage: "Price", ka: "ძვირია", latin: "dzviria", en: "expensive" },
      { usage: "Pay", ka: "ბარათით შეიძლება?", latin: "baratit sheidzleba", en: "can I pay by card?" },
      { usage: "Pay", ka: "ბარათი", latin: "karti", en: "card" },
      { usage: "Pay", ka: "თანხა", latin: "tanxa", en: "cash" },
      { usage: "Pay", ka: "ჩეკი", latin: "cheki", en: "receipt" },
    ],
    drills: [
      {
        id: "d7_price",
        promptEn: "You want the price of water. What would you say?",
        softHint: "How much…?",
        meaningEn: "You were asking how much it costs.",
        expectLatin: "ramdeni ghirs",
        acceptLatin: ["ramdeni girs"],
      },
      {
        id: "d7_card",
        promptEn: "You want to pay by card. What would you say?",
        softHint: "Full card-pay ask — or the card noun.",
        meaningEn: "You were asking to pay by card.",
        expectLatin: "baratit sheidzleba",
        acceptLatin: ["baratit sheidzleba?", "karti", "barati", "karti tu sheidzleba"],
      },
    ],
  },
  {
    id: "mountain_taxi",
    day: 8,
    title: "Gudauri & weather",
    whyTip: "Place names on vouchers look like what you say (gudauri).",
    teach: "Destination Gudauri, stop here, and soft weather: cold / snow / warm / good.",
    examples: [
      { usage: "Destination", ka: "გუდაური", latin: "gudauri", en: "Gudauri" },
      { usage: "Stop", ka: "გააჩერეთ აქ", latin: "gaacheret aq", en: "stop here" },
      { usage: "Weather", ka: "ცივი", latin: "tsivi", en: "cold" },
      { usage: "Weather", ka: "თოვლი", latin: "tovli", en: "snow" },
      { usage: "Weather", ka: "ცხელი", latin: "tskheli", en: "hot / warm" },
      { usage: "Weather", ka: "კარგი", latin: "kargi", en: "good" },
    ],
    drills: [
      {
        id: "d8_gudauri",
        promptEn: "Tell the driver where. What would you say?",
        softHint: "Resort name.",
        meaningEn: "You were naming the ski-resort town.",
        expectLatin: "gudauri",
      },
      {
        id: "d8_cold",
        promptEn: "It's freezing outside. What would you say?",
        softHint: "Cold weather word.",
        meaningEn: "You were saying it's cold.",
        expectLatin: "tsivi",
      },
    ],
  },
  {
    id: "directions",
    day: 9,
    title: "Left, right, where?",
    whyTip: "sad aris + place; toilet on the door has a cognate look.",
    teach: "Sad aris + place (café, toilet). Left, right, straight. Ticket word for later.",
    examples: [
      { usage: "Ask", ka: "სად არის", latin: "sad aris", en: "where is" },
      { usage: "Ask", ka: "სად არის ტუალეტი?", latin: "sad aris tualeti", en: "where is the toilet?" },
      { usage: "Turn", ka: "მარცხნივ", latin: "martskhali", en: "left" },
      { usage: "Turn", ka: "მარჯვნივ", latin: "marjvena", en: "right" },
      { usage: "Turn", ka: "პირდაპირ", latin: "pirdapir", en: "straight" },
      { usage: "Ticket", ka: "ბილეთი", latin: "bilieti", en: "ticket" },
    ],
    drills: [
      {
        id: "d9_where",
        promptEn: "Ask where the café is.",
        softHint: "Where-is phrase + the café place word.",
        meaningEn: "You were asking where the café is.",
        expectLatin: "sad aris kafe",
        acceptLatin: ["sad aris cafe", "sad aris"],
      },
      {
        id: "d9_left",
        promptEn: "They point left. Confirm the direction word.",
        softHint: "Left…",
        meaningEn: "You were saying left.",
        expectLatin: "martskhali",
        acceptLatin: ["marcxniv"],
      },
    ],
  },
  {
    id: "ski_rental",
    day: 10,
    title: "We need two sets",
    whyTip: "Board words (zoma) vs the spoken rental ask — same trip, two surfaces.",
    teach: "Gvchirdeba + ori komplekti. Size = zoma. Rental = dagireba.",
    examples: [
      { usage: "Need", ka: "გვჭირდება", latin: "gvchirdeba", en: "we need" },
      { usage: "Need", ka: "ორი კომპლექტი", latin: "ori komplekti", en: "two sets" },
      { usage: "Fit", ka: "ზომა", latin: "zoma", en: "size" },
      { usage: "Hire", ka: "დაქირავება", latin: "dagireba", en: "rental" },
    ],
    drills: [
      {
        id: "d10_two",
        promptEn: "Tell them you need two kits.",
        softHint: "Number + the kit/set word from today's lines.",
        meaningEn: "You needed two sets.",
        expectLatin: "ori komplekti",
        acceptLatin: ["gvchirdeba ori komplekti"],
      },
      {
        id: "d10_size",
        promptEn: "They ask about fit. What word do you need?",
        softHint: "Size…",
        meaningEn: "You were talking about size.",
        expectLatin: "zoma",
      },
    ],
  },
  {
    id: "lift_piste",
    day: 11,
    title: "Pass, open, help",
    whyTip: "Open/closed recycle on piste boards — same door words as the shop.",
    teach: "Ski pass, sabagiro (lift — not elevatori), ghiaa / daketilia, help (daxmareba / mishvelet / damekhmaret).",
    examples: [
      { usage: "Pass", ka: "სქი-პასი", latin: "ski pass", en: "ski pass" },
      { usage: "Lift", ka: "საბაგირო", latin: "sabagiro", en: "lift / cable car" },
      { usage: "Board", ka: "ღიაა?", latin: "ghiaa", en: "is it open?" },
      { usage: "Board", ka: "დაკეტილია", latin: "daketilia", en: "closed" },
      { usage: "Safety", ka: "დახმარება!", latin: "daxmareba", en: "help!" },
      { usage: "Weather", ka: "ცივი", latin: "tsivi", en: "cold" },
    ],
    drills: [
      {
        id: "d11_open",
        promptEn: "Ask if the run is open.",
        softHint: "Short open word — gh…",
        meaningEn: "You were asking if it is open.",
        expectLatin: "ghiaa",
        acceptLatin: ["gakhsnilia", "gaxsnilia", "ghiaa?", "gakhsnilia?"],
      },
      {
        id: "d11_help",
        promptEn: "Someone slips nearby. What would you shout?",
        softHint: "Help!",
        meaningEn: "You were calling for help.",
        expectLatin: "daxmareba",
        acceptLatin: ["daxmareba!", "mishvelet", "mishvelet!", "damekhmaret", "damekhmaret!"],
      },
    ],
  },
  {
    id: "pharmacy",
    day: 12,
    title: "Pharmacy politely",
    whyTip: "Humble health lines stay short and frozen.",
    teach: "Prefer aptiaki. Headache, tsudad var, medicine. Keep it humble.",
    examples: [
      { usage: "Place", ka: "აფთიაქი", latin: "aptiaki", en: "pharmacy" },
      { usage: "Need", ka: "თავის ტკივილი", latin: "tavis tkivili", en: "headache" },
      { usage: "Need", ka: "ცუდად ვარ", latin: "tsudad var", en: "I feel unwell" },
      { usage: "Need", ka: "წამალი", latin: "tsamali", en: "medicine" },
      { usage: "Polite", ka: "თუ შეიძლება", latin: "tu sheidzleba", en: "please" },
    ],
    drills: [
      {
        id: "d12_med",
        promptEn: "Ask for medicine.",
        softHint: "Medicine word.",
        meaningEn: "You were asking for medicine.",
        expectLatin: "tsamali",
        acceptLatin: ["tsamali tu sheidzleba", "ts'amali"],
      },
      {
        id: "d12_head",
        promptEn: "Explain the problem lightly. What would you say?",
        softHint: "Headache phrase — or 'I feel unwell'.",
        meaningEn: "You were naming a headache or feeling unwell.",
        expectLatin: "tavis tkivili",
        acceptLatin: ["tavis t'kivili", "tsudad var", "tavis tkivili makvs"],
      },
    ],
  },
  {
    id: "village_dinner",
    day: 13,
    title: "Local dinner",
    whyTip: "Without-meat is a chunk: khortsis gareshe.",
    teach: "Khachapuri, khinkali, beer or wine. Prefer khortsis gareshe for without meat. Delicious, bill.",
    examples: [
      { usage: "Food", ka: "ხაჭაპური", latin: "khachapuri", en: "khachapuri" },
      { usage: "Food", ka: "ხინკალი", latin: "khinkali", en: "khinkali" },
      { usage: "Diet", ka: "ხორცის გარეშე", latin: "khortsis gareshe", en: "without meat" },
      { usage: "Diet", ka: "ვეგეტარიანი", latin: "vegetariani", en: "vegetarian" },
      { usage: "Drink", ka: "ლუდი", latin: "ludi", en: "beer" },
      { usage: "Drink", ka: "ღვინო", latin: "ghvino", en: "wine" },
      { usage: "React", ka: "გემრიელია", latin: "gemrielia", en: "delicious" },
      { usage: "Bill", ka: "ანგარიში", latin: "angarishi", en: "the bill" },
    ],
    drills: [
      {
        id: "d13_order",
        promptEn: "Order the cheese-bread dish. What would you say?",
        softHint: "The cheese-bread word.",
        meaningEn: "You were ordering the cheese-bread dish.",
        expectLatin: "khachapuri",
        acceptLatin: ["erti khachapuri", "khachapuri tu sheidzleba"],
      },
      {
        id: "d13_bill",
        promptEn: "Ask for the bill.",
        softHint: "Bill word.",
        meaningEn: "You wanted the bill.",
        expectLatin: "angarishi",
        acceptLatin: ["angarishi tu sheidzleba"],
      },
    ],
  },
  {
    id: "capstone",
    day: 14,
    title: "Checkout & goodbye",
    whyTip: "Goodbye ≠ hello-reply — prefer nakhvamdis; gagimarjos answers gamarjoba.",
    teach: "Check-out and goodbye with nakhvamdis. Note: gagimarjos is a hello reply to gamarjoba — Soft Help if they mix them up.",
    examples: [
      { usage: "Desk", ka: "გაწერა", latin: "gatsereba", en: "check-out" },
      { usage: "Close", ka: "ნახვამდის", latin: "nakhvamdis", en: "goodbye" },
      { usage: "Close", ka: "მადლობა", latin: "madloba", en: "thank you" },
      { usage: "Reuse", ka: "გამარჯობა", latin: "gamarjoba", en: "hello" },
    ],
    drills: [
      {
        id: "d14_checkout",
        promptEn: "You're ready to leave the hotel. What would you ask for?",
        softHint: "Desk leave / end-of-stay word.",
        meaningEn: "You were asking to leave the hotel stay.",
        expectLatin: "gatsereba",
        acceptLatin: ["checkout", "check out"],
      },
      {
        id: "d14_bye",
        promptEn: "You're leaving the hotel. What would you say?",
        softHint: "Goodbye line — n… preferred.",
        meaningEn: "You were saying goodbye.",
        expectLatin: "nakhvamdis",
        acceptLatin: ["naxvamdis", "gagimarjos", "madloba gagimarjos"],
      },
    ],
  },
];

export function lessonById(id: string): GeorgiaLesson | undefined {
  return GEORGIA_LESSONS.find((lesson) => lesson.id === id);
}

export function lessonForDay(day: number): GeorgiaLesson | undefined {
  return GEORGIA_LESSONS.find((lesson) => lesson.day === day);
}
