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
    whyTip:
      "Madloba after the bottle, not before. Script peek: tomorrow tap ყავა as q/k · a · v · a.",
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
    id: "taxi_hotel_band",
    day: 3,
    title: "Taxi, then hotel teach",
    whyTip: "Place words on signs match the sounds you say in latin.",
    teach: "Split day: Scene A is taxi only (taksi, sastumro, gaacheret, soft ramdeni ghirs). After signs, Scene B teaches the desk — javshani makvs, we are two, key, wifi, sauzme.",
    examples: [
      { usage: "Ride", ka: "ტაქსი", latin: "taksi", en: "taxi" },
      { usage: "Place", ka: "სასტუმრო", latin: "sastumro", en: "hotel" },
      { usage: "Stop", ka: "გააჩერეთ", latin: "gaacheret", en: "stop (please)" },
      { usage: "Price", ka: "რამდენი ღირს?", latin: "ramdeni ghirs", en: "how much?" },
      { usage: "Booking", ka: "ჯავშანი მაქვს", latin: "javshani makvs", en: "I have a reservation" },
      { usage: "Party", ka: "ჩვენ ორნი ვართ", latin: "chven ortni vart", en: "we are two" },
      { usage: "Room", ka: "გასაღები", latin: "gasaghebi", en: "key" },
      { usage: "Wifi", ka: "ვაი-ფაი", latin: "wifi", en: "wifi" },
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
        id: "d3_res",
        promptEn: "Desk asks how they can help. What would you say?",
        softHint: "Reservation phrase — j… form preferred.",
        meaningEn: "You were saying you have a reservation.",
        expectLatin: "javshani makvs",
        acceptLatin: ["rezervatsia makvs", "rezervacia makvs", "me rezervatsia makvs"],
      },
      {
        id: "d3_key",
        promptEn: "You need the room key. What would you say?",
        softHint: "Key word — ga…",
        meaningEn: "You were asking for the key.",
        expectLatin: "gasaghebi",
        acceptLatin: ["gasaghebebi"],
      },
    ],
  },
  {
    id: "reinforce_early",
    day: 4,
    title: "Taxi + hotel remix",
    whyTip: "Today is recycle — listen first, then show one line if you need it.",
    teach: "No new words. Taxi may offer water — answer with tsqali / ki / ara — then remix hotel key/wifi/sauzme.",
    examples: [
      { usage: "Taxi", ka: "ტაქსი", latin: "taksi", en: "taxi" },
      { usage: "Taxi", ka: "გააჩერეთ", latin: "gaacheret", en: "stop here" },
      { usage: "Drinks", ka: "წყალი", latin: "tsqali", en: "water" },
      { usage: "Hotel", ka: "გასაღები", latin: "gasaghebi", en: "key" },
      { usage: "Hotel", ka: "ვაი-ფაი", latin: "wifi", en: "wifi" },
      { usage: "Close", ka: "მადლობა", latin: "madloba", en: "thank you" },
    ],
    drills: [
      {
        id: "d4_water",
        promptEn: "The driver offers water. You want it. What would you say?",
        softHint: "Yes — or the water word.",
        meaningEn: "You were accepting water.",
        expectLatin: "tsqali",
        acceptLatin: ["ki", "tsqali", "ki tsqali"],
      },
      {
        id: "d4_wifi",
        promptEn: "Ask about the password for the lobby network. What would you say?",
        softHint: "Network / internet word from the hotel lines.",
        meaningEn: "You were asking for the lobby network.",
        expectLatin: "wifi",
        acceptLatin: ["wi fi", "wi-fi", "interneti", "wifi paroli"],
      },
    ],
  },
  {
    id: "cafe_pay",
    day: 5,
    title: "Café, bill & pay",
    whyTip: "Bill then card — angarishi, then baratit sheidzleba?",
    teach: "Number + drink + please. Point with es ra aris. Ask the bill (angarishi), then pay: baratit sheidzleba / karti / tanxa / soft cheki. How-much recycles from taxi.",
    examples: [
      { usage: "Order", ka: "ორი ჩაი", latin: "ori chai", en: "two teas" },
      { usage: "Point", ka: "ეს რა არის?", latin: "es ra aris", en: "what is this?" },
      { usage: "Bill", ka: "ანგარიში", latin: "angarishi", en: "the bill" },
      { usage: "Pay", ka: "ბარათით შეიძლება?", latin: "baratit sheidzleba", en: "can I pay by card?" },
      { usage: "Pay", ka: "ბარათი", latin: "karti", en: "card" },
      { usage: "Pay", ka: "თანხა", latin: "tanxa", en: "cash" },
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
        id: "d5_card",
        promptEn: "You want to pay by card. What would you say?",
        softHint: "Full card-pay ask — or the card noun.",
        meaningEn: "You were asking to pay by card.",
        expectLatin: "baratit sheidzleba",
        acceptLatin: ["baratit sheidzleba?", "karti", "barati", "karti tu sheidzleba"],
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
    id: "reinforce_pay_shop",
    day: 8,
    title: "Pay again (shop)",
    whyTip: "Same pay lines, new place — shop instead of café.",
    teach: "No new words. Reinforce café-taught pay (baratit sheidzleba / karti / tanxa) in a shop, plus early-band retest.",
    examples: [
      { usage: "Price", ka: "რამდენი ღირს?", latin: "ramdeni ghirs", en: "how much?" },
      { usage: "Pay", ka: "ბარათით შეიძლება?", latin: "baratit sheidzleba", en: "can I pay by card?" },
      { usage: "Pay", ka: "ბარათი", latin: "karti", en: "card" },
      { usage: "Pay", ka: "თანხა", latin: "tanxa", en: "cash" },
      { usage: "Bill", ka: "ანგარიში", latin: "angarishi", en: "the bill" },
      { usage: "Close", ka: "მადლობა", latin: "madloba", en: "thank you" },
    ],
    drills: [
      {
        id: "d8_price",
        promptEn: "You want the price of water. What would you say?",
        softHint: "How much…?",
        meaningEn: "You were asking how much it costs.",
        expectLatin: "ramdeni ghirs",
        acceptLatin: ["ramdeni girs"],
      },
      {
        id: "d8_card",
        promptEn: "You want to pay by card again. What would you say?",
        softHint: "Full card-pay ask — or the card noun.",
        meaningEn: "You were asking to pay by card.",
        expectLatin: "baratit sheidzleba",
        acceptLatin: ["baratit sheidzleba?", "karti", "barati", "karti tu sheidzleba"],
      },
    ],
  },
  {
    id: "mountain_taxi",
    day: 10,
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
    day: 12,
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
    id: "reinforce_mid",
    day: 7,
    title: "Early-band remix",
    whyTip: "Remix days hide the latin first — Hear, then reveal one line.",
    teach: "No new words. Remix café/bill and hotel/polite from the first week.",
    examples: [
      { usage: "Café", ka: "ორი ჩაი", latin: "ori chai", en: "two teas" },
      { usage: "Café", ka: "ანგარიში", latin: "angarishi", en: "the bill" },
      { usage: "Hotel", ka: "გასაღები", latin: "gasaghebi", en: "key" },
      { usage: "Hotel", ka: "ვაი-ფაი", latin: "wifi", en: "wifi" },
      { usage: "Close", ka: "მადლობა", latin: "madloba", en: "thank you" },
    ],
    drills: [
      {
        id: "d7_bill",
        promptEn: "Ask for the bill again. What would you say?",
        softHint: "Bill word.",
        meaningEn: "You wanted the bill.",
        expectLatin: "angarishi",
        acceptLatin: ["angarishi tu sheidzleba"],
      },
      {
        id: "d7_key",
        promptEn: "Ask for the key again. What would you say?",
        softHint: "Key word.",
        meaningEn: "You were asking for the key.",
        expectLatin: "gasaghebi",
      },
    ],
  },
  {
    id: "reinforce_transit",
    day: 11,
    title: "Transit + pay remix",
    whyTip: "Same trip words, new combination — listen before you peek.",
    teach: "No new words. Remix taxi/Gudauri and pay/bill.",
    examples: [
      { usage: "Taxi", ka: "გუდაური", latin: "gudauri", en: "Gudauri" },
      { usage: "Taxi", ka: "გააჩერეთ", latin: "gaacheret", en: "stop here" },
      { usage: "Pay", ka: "ბარათით შეიძლება?", latin: "baratit sheidzleba", en: "can I pay by card?" },
      { usage: "Pay", ka: "რამდენი ღირს?", latin: "ramdeni ghirs", en: "how much?" },
      { usage: "Close", ka: "მადლობა", latin: "madloba", en: "thank you" },
    ],
    drills: [
      {
        id: "d10_gudauri",
        promptEn: "Tell the driver the mountain town again. What would you say?",
        softHint: "Resort name from the transfer voucher.",
        meaningEn: "You were naming the ski-resort town.",
        expectLatin: "gudauri",
      },
      {
        id: "d10_card",
        promptEn: "Ask to pay by card again. What would you say?",
        softHint: "Card-pay ask.",
        meaningEn: "You were asking to pay by card.",
        expectLatin: "baratit sheidzleba",
        acceptLatin: ["baratit sheidzleba?", "karti"],
      },
    ],
  },
  {
    id: "rental_lift",
    day: 13,
    title: "Rental + lift",
    whyTip: "Board words (zoma, ghiaa) vs spoken rental ask — same trip, two surfaces.",
    teach: "Two kits and size at rental, then ski pass / sabagiro / ghiaa on the board.",
    examples: [
      { usage: "Need", ka: "გვჭირდება", latin: "gvchirdeba", en: "we need" },
      { usage: "Need", ka: "ორი კომპლექტი", latin: "ori komplekti", en: "two sets" },
      { usage: "Fit", ka: "ზომა", latin: "zoma", en: "size" },
      { usage: "Pass", ka: "სქი-პასი", latin: "ski pass", en: "ski pass" },
      { usage: "Lift", ka: "საბაგირო", latin: "sabagiro", en: "lift / cable car" },
      { usage: "Board", ka: "ღიაა?", latin: "ghiaa", en: "is it open?" },
    ],
    drills: [
      {
        id: "d12_two",
        promptEn: "Tell them you need two kits.",
        softHint: "Number + the kit/set word from today's lines.",
        meaningEn: "You needed two sets.",
        expectLatin: "ori komplekti",
        acceptLatin: ["gvchirdeba ori komplekti"],
      },
      {
        id: "d12_open",
        promptEn: "Ask if the run is open.",
        softHint: "Short open word — gh…",
        meaningEn: "You were asking if it is open.",
        expectLatin: "ghiaa",
        acceptLatin: ["gakhsnilia", "gaxsnilia", "ghiaa?", "gakhsnilia?"],
      },
    ],
  },
  {
    id: "reinforce_mountain",
    day: 14,
    title: "Mountain / pay / hotel remix",
    whyTip: "Consolidation before the late heavies — listen first.",
    teach: "No new words. Post-rental consolidation — remix rental/lift/where with hotel and pay. Dinner was already taught.",
    examples: [
      { usage: "Mountain", ka: "საბაგირო", latin: "sabagiro", en: "lift" },
      { usage: "Mountain", ka: "ორი კომპლექტი", latin: "ori komplekti", en: "two sets" },
      { usage: "Hotel", ka: "გასაღები", latin: "gasaghebi", en: "key" },
      { usage: "Pay", ka: "ბარათით შეიძლება?", latin: "baratit sheidzleba", en: "pay by card?" },
      { usage: "Close", ka: "მადლობა", latin: "madloba", en: "thank you" },
    ],
    drills: [
      {
        id: "d13_lift",
        promptEn: "Ask about the lift again. What would you say?",
        softHint: "Lift / cable-car word.",
        meaningEn: "You were naming the lift.",
        expectLatin: "sabagiro",
      },
      {
        id: "d13_card",
        promptEn: "Ask to pay by card again. What would you say?",
        softHint: "Card-pay ask.",
        meaningEn: "You were asking to pay by card.",
        expectLatin: "baratit sheidzleba",
        acceptLatin: ["baratit sheidzleba?", "karti"],
      },
    ],
  },
  {
    id: "dinner_exit",
    day: 9,
    title: "Dinner + checkout",
    whyTip: "First dinner teach before the mountain arc — nakhvamdis, not gagimarjos.",
    teach: "Order khachapuri/khinkali, ask the bill, then short checkout (gatsereba) and goodbye (nakhvamdis). Mountain days come after; late days reinforce only.",
    examples: [
      { usage: "Food", ka: "ხაჭაპური", latin: "khachapuri", en: "khachapuri" },
      { usage: "Food", ka: "ხინკალი", latin: "khinkali", en: "khinkali" },
      { usage: "Diet", ka: "ხორცის გარეშე", latin: "khortsis gareshe", en: "without meat" },
      { usage: "Bill", ka: "ანგარიში", latin: "angarishi", en: "the bill" },
      { usage: "Desk", ka: "გაწერა", latin: "gatsereba", en: "check-out" },
      { usage: "Close", ka: "ნახვამდის", latin: "nakhvamdis", en: "goodbye" },
    ],
    drills: [
      {
        id: "d14_order",
        promptEn: "Order the cheese-bread dish. What would you say?",
        softHint: "The cheese-bread word.",
        meaningEn: "You were ordering the cheese-bread dish.",
        expectLatin: "khachapuri",
        acceptLatin: ["erti khachapuri", "khachapuri tu sheidzleba"],
      },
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
        promptEn: "You're leaving. What would you say?",
        softHint: "Goodbye line — n… preferred.",
        meaningEn: "You were saying goodbye.",
        expectLatin: "nakhvamdis",
        acceptLatin: ["naxvamdis"],
      },
    ],
  },
  {
    id: "pharmacy",
    day: 15,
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
        id: "d15_med",
        promptEn: "Ask for medicine.",
        softHint: "Medicine word.",
        meaningEn: "You were asking for medicine.",
        expectLatin: "tsamali",
        acceptLatin: ["tsamali tu sheidzleba", "ts'amali"],
      },
      {
        id: "d15_head",
        promptEn: "Explain the problem lightly. What would you say?",
        softHint: "Headache phrase — or 'I feel unwell'.",
        meaningEn: "You were naming a headache or feeling unwell.",
        expectLatin: "tavis tkivili",
        acceptLatin: ["tavis t'kivili", "tsudad var", "tavis tkivili makvs"],
      },
    ],
  },
  {
    id: "reinforce_late_dinner",
    day: 16,
    title: "Dinner / checkout reinforce",
    whyTip: "Reinforce-only — same dinner and checkout lines, listen first.",
    teach: "No new words. Reinforce dinner/bill and checkout/goodbye first taught on day 9.",
    examples: [
      { usage: "Food", ka: "ხაჭაპური", latin: "khachapuri", en: "khachapuri" },
      { usage: "Bill", ka: "ანგარიში", latin: "angarishi", en: "the bill" },
      { usage: "Desk", ka: "გაწერა", latin: "gatsereba", en: "check-out" },
      { usage: "Close", ka: "ნახვამდის", latin: "nakhvamdis", en: "goodbye" },
      { usage: "Close", ka: "მადლობა", latin: "madloba", en: "thank you" },
    ],
    drills: [
      {
        id: "d16_bill",
        promptEn: "Ask for the bill again. What would you say?",
        softHint: "Bill word.",
        meaningEn: "You wanted the bill.",
        expectLatin: "angarishi",
      },
      {
        id: "d16_bye",
        promptEn: "You're leaving. What would you say?",
        softHint: "Goodbye line — n… preferred.",
        meaningEn: "You were saying goodbye.",
        expectLatin: "nakhvamdis",
        acceptLatin: ["naxvamdis"],
      },
    ],
  },
  {
    id: "reinforce_late_mountain",
    day: 17,
    title: "Where / repair remix",
    whyTip: "Tutor-flexible reinforce — recover weak spots.",
    teach: "No new words. Remix where/mountain and repair lines.",
    examples: [
      { usage: "Where", ka: "სად არის", latin: "sad aris", en: "where is" },
      { usage: "Where", ka: "ტუალეტი", latin: "tualeti", en: "toilet" },
      { usage: "Repair", ka: "ნელა", latin: "nela", en: "slowly" },
      { usage: "Repair", ka: "არ მესმის", latin: "ar mesmis", en: "I don't understand" },
      { usage: "Close", ka: "მადლობა", latin: "madloba", en: "thank you" },
    ],
    drills: [
      {
        id: "d17_where",
        promptEn: "Ask where the toilet is again.",
        softHint: "Where-is + toilet.",
        meaningEn: "You were asking where the toilet is.",
        expectLatin: "sad aris tualeti",
        acceptLatin: ["sad aris", "tualeti"],
      },
      {
        id: "d17_repair",
        promptEn: "They're talking too fast. What would you say?",
        softHint: "Slowly…",
        meaningEn: "You wanted them to speak slowly.",
        expectLatin: "nela",
        acceptLatin: ["nela tu sheidzleba"],
      },
    ],
  },
  {
    id: "reinforce_capstone",
    day: 18,
    title: "Trip close remix",
    whyTip: "Final reinforce before the last checkpoint.",
    teach: "No new words. Remix pharmacy and exit/goodbye.",
    examples: [
      { usage: "Health", ka: "აფთიაქი", latin: "aptiaki", en: "pharmacy" },
      { usage: "Health", ka: "წამალი", latin: "tsamali", en: "medicine" },
      { usage: "Close", ka: "ნახვამდის", latin: "nakhvamdis", en: "goodbye" },
      { usage: "Desk", ka: "გაწერა", latin: "gatsereba", en: "check-out" },
      { usage: "Close", ka: "მადლობა", latin: "madloba", en: "thank you" },
    ],
    drills: [
      {
        id: "d18_med",
        promptEn: "Ask for medicine again.",
        softHint: "Medicine word.",
        meaningEn: "You were asking for medicine.",
        expectLatin: "tsamali",
      },
      {
        id: "d18_bye",
        promptEn: "You're leaving for good. What would you say?",
        softHint: "Goodbye line.",
        meaningEn: "You were saying goodbye.",
        expectLatin: "nakhvamdis",
        acceptLatin: ["naxvamdis"],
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
