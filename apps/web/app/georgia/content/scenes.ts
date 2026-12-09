/** Contained AI roleplay scenes (Day 1 = one; Day 2+ = A + B). */

import { getGeorgiaDayPlan, planSceneIds } from "./plan";
import { georgiaObjectsByIds, type GeorgiaPointObject } from "./objects";

export type GeorgiaNpcRole =
  | "cabin_crew"
  | "meal_crew"
  | "taxi_driver"
  | "hotel_desk"
  | "cafe_server"
  | "shopkeeper"
  | "rental_clerk"
  | "lift_attendant"
  | "pharmacist"
  | "waiter";

export interface GeorgiaSceneGoal {
  id: string;
  label: string;
  /** Soft description for the tutor — never read aloud as a checklist. */
  note: string;
  /** Soft / bonus aim — not required for day finish misses. */
  optional?: boolean;
  /** Latin forms that earn this goal client-side (no LLM). */
  cueLatin?: string[];
  /** Vocab id for flashcard / SRS gap seeding when unmet. */
  vocabId?: string;
}

export interface GeorgiaScene {
  id: string;
  day: number;
  place: string;
  title: string;
  framing: string;
  role: GeorgiaNpcRole;
  npcName: string;
  character: string;
  /** NPC portrait under /georgia/people/. */
  portrait: string;
  /** Clickable pointing object ids (see content/objects). */
  objectIds?: string[];
  /** Opening context for the talk API. */
  context: string;
  /** Vocab the student should stay inside (latin forms). */
  allowedLatin: string[];
  goals: GeorgiaSceneGoal[];
  speakFirst: boolean;
  endLabel: string;
}

/** Portrait path for a hear/character key. */
export function portraitForCharacter(character: string): string {
  const known = new Set([
    "attendant",
    "driver",
    "desk",
    "barista",
    "shop",
    "rental",
    "lift",
    "pharmacist",
    "waiter",
  ]);
  const key = known.has(character) ? character : "attendant";
  return `/georgia/people/${key}.jpg`;
}

/** Resolved pointing objects for a scene (empty if none attached). */
export function sceneObjects(scene: GeorgiaScene): GeorgiaPointObject[] {
  return georgiaObjectsByIds(scene.objectIds ?? []);
}

export const GEORGIA_SCENES: GeorgiaScene[] = [
  {
    id: "cabin_day1",
    day: 1,
    place: "cabin",
    title: "On the flight",
    framing: "Cabin seat. The cart arrives — water, snack, coffee, tea, wine. Type latin Georgian; pointing works.",
    role: "cabin_crew",
    npcName: "Flight attendant",
    character: "attendant",
    portrait: "/georgia/people/attendant.jpg",
    objectIds: ["tsqali", "sashmeli", "qava", "chai", "ghvino"],
    context:
      "SCENE: airplane cabin to Georgia. You are the flight attendant with a drink cart (water, snack, coffee, tea, wine). Beginner tourist. Short warm latin Georgian — NEVER English in parentheses. Goals: greet, ask for at least one drink/snack (pointing OK), please or thanks, yes/no to an offer. Call hand_object when you give them something (tsqali/qava/chai/ghvino/sashmeli). Wind down when aims are met.",
    allowedLatin: [
      "gamarjoba",
      "madloba",
      "ki",
      "ara",
      "ukatsravad",
      "tu sheidzleba",
      "tsqali",
      "tsot'a tsqali",
      "sashmeli",
      "qava",
      "kava",
      "chai",
      "ghvino",
      "kartuli ar vitsi",
      "erti",
    ],
    goals: [
      { id: "greet", label: "Say hello", note: "They greet you (gamarjoba).", cueLatin: ["gamarjoba"], vocabId: "gamarjoba" },
      {
        id: "ask_drink",
        label: "Ask for a drink or snack",
        note: "They ask for water, snack, coffee, tea, or wine (pointing OK).",
        cueLatin: ["tsqali", "sashmeli", "qava", "kava", "chai", "ghvino", "tsot'a tsqali"],
        vocabId: "tsqali",
      },
      {
        id: "please_or_thanks",
        label: "Please or thanks",
        note: "They use tu sheidzleba or madloba.",
        cueLatin: ["tu sheidzleba", "madloba", "madlobt"],
        vocabId: "madloba",
      },
      { id: "yes_no", label: "Answer yes or no", note: "They use ki or ara.", cueLatin: ["ki", "ara"], vocabId: "ki" },
    ],
    speakFirst: true,
    endLabel: "That's enough for now",
  },
  {
    id: "inflight_meal_day2",
    day: 2,
    place: "cabin",
    title: "In-flight meal",
    framing: "Meal service. Order with erti + drink if you can — recycle yesterday's cart words.",
    role: "meal_crew",
    npcName: "Cabin crew",
    character: "attendant",
    portrait: "/georgia/people/attendant.jpg",
    objectIds: ["qava", "chai", "tsqali", "sashmeli", "ghvino"],
    context:
      "SCENE: in-flight meal cart. Offer drinks/snack. Push erti qava / coffee/tea/water. Beginner latin Georgian only — no English glosses. Goals: order a drink, accept/refuse, thanks. hand_object when giving drinks.",
    allowedLatin: [
      "gamarjoba",
      "madloba",
      "tu sheidzleba",
      "qava",
      "kava",
      "chai",
      "tsqali",
      "ghvino",
      "ki",
      "ara",
      "erti",
      "erti qava",
      "gemrielia",
    ],
    goals: [
      {
        id: "order_drink",
        label: "Order a drink",
        note: "They order coffee/tea/water (erti qava welcome).",
        cueLatin: ["qava", "chai", "tsqali", "erti qava", "kava"],
        vocabId: "erti_qava",
      },
      { id: "accept_refuse", label: "Accept or refuse", note: "They say ki or ara to an offer.", cueLatin: ["ki", "ara"], vocabId: "ki" },
      { id: "thanks", label: "Thank", note: "They say madloba.", cueLatin: ["madloba"], vocabId: "madloba" },
    ],
    speakFirst: true,
    endLabel: "Next cabin beat →",
  },
  {
    id: "cabin_reinforce_day2",
    day: 2,
    place: "cabin",
    title: "Second offer",
    framing: "A second pass — refuse wine or take a snack, then thank. Mostly Day-1 recycle.",
    role: "cabin_crew",
    npcName: "Flight attendant",
    character: "attendant",
    portrait: "/georgia/people/attendant.jpg",
    objectIds: ["ghvino", "sashmeli", "tsqali"],
    context:
      "SCENE: short cabin reinforce. Offer wine or snack again. Guest recycles polite + drink pack. Goals: greet or excuse, refuse or take, thanks. No new teaching. latin Georgian only.",
    allowedLatin: ["gamarjoba", "ukatsravad", "madloba", "ki", "ara", "ghvino", "sashmeli", "tsqali", "tu sheidzleba"],
    goals: [
      {
        id: "greet_or_excuse",
        label: "Greet or excuse me",
        note: "gamarjoba or ukatsravad.",
        cueLatin: ["gamarjoba", "ukatsravad"],
        vocabId: "gamarjoba",
      },
      {
        id: "refuse_or_take",
        label: "Refuse or take",
        note: "ara / ki / drink or snack word.",
        cueLatin: ["ara", "ki", "ghvino", "sashmeli", "tsqali"],
        vocabId: "ara",
      },
      { id: "thanks", label: "Thank", note: "madloba", cueLatin: ["madloba"], vocabId: "madloba" },
    ],
    speakFirst: true,
    endLabel: "Finish cabin chat",
  },
  {
    id: "arrivals_taxi_day3",
    day: 3,
    place: "taxi",
    title: "Arrivals curb",
    framing: "Outside arrivals — confirm you need a taxi.",
    role: "taxi_driver",
    npcName: "Taxi driver",
    character: "driver",
    portrait: "/georgia/people/driver.jpg",
    context:
      "SCENE: airport curb. You are a taxi driver. Guest greets and confirms taksi. Short latin Georgian, no English glosses. Goals: greet, say taksi.",
    allowedLatin: ["gamarjoba", "madloba", "taksi", "tu sheidzleba", "ki", "ara"],
    goals: [
      { id: "greet", label: "Greet", note: "Hello.", cueLatin: ["gamarjoba"], vocabId: "gamarjoba" },
      { id: "taxi", label: "Say taxi", note: "They say taksi.", cueLatin: ["taksi"], vocabId: "taksi" },
    ],
    speakFirst: true,
    endLabel: "Get in →",
  },
  {
    id: "taxi_day3",
    day: 3,
    place: "taxi",
    title: "Taxi to the hotel",
    framing: "In the taxi. Hotel destination, stop here, optional price.",
    role: "taxi_driver",
    npcName: "Taxi driver",
    character: "driver",
    portrait: "/georgia/people/driver.jpg",
    context:
      "SCENE: taxi ride to the hotel. Guest says sastumro, gaacheret / price. latin Georgian only. Goals: hotel, stop or price, thanks welcome.",
    allowedLatin: ["gamarjoba", "madloba", "taksi", "sastumro", "aq", "ik", "gaacheret", "ramdeni ghirs", "tu sheidzleba"],
    goals: [
      { id: "hotel", label: "Say hotel", note: "They name hotel / sastumro.", cueLatin: ["sastumro"], vocabId: "sastumro" },
      {
        id: "stop_or_price",
        label: "Stop or price",
        note: "Stop here or ask how much.",
        cueLatin: ["gaacheret", "gaacheret aq", "ramdeni ghirs"],
        vocabId: "gaacheret",
      },
      {
        id: "thanks",
        label: "Thank",
        note: "madloba",
        optional: true,
        cueLatin: ["madloba"],
        vocabId: "madloba",
      },
    ],
    speakFirst: true,
    endLabel: "Arrive at hotel",
  },
  {
    id: "hotel_checkin_day4",
    day: 4,
    place: "hotel",
    title: "Hotel check-in",
    framing: "Front desk. You are two. You have a reservation.",
    role: "hotel_desk",
    npcName: "Receptionist",
    character: "desk",
    portrait: "/georgia/people/desk.jpg",
    objectIds: ["gasaghebi"],
    context:
      "SCENE: mountain hotel front desk. Guest couple checking in. Beginner Georgian. Goals: greet, say they have a reservation, say we are two / ori, thank. Wifi ask is a welcome bonus if they try it. A room key may be on the desk for pointing.",
    allowedLatin: [
      "gamarjoba",
      "madloba",
      "rezervatsia makvs",
      "chven ortni vart",
      "ori",
      "otaghi",
      "gasaghebi",
      "wifi",
      "sauzme",
      "tu sheidzleba",
    ],
    goals: [
      { id: "greet", label: "Greet", note: "Hello at the desk.", cueLatin: ["gamarjoba"], vocabId: "gamarjoba" },
      {
        id: "reservation",
        label: "Reservation",
        note: "They mention rezervatsia.",
        cueLatin: ["rezervatsia makvs"],
        vocabId: "rezervatsia_makvs",
      },
      {
        id: "two",
        label: "We are two",
        note: "ori / chven ortni vart.",
        cueLatin: ["ori", "chven ortni vart", "chven ori vart"],
        vocabId: "ori",
      },
      { id: "thanks", label: "Thank", note: "madloba.", cueLatin: ["madloba"], vocabId: "madloba" },
    ],
    speakFirst: true,
    endLabel: "Take the key",
  },
  {
    id: "cafe_day5",
    day: 5,
    place: "cafe",
    title: "Café for two",
    framing: "A small café. Order drinks for two.",
    role: "cafe_server",
    npcName: "Barista",
    character: "barista",
    portrait: "/georgia/people/barista.jpg",
    objectIds: ["qava", "chai", "tsqali"],
    context: "SCENE: café. Guest orders for two. Beginner tourist Georgian. Goals: order drinks, thank; they may point at a mystery item with es ra aris or ask for the bill.",
    allowedLatin: ["gamarjoba", "madloba", "erti qava", "ori chai", "tsqali", "tu sheidzleba", "es ra aris", "angarishi", "gemrielia"],
    goals: [
      {
        id: "order",
        label: "Order drinks",
        note: "Coffee/tea/water for one or two.",
        cueLatin: ["erti qava", "ori chai", "tsqali", "qava", "chai"],
        vocabId: "ori_chai",
      },
      { id: "thanks", label: "Thank", note: "madloba.", cueLatin: ["madloba"], vocabId: "madloba" },
      {
        id: "bill_light",
        label: "Ask / point (optional)",
        note: "They may ask es ra aris or angarishi.",
        optional: true,
        cueLatin: ["es ra aris", "angarishi"],
        vocabId: "es_ra_aris",
      },
    ],
    speakFirst: true,
    endLabel: "Leave café",
  },
  {
    id: "english_repair_day6",
    day: 6,
    place: "hotel",
    title: "Do you speak English?",
    framing: "Something got confusing at the desk. Repair the conversation.",
    role: "hotel_desk",
    npcName: "Receptionist",
    character: "desk",
    portrait: "/georgia/people/desk.jpg",
    context:
      "SCENE: hotel desk misunderstanding. Speak mostly Georgian, a little fast at first. Guest should ask if you speak English, ask slowly, or ask to repeat/write. Be kind when they repair.",
    allowedLatin: ["gamarjoba", "inglisuri itsit", "nela", "gaimeoret", "gadatseret", "ar vitsi", "ar mesmis", "madloba", "ukatsravad"],
    goals: [
      {
        id: "english",
        label: "Ask English?",
        note: "inglisuri itsit?",
        cueLatin: ["inglisuri itsit", "inglisuri"],
        vocabId: "inglisuri",
      },
      {
        id: "slowly",
        label: "Ask slowly / again",
        note: "nela or gaimeoret.",
        cueLatin: ["nela", "gaimeoret", "gadatseret"],
        vocabId: "nela",
      },
      {
        id: "survive",
        label: "Survive the mix-up",
        note: "They get enough to continue.",
        optional: true,
        cueLatin: ["ar vitsi", "ar mesmis", "madloba", "ukatsravad"],
        vocabId: "ar_mesmis",
      },
    ],
    speakFirst: true,
    endLabel: "Got it — leave",
  },
  {
    id: "shop_day7",
    day: 7,
    place: "shop",
    title: "Shop & prices",
    framing: "Buy water or a small souvenir. Ask the price.",
    role: "shopkeeper",
    npcName: "Shopkeeper",
    character: "shop",
    portrait: "/georgia/people/shop.jpg",
    objectIds: ["tsqali", "suveniri"],
    context: "SCENE: small shop. Prices, card/cash, receipt (cheki). Beginner tourist. Goals: ask price, buy something, thank.",
    allowedLatin: ["gamarjoba", "madloba", "ramdeni ghirs", "tsqali", "suveniri", "karti", "tanxa", "cheki", "dzviria", "tu sheidzleba"],
    goals: [
      { id: "price", label: "Ask price", note: "ramdeni ghirs?", cueLatin: ["ramdeni ghirs"], vocabId: "ramdeni_ghirs" },
      {
        id: "buy",
        label: "Buy",
        note: "Water or souvenir + pay word.",
        cueLatin: ["tsqali", "suveniri", "karti", "tanxa", "cheki"],
        vocabId: "suveniri",
      },
      { id: "thanks", label: "Thank", note: "madloba.", cueLatin: ["madloba"], vocabId: "madloba" },
    ],
    speakFirst: true,
    endLabel: "Leave shop",
  },
  {
    id: "mountain_taxi_day8",
    day: 8,
    place: "taxi",
    title: "Toward Gudauri",
    framing: "Tell the driver Gudauri. Chat about cold/snow/good if it comes up.",
    role: "taxi_driver",
    npcName: "Driver",
    character: "driver",
    portrait: "/georgia/people/driver.jpg",
    context: "SCENE: taxi toward Gudauri. Destination + stop here. Soft weather chat (tsivi/tovli/tskheli/kargi).",
    allowedLatin: ["gamarjoba", "madloba", "gudauri", "gaacheret", "aq", "tsivi", "tovli", "tskheli", "kargi", "tu sheidzleba", "ramdeni khania"],
    goals: [
      { id: "destination", label: "Say Gudauri", note: "Destination clear.", cueLatin: ["gudauri"], vocabId: "gudauri" },
      { id: "stop", label: "Stop here", note: "gaacheret / aq.", cueLatin: ["gaacheret", "gaacheret aq"], vocabId: "gaacheret" },
      {
        id: "weather_soft",
        label: "Cold/snow/good",
        note: "Optional soft weather word (tsivi / tovli / kargi).",
        optional: true,
        cueLatin: ["tsivi", "tovli", "tskheli", "kargi"],
        vocabId: "tovli",
      },
    ],
    speakFirst: true,
    endLabel: "Arrive",
  },
  {
    id: "directions_day9",
    day: 9,
    place: "village",
    title: "Where is…?",
    framing: "Ask where the café or ticket point is. Left, right, straight.",
    role: "hotel_desk",
    npcName: "Local",
    character: "desk",
    portrait: "/georgia/people/desk.jpg",
    context: "SCENE: asking directions in a mountain village. sad aris…, martskhali/marjvena/pirdapir, bilieti.",
    allowedLatin: ["gamarjoba", "madloba", "sad aris", "kafe", "magazia", "tualeti", "sad aris tualeti", "martskhali", "marjvena", "pirdapir", "bilieti", "tu sheidzleba"],
    goals: [
      {
        id: "where",
        label: "Ask where",
        note: "sad aris…",
        cueLatin: ["sad aris", "sad aris kafe", "sad aris magazia", "sad aris tualeti", "tualeti"],
        vocabId: "sad_aris",
      },
      {
        id: "direction",
        label: "Left/right/straight",
        note: "They hear or repeat a direction.",
        cueLatin: ["martskhali", "marjvena", "pirdapir"],
        vocabId: "martskhali",
      },
      { id: "thanks", label: "Thank", note: "madloba.", cueLatin: ["madloba"], vocabId: "madloba" },
    ],
    speakFirst: true,
    endLabel: "Head that way",
  },
  {
    id: "rental_day10",
    day: 10,
    place: "rental",
    title: "Ski rental",
    framing: "You need two sets. Ask for rental and size.",
    role: "rental_clerk",
    npcName: "Rental clerk",
    character: "rental",
    portrait: "/georgia/people/rental.jpg",
    objectIds: ["komplekti"],
    context: "SCENE: ski rental shop. Two kits, size, hire. Beginner tourist Georgian. Ski kits are on the counter for pointing.",
    allowedLatin: ["gamarjoba", "gvchirdeba", "ori komplekti", "zoma", "dagireba", "madloba", "tu sheidzleba"],
    goals: [
      {
        id: "need_two",
        label: "We need two",
        note: "ori komplekti / gvchirdeba.",
        cueLatin: ["ori komplekti", "gvchirdeba", "gvchirdeba ori komplekti"],
        vocabId: "ori_komplekti",
      },
      { id: "size", label: "Size", note: "zoma comes up.", cueLatin: ["zoma"], vocabId: "zoma" },
      { id: "thanks", label: "Thank", note: "madloba.", cueLatin: ["madloba"], vocabId: "madloba" },
    ],
    speakFirst: true,
    endLabel: "Take the gear",
  },
  {
    id: "lift_day11",
    day: 11,
    place: "slopes",
    title: "Lift & piste",
    framing: "Ski pass window / piste board. Ask if open. Keep help ready.",
    role: "lift_attendant",
    npcName: "Attendant",
    character: "lift",
    portrait: "/georgia/people/lift.jpg",
    objectIds: ["skipasi"],
    context: "SCENE: lift pass / piste board. Pass, open/closed, help, cold. A ski pass is on the counter for pointing.",
    allowedLatin: ["gamarjoba", "madloba", "ski pass", "gakhsnilia", "daketilia", "daxmareba", "tsivi", "tu sheidzleba", "elevatori"],
    goals: [
      { id: "pass", label: "Pass", note: "Mention ski pass.", cueLatin: ["ski pass", "skipasi", "pasi"], vocabId: "ski_pass" },
      { id: "open", label: "Open?", note: "Ask if open.", cueLatin: ["gakhsnilia", "daketilia"], vocabId: "gakhsnilia" },
      {
        id: "help_ready",
        label: "Help phrase",
        note: "They can say daxmareba if needed.",
        optional: true,
        cueLatin: ["daxmareba"],
        vocabId: "daxmareba",
      },
    ],
    speakFirst: true,
    endLabel: "Toward the lift",
  },
  {
    id: "pharmacy_day12",
    day: 12,
    place: "pharmacy",
    title: "Pharmacy",
    framing: "Cold air, possible headache. Ask politely for medicine.",
    role: "pharmacist",
    npcName: "Pharmacist",
    character: "pharmacist",
    portrait: "/georgia/people/pharmacist.jpg",
    objectIds: ["tsamali"],
    context: "SCENE: pharmacy. Humble tourist phrases for headache/medicine. No medical drama. Medicine on the counter for pointing.",
    allowedLatin: ["gamarjoba", "apteka", "tavis tkivili", "tsamali", "tu sheidzleba", "madloba", "ukatsravad"],
    goals: [
      {
        id: "ask_med",
        label: "Ask for medicine",
        note: "Headache / medicine words.",
        cueLatin: ["tsamali", "tavis tkivili"],
        vocabId: "tsqali_med",
      },
      {
        id: "please_thanks",
        label: "Please / thanks",
        note: "Polite close.",
        cueLatin: ["tu sheidzleba", "madloba"],
        vocabId: "madloba",
      },
    ],
    speakFirst: true,
    endLabel: "Leave pharmacy",
  },
  {
    id: "dinner_day13",
    day: 13,
    place: "restaurant",
    title: "Village dinner",
    framing: "Order local food. Ask for the bill.",
    role: "waiter",
    npcName: "Waiter",
    character: "waiter",
    portrait: "/georgia/people/waiter.jpg",
    objectIds: ["qava", "chai", "sashmeli"],
    context: "SCENE: village restaurant. Khachapuri/khinkali/beer or wine, vegetarian OK, delicious, bill.",
    allowedLatin: ["gamarjoba", "khachapuri", "khinkali", "ludi", "ghvino", "vegetariani", "gemrielia", "angarishi", "madloba", "tu sheidzleba"],
    goals: [
      {
        id: "order_local",
        label: "Order local",
        note: "Food/drink order.",
        cueLatin: ["khachapuri", "khinkali", "ludi", "ghvino", "vegetariani"],
        vocabId: "khachapuri",
      },
      { id: "bill", label: "Bill", note: "angarishi.", cueLatin: ["angarishi"], vocabId: "angarishi" },
      { id: "thanks", label: "Thank", note: "madloba.", cueLatin: ["madloba"], vocabId: "madloba" },
    ],
    speakFirst: true,
    endLabel: "Leave restaurant",
  },
  {
    id: "capstone_day14",
    day: 14,
    place: "hotel",
    title: "Checkout & goodbye",
    framing: "Check out, say goodbye. Recycle survival phrases.",
    role: "hotel_desk",
    npcName: "Receptionist",
    character: "desk",
    portrait: "/georgia/people/desk.jpg",
    context: "SCENE: hotel checkout morning. Guest recycles greetings, checkout word, goodbye. Short and warm.",
    allowedLatin: ["gamarjoba", "gatsereba", "madloba", "gagimarjos", "taksi", "tu sheidzleba", "ki", "ara"],
    goals: [
      {
        id: "checkout",
        label: "Checkout",
        note: "gatsereba / checkout ask.",
        cueLatin: ["gatsereba", "checkout", "check out"],
        vocabId: "check_out",
      },
      {
        id: "goodbye",
        label: "Goodbye",
        note: "gagimarjos close.",
        cueLatin: ["gagimarjos"],
        vocabId: "gagimarjos",
      },
    ],
    speakFirst: true,
    endLabel: "Trip saved",
  },
  {
    id: "recall_cafe_day15",
    day: 15,
    place: "cafe",
    title: "Recall café",
    framing: "Same café — order again from the Mkhedruli board. No new words.",
    role: "cafe_server",
    character: "barista",
    npcName: "Barista",
    portrait: "/georgia/people/barista.jpg",
    objectIds: ["qava", "chai", "tsqali"],
    context: "SCENE: café recall. Guest reorders for two. Latin Georgian only. Goals: greet, order, thanks.",
    allowedLatin: ["gamarjoba", "erti qava", "ori chai", "tsqali", "madloba", "tu sheidzleba", "ki", "ara"],
    goals: [
      {
        id: "hi",
        label: "Hello",
        note: "gamarjoba",
        cueLatin: ["gamarjoba"],
        vocabId: "gamarjoba",
      },
      {
        id: "order",
        label: "Order",
        note: "qava / chai",
        cueLatin: ["qava", "erti qava", "chai", "ori chai"],
      },
      {
        id: "thanks",
        label: "Thanks",
        note: "madloba",
        cueLatin: ["madloba"],
        vocabId: "madloba",
      },
    ],
    speakFirst: true,
    endLabel: "Leave café",
  },
  {
    id: "recall_shop_day16",
    day: 16,
    place: "shop",
    title: "Recall shop",
    framing: "Price tags again. Ask how much; pay with card or cash.",
    role: "shopkeeper",
    character: "shop",
    npcName: "Shopkeeper",
    portrait: "/georgia/people/shop.jpg",
    objectIds: ["tsqali", "suveniri"],
    context: "SCENE: shop recall. Prices, card/cash. Latin Georgian only.",
    allowedLatin: ["gamarjoba", "ramdeni ghirs", "karti", "tanxa", "madloba", "tu sheidzleba"],
    goals: [
      {
        id: "price",
        label: "How much?",
        note: "ramdeni ghirs",
        cueLatin: ["ramdeni ghirs", "ramdeni"],
      },
      {
        id: "pay",
        label: "Pay",
        note: "karti or tanxa",
        cueLatin: ["karti", "tanxa"],
      },
    ],
    speakFirst: true,
    endLabel: "Leave shop",
  },
  {
    id: "recall_rental_day17",
    day: 17,
    place: "rental",
    title: "Recall rental",
    framing: "Two kits again. Size and thanks.",
    role: "rental_clerk",
    character: "rental",
    npcName: "Rental clerk",
    portrait: "/georgia/people/rental.jpg",
    objectIds: ["komplekti"],
    context: "SCENE: ski rental recall. Two kits, size. Latin Georgian only.",
    allowedLatin: ["gamarjoba", "ori komplekti", "zoma", "madloba", "tu sheidzleba"],
    goals: [
      {
        id: "kits",
        label: "Two kits",
        note: "ori komplekti",
        cueLatin: ["ori komplekti", "komplekti"],
      },
      {
        id: "thanks",
        label: "Thanks",
        note: "madloba",
        cueLatin: ["madloba"],
      },
    ],
    speakFirst: true,
    endLabel: "Leave rental",
  },
  {
    id: "recall_capstone_day18",
    day: 18,
    place: "hotel",
    title: "Recall farewell",
    framing: "Checkout and goodbye one last time.",
    role: "hotel_desk",
    character: "desk",
    npcName: "Receptionist",
    portrait: "/georgia/people/desk.jpg",
    context: "SCENE: hotel checkout recall. gatsereba, madloba, gagimarjos.",
    allowedLatin: ["gamarjoba", "gatsereba", "madloba", "gagimarjos", "taksi", "tu sheidzleba"],
    goals: [
      {
        id: "checkout",
        label: "Checkout",
        note: "gatsereba",
        cueLatin: ["gatsereba"],
      },
      {
        id: "goodbye",
        label: "Goodbye",
        note: "gagimarjos",
        cueLatin: ["gagimarjos"],
      },
    ],
    speakFirst: true,
    endLabel: "Trip complete",
  },
];

export function sceneById(id: string): GeorgiaScene | undefined {
  return GEORGIA_SCENES.find((s) => s.id === id);
}

/** Ordered scenes for the day (1 on Day 1; 2 when plan.sceneIdB is set). */
export function scenesForDay(day: number): GeorgiaScene[] {
  const plan = getGeorgiaDayPlan(day);
  const scenes = planSceneIds(plan)
    .map((id) => sceneById(id))
    .filter((s): s is GeorgiaScene => Boolean(s));
  if (scenes.length) return scenes;
  const clamped = Math.max(1, Math.min(18, day));
  const fallback = GEORGIA_SCENES.find((s) => s.day === clamped);
  return fallback ? [fallback] : [GEORGIA_SCENES[0]!];
}

/** Scene A for the day (compat for single-scene callers). */
export function sceneForDay(day: number): GeorgiaScene {
  return scenesForDay(day)[0]!;
}
