import type { GeorgiaPlaceId } from "../lib/save";
import type { GeorgiaAnswerSpec } from "../lib/answers";

export interface ScenarioPrompt {
  id: string;
  npcEn: string;
  npcKa?: string;
  npcLatin?: string;
  expect: GeorgiaAnswerSpec;
  hintEn: string;
  failEnglish?: boolean;
}

export interface GeorgiaScenario {
  id: string;
  place: GeorgiaPlaceId;
  title: string;
  framing: string;
  goals: string[];
  prompts: ScenarioPrompt[];
}

const day1: GeorgiaScenario[] = [
  {
    id: "flight_tutorial",
    place: "airport",
    title: "Flight tutorial",
    framing: "On the flight into Georgia, you practice the first words before the wheels touch down.",
    goals: ["greet", "yes_no", "thanks"],
    prompts: [
      { id: "flight_hello", npcEn: "Your seatmate smiles. Greet them in Georgian.", expect: { latin: "gamarjoba", ka: "გამარჯობა", acceptLatin: ["gamarjoba!"] }, hintEn: "Type: gamarjoba" },
      { id: "flight_yes", npcEn: "They ask if this is your first trip.", npcKa: "პირველია?", npcLatin: "pirvelia?", expect: { latin: "ki", ka: "კი" }, hintEn: "Yes = ki" },
      { id: "flight_thanks", npcEn: "They pass you a water bottle. Thank them.", expect: { latin: "madloba", ka: "მადლობა", acceptLatin: ["madloba!"] }, hintEn: "Thank you = madloba" },
    ],
  },
  {
    id: "taxi_to_hotel",
    place: "taxi",
    title: "Taxi to the hotel",
    framing: "Outside arrivals, a driver waits. Georgian only works here.",
    goals: ["taxi", "hotel", "please"],
    prompts: [
      { id: "taxi_excuse", npcEn: "Get the driver’s attention politely.", expect: { latin: "ukatsravad", ka: "უკაცრავად" }, hintEn: "Excuse me = ukatsravad", failEnglish: true },
      { id: "taxi_word", npcEn: "He looks up. Say you need a taxi.", expect: { latin: "taksi", ka: "ტაქსი", acceptLatin: ["taxi", "taksi, tu sheidzleba"] }, hintEn: "Taxi = taksi", failEnglish: true },
      { id: "taxi_hotel", npcEn: "Where to?", npcKa: "სადა?", npcLatin: "sada?", expect: { latin: "sastumro", ka: "სასტუმრო", acceptLatin: ["sast'umro"] }, hintEn: "Hotel = sastumro", failEnglish: true },
      { id: "taxi_thanks", npcEn: "He nods toward the car. Thank him.", expect: { latin: "madloba", ka: "მადლობა" }, hintEn: "madloba" },
    ],
  },
  {
    id: "hotel_checkin",
    place: "hotel",
    title: "Hotel check-in",
    framing: "You and your partner reach the desk. Check in for two.",
    goals: ["reservation", "two", "thanks"],
    prompts: [
      { id: "desk_hello", npcEn: "The receptionist looks up.", npcKa: "გამარჯობა!", npcLatin: "gamarjoba!", expect: { latin: "gamarjoba", ka: "გამარჯობა" }, hintEn: "gamarjoba" },
      { id: "desk_reservation", npcEn: "Name?", npcKa: "სახელი?", npcLatin: "sakheli?", expect: { latin: "javshani makvs", ka: "ჯავშანი მაქვს", acceptLatin: ["rezervatsia makvs", "rezervacia makvs"] }, hintEn: "javshani makvs (rezervatsia OK)", failEnglish: true },
      { id: "desk_two", npcEn: "How many people?", npcKa: "რამდენი კაცი?", npcLatin: "ramdeni katsi?", expect: { latin: "chven ortni vart", ka: "ჩვენ ორნი ვართ", acceptLatin: ["chven ori vart", "ori"] }, hintEn: "chven ortni vart (or ori)", failEnglish: true },
      { id: "desk_key_thanks", npcEn: "She slides two keys across.", expect: { latin: "madloba", ka: "მადლობა" }, hintEn: "madloba" },
    ],
  },
];

const rest: GeorgiaScenario[] = [
  {
    id: "hotel_wifi",
    place: "hotel",
    title: "Wifi at the desk",
    framing: "Morning. Ask for wifi and the code.",
    goals: ["wifi", "code"],
    prompts: [
      { id: "wifi_where", npcEn: "Ask where the wifi is.", expect: { latin: "sad aris wifi", ka: "სად არის ვაი-ფაი?", acceptLatin: ["sad aris wi fi", "sad aris interneti"] }, hintEn: "sad aris wifi", failEnglish: true },
      { id: "wifi_code", npcEn: "She asks what you need.", npcKa: "რა გჭირდებათ?", npcLatin: "ra gchirdebat?", expect: { latin: "kodi", ka: "კოდი", acceptLatin: ["kodi tu sheidzleba", "kodi, tu sheidzleba"] }, hintEn: "kodi", failEnglish: true },
      { id: "wifi_thanks", npcEn: "She writes the code on a slip.", expect: { latin: "madloba", ka: "მადლობა" }, hintEn: "madloba" },
    ],
  },
  {
    id: "breakfast",
    place: "hotel",
    title: "Breakfast for two",
    framing: "The breakfast room. Ask for breakfast for two.",
    goals: ["breakfast", "two"],
    prompts: [
      { id: "bf_hello", npcEn: "A server greets you.", npcKa: "გამარჯობა", npcLatin: "gamarjoba", expect: { latin: "gamarjoba", ka: "გამარჯობა" }, hintEn: "gamarjoba" },
      { id: "bf_ask", npcEn: "Ask for breakfast.", expect: { latin: "sauzme", ka: "საუზმე", acceptLatin: ["sauzme tu sheidzleba", "ori sauzme"] }, hintEn: "sauzme", failEnglish: true },
      { id: "bf_two", npcEn: "For how many?", expect: { latin: "ori", ka: "ორი", acceptLatin: ["chven ortni vart", "ori sauzme"] }, hintEn: "ori", failEnglish: true },
      { id: "bf_thanks", npcEn: "Coffee appears. Thank them.", expect: { latin: "madloba", ka: "მადლობა" }, hintEn: "madloba" },
    ],
  },
  {
    id: "where_is_hotel",
    place: "hotel",
    title: "Where is the bathroom?",
    framing: "Still in the hotel — practice sad aris.",
    goals: ["where", "bathroom"],
    prompts: [
      { id: "where_bath", npcEn: "You need the bathroom. Ask where it is.", expect: { latin: "sad aris abazana", ka: "სად არის აბაზანა?", acceptLatin: ["sad aris abazana?"] }, hintEn: "sad aris abazana", failEnglish: true },
      { id: "where_here", npcEn: "They point and say something fast. Ask them to go slowly.", expect: { latin: "nela", ka: "ნელა", acceptLatin: ["nela tu sheidzleba", "nela, tu sheidzleba"] }, hintEn: "nela" },
      { id: "where_thanks", npcEn: "You understand — left down the hall.", expect: { latin: "madloba", ka: "მადლობა" }, hintEn: "madloba" },
    ],
  },
  {
    id: "where_is_cafe",
    place: "hotel",
    title: "Where is the café?",
    framing: "Ask the desk where a café is.",
    goals: ["cafe", "shop"],
    prompts: [
      { id: "where_cafe", npcEn: "Ask where the café is.", expect: { latin: "sad aris kafe", ka: "სად არის კაფე?", acceptLatin: ["sad aris cafe"] }, hintEn: "sad aris kafe", failEnglish: true },
      { id: "where_shop", npcEn: "And a shop?", expect: { latin: "sad aris magazia", ka: "სად არის მაღაზია?" }, hintEn: "sad aris magazia", failEnglish: true },
      { id: "where_aq", npcEn: "They say it is close. Confirm “here?” by saying here.", expect: { latin: "aq", ka: "აქ" }, hintEn: "aq = here" },
    ],
  },
  {
    id: "cafe_order",
    place: "cafe",
    title: "Café order for two",
    framing: "Order drinks for the couple.",
    goals: ["coffee", "tea", "water"],
    prompts: [
      { id: "cafe_hi", npcEn: "Barista waits.", npcKa: "გამარჯობა", npcLatin: "gamarjoba", expect: { latin: "gamarjoba", ka: "გამარჯობა" }, hintEn: "gamarjoba" },
      { id: "cafe_coffee", npcEn: "Order one coffee.", expect: { latin: "erti qava", ka: "ერთი ყავა", acceptLatin: ["erti qava tu sheidzleba", "erti kava"] }, hintEn: "erti qava", failEnglish: true },
      { id: "cafe_tea", npcEn: "And for your partner?", expect: { latin: "ori chai", ka: "ორი ჩაი", acceptLatin: ["erti chai", "chai"] }, hintEn: "ori chai (or erti chai)", failEnglish: true },
      { id: "cafe_water", npcEn: "Anything else?", expect: { latin: "tsqali", ka: "წყალი", acceptLatin: ["ts'qali", "erti tsqali"] }, hintEn: "tsqali" },
      { id: "cafe_thanks", npcEn: "Drinks arrive.", expect: { latin: "madloba", ka: "მადლობა", acceptLatin: ["gemrielia", "dzalian gemrielia"] }, hintEn: "madloba" },
    ],
  },
  {
    id: "shop_buy",
    place: "shop",
    title: "Water and a souvenir",
    framing: "Buy water, ask the price, pay by card.",
    goals: ["price", "card", "receipt"],
    prompts: [
      { id: "shop_hi", npcEn: "Shopkeeper nods.", expect: { latin: "gamarjoba", ka: "გამარჯობა" }, hintEn: "gamarjoba" },
      { id: "shop_water", npcEn: "You want water.", expect: { latin: "tsqali", ka: "წყალი", acceptLatin: ["erti tsqali"] }, hintEn: "tsqali", failEnglish: true },
      { id: "shop_price", npcEn: "Ask how much it costs.", expect: { latin: "ramdeni ghirs", ka: "რამდენი ღირს?", acceptLatin: ["ramdeni girs"] }, hintEn: "ramdeni ghirs", failEnglish: true },
      { id: "shop_card", npcEn: "Ask if you can pay by card.", expect: { latin: "baratit sheidzleba", ka: "ბარათით შეიძლება?", acceptLatin: ["baratit sheidzleba?", "karti", "barati"] }, hintEn: "baratit sheidzleba", failEnglish: true },
      { id: "shop_receipt", npcEn: "Ask for a receipt.", expect: { latin: "cheki", ka: "ჩეკი", acceptLatin: ["cheki tu sheidzleba"] }, hintEn: "cheki" },
    ],
  },
  {
    id: "restaurant_order",
    place: "restaurant",
    title: "Order dinner",
    framing: "One of you orders. Mention vegetarian if needed.",
    goals: ["diet", "order"],
    prompts: [
      { id: "rest_hi", npcEn: "Waiter arrives.", npcKa: "გამარჯობა", npcLatin: "gamarjoba", expect: { latin: "gamarjoba", ka: "გამარჯობა" }, hintEn: "gamarjoba" },
      { id: "rest_what", npcEn: "You don’t know a dish. Ask what it is.", npcKa: "ეს ხაჭაპურია.", npcLatin: "es khachapuria.", expect: { latin: "es ra aris", ka: "ეს რა არის?" }, hintEn: "es ra aris" },
      { id: "rest_veg", npcEn: "Say you need without meat / vegetarian.", expect: { latin: "khortsis gareshe", ka: "ხორცის გარეშე", acceptLatin: ["vegetariani", "uetsxo"] }, hintEn: "khortsis gareshe (vegetariani OK)", failEnglish: true },
      { id: "rest_bread", npcEn: "Add bread.", expect: { latin: "puri", ka: "პური", acceptLatin: ["erti puri"] }, hintEn: "puri" },
    ],
  },
  {
    id: "ask_bill",
    place: "restaurant",
    title: "Ask for the bill",
    framing: "Partner B asks for the bill.",
    goals: ["bill"],
    prompts: [
      { id: "bill_ask", npcEn: "Ask for the bill.", expect: { latin: "angarishi", ka: "ანგარიში", acceptLatin: ["angarishi tu sheidzleba", "angarishi, tu sheidzleba"] }, hintEn: "angarishi", failEnglish: true },
      { id: "bill_card", npcEn: "Card OK?", expect: { latin: "karti", ka: "ბარათი", acceptLatin: ["ki", "karti"] }, hintEn: "karti / ki" },
      { id: "bill_thanks", npcEn: "Paid.", expect: { latin: "madloba", ka: "მადლობა" }, hintEn: "madloba" },
    ],
  },
  {
    id: "mixed_desk_cafe",
    place: "hotel",
    title: "Repair micro-scenes",
    framing: "Stuck? Use slowly / repeat / write it / I don’t know.",
    goals: ["repair"],
    prompts: [
      { id: "mix_fast", npcEn: "Reception speaks too fast.", expect: { latin: "nela", ka: "ნელა", acceptLatin: ["nela tu sheidzleba"] }, hintEn: "nela", failEnglish: true },
      { id: "mix_repeat", npcEn: "Still unclear — ask them to repeat.", expect: { latin: "gaimeoret", ka: "გაიმეორეთ", acceptLatin: ["gaimeore"] }, hintEn: "gaimeoret", failEnglish: true },
      { id: "mix_write", npcEn: "Ask them to write it.", expect: { latin: "gadatseret", ka: "გადაწერეთ", acceptLatin: ["gadatseret tu sheidzleba"] }, hintEn: "gadatseret", failEnglish: true },
      { id: "mix_idk", npcEn: "Café barista asks a hard question. Admit you don’t know.", expect: { latin: "ar vitsi", ka: "არ ვიცი" }, hintEn: "ar vitsi" },
      { id: "mix_coffee", npcEn: "Recover — order coffee anyway.", expect: { latin: "erti qava", ka: "ერთი ყავა", acceptLatin: ["qava", "erti kava"] }, hintEn: "erti qava" },
    ],
  },
  {
    id: "taxi_transfer",
    place: "taxi",
    title: "Taxi to Gudauri",
    framing: "Tell the driver Gudauri, then stop at the hotel.",
    goals: ["gudauri", "stop"],
    prompts: [
      { id: "tr_hi", npcEn: "Driver opens the door.", expect: { latin: "gamarjoba", ka: "გამარჯობა" }, hintEn: "gamarjoba" },
      { id: "tr_dest", npcEn: "Where to?", expect: { latin: "gudauri", ka: "გუდაური", acceptLatin: ["gudauri, tu sheidzleba"] }, hintEn: "gudauri", failEnglish: true },
      { id: "tr_time", npcEn: "Ask how long it takes.", expect: { latin: "ramdeni khania", ka: "რამდენი ხანია?" }, hintEn: "ramdeni khania" },
      { id: "tr_stop", npcEn: "You see the hotel. Stop here.", expect: { latin: "gaacheret", ka: "გააჩერეთ", acceptLatin: ["gaacheret aq"] }, hintEn: "gaacheret", failEnglish: true },
      { id: "tr_thanks", npcEn: "You get out.", expect: { latin: "madloba", ka: "მადლობა" }, hintEn: "madloba" },
    ],
  },
  {
    id: "ask_directions",
    place: "taxi",
    title: "Directions to the ticket point",
    framing: "Find the marshrutka / ticket with left and right.",
    goals: ["directions", "ticket"],
    prompts: [
      { id: "dir_excuse", npcEn: "Stop a local politely.", expect: { latin: "ukatsravad", ka: "უკაცრავად" }, hintEn: "ukatsravad" },
      { id: "dir_where", npcEn: "Ask where the marshrutka is.", expect: { latin: "sad aris marshrutka", ka: "სად არის მარშრუტკა?", acceptLatin: ["sad aris bilieti"] }, hintEn: "sad aris marshrutka", failEnglish: true },
      { id: "dir_left", npcEn: "They say go left.", npcKa: "მარცხნივ", npcLatin: "martskhali", expect: { latin: "martskhali", ka: "მარცხნივ" }, hintEn: "martskhali" },
      { id: "dir_straight", npcEn: "Then straight.", expect: { latin: "pirdapir", ka: "პირდაპირ" }, hintEn: "pirdapir" },
      { id: "dir_ticket", npcEn: "At the window, ask for a ticket.", expect: { latin: "bilieti", ka: "ბილეთი", acceptLatin: ["erti bilieti", "ori bilieti"] }, hintEn: "bilieti", failEnglish: true },
    ],
  },
  {
    id: "ski_rental",
    place: "rental",
    title: "Rent two sets",
    framing: "Ski rental desk — two people, sizes, hire.",
    goals: ["rental", "two", "size"],
    prompts: [
      { id: "rent_hi", npcEn: "Clerk waits.", expect: { latin: "gamarjoba", ka: "გამარჯობა" }, hintEn: "gamarjoba" },
      { id: "rent_need", npcEn: "Say you need gear / rental.", expect: { latin: "dagireba", ka: "დაქირავება", acceptLatin: ["gvchirdeba", "dakireba"] }, hintEn: "dagireba / gvchirdeba", failEnglish: true },
      { id: "rent_two", npcEn: "How many sets?", expect: { latin: "ori komplekti", ka: "ორი კომპლექტი", acceptLatin: ["ori", "chven ortni vart"] }, hintEn: "ori komplekti", failEnglish: true },
      { id: "rent_size", npcEn: "Size?", expect: { latin: "zoma", ka: "ზომა", acceptLatin: ["zoma 42", "zoma ori"] }, hintEn: "zoma" },
      { id: "rent_thanks", npcEn: "Boots handed over.", expect: { latin: "madloba", ka: "მადლობა" }, hintEn: "madloba" },
    ],
  },
  {
    id: "lift_pass",
    place: "slopes",
    title: "Ski pass",
    framing: "Buy or show a ski pass.",
    goals: ["pass"],
    prompts: [
      { id: "pass_hi", npcEn: "Window opens.", expect: { latin: "gamarjoba", ka: "გამარჯობა" }, hintEn: "gamarjoba" },
      { id: "pass_ask", npcEn: "Ask for a ski pass.", expect: { latin: "ski pass", ka: "სქი-პასი", acceptLatin: ["skipasi", "pasi", "ski-pass"] }, hintEn: "ski pass", failEnglish: true },
      { id: "pass_two", npcEn: "Two passes.", expect: { latin: "ori", ka: "ორი", acceptLatin: ["ori pasi", "ori ski pass"] }, hintEn: "ori" },
      { id: "pass_thanks", npcEn: "Cards issued.", expect: { latin: "madloba", ka: "მადლობა" }, hintEn: "madloba" },
    ],
  },
  {
    id: "piste_open",
    place: "slopes",
    title: "Is the run open?",
    framing: "Ask about the piste and keep help ready.",
    goals: ["open", "help", "cold"],
    prompts: [
      { id: "piste_open_q", npcEn: "Ask if it is open.", expect: { latin: "ghiaa", ka: "ღიაა", acceptLatin: ["ghiaa?", "gakhsnilia", "gaxsnilia", "gakhsnilia?"] }, hintEn: "ghiaa (gakhsnilia OK)", failEnglish: true },
      { id: "piste_cold", npcEn: "It feels freezing. Say cold.", expect: { latin: "tsivi", ka: "ცივი" }, hintEn: "tsivi" },
      { id: "piste_help", npcEn: "Someone slips nearby — call for help.", expect: { latin: "daxmareba", ka: "დახმარება", acceptLatin: ["daxmareba!", "mishvelet", "mishvelet!", "damekhmaret", "damekhmaret!"] }, hintEn: "daxmareba", failEnglish: true },
    ],
  },
  {
    id: "pharmacy_help",
    place: "pharmacy",
    title: "Pharmacy visit",
    framing: "Headache after a cold day. Keep it simple.",
    goals: ["pharmacy", "headache", "medicine"],
    prompts: [
      { id: "ph_hi", npcEn: "Pharmacist greets you.", expect: { latin: "gamarjoba", ka: "გამარჯობა" }, hintEn: "gamarjoba" },
      { id: "ph_head", npcEn: "Say you have a headache.", expect: { latin: "tavis tkivili", ka: "თავის ტკივილი", acceptLatin: ["tavis t'kivili"] }, hintEn: "tavis tkivili", failEnglish: true },
      { id: "ph_med", npcEn: "Ask for medicine.", expect: { latin: "tsamali", ka: "წამალი", acceptLatin: ["ts'amali", "wamali"] }, hintEn: "tsamali", failEnglish: true },
      { id: "ph_thanks", npcEn: "You pay.", expect: { latin: "madloba", ka: "მადლობა" }, hintEn: "madloba" },
    ],
  },
  {
    id: "dinner_again",
    place: "restaurant",
    title: "Village dinner",
    framing: "Order local food under noise.",
    goals: ["khachapuri", "khinkali"],
    prompts: [
      { id: "din_hi", npcEn: "Busy dining room.", expect: { latin: "gamarjoba", ka: "გამარჯობა" }, hintEn: "gamarjoba" },
      { id: "din_kha", npcEn: "Order khachapuri.", expect: { latin: "khachapuri", ka: "ხაჭაპური", acceptLatin: ["erti khachapuri"] }, hintEn: "khachapuri", failEnglish: true },
      { id: "din_khin", npcEn: "And khinkali.", expect: { latin: "khinkali", ka: "ხინკალი" }, hintEn: "khinkali", failEnglish: true },
      { id: "din_beer", npcEn: "A beer?", expect: { latin: "ludi", ka: "ლუდი", acceptLatin: ["erti ludi", "ara"] }, hintEn: "ludi (or ara)" },
      { id: "din_bill", npcEn: "Ask for the bill when done.", expect: { latin: "angarishi", ka: "ანგარიში", acceptLatin: ["angarishi tu sheidzleba"] }, hintEn: "angarishi" },
    ],
  },
  {
    id: "forgotten_item",
    place: "shop",
    title: "Forgotten chocolate",
    framing: "One quick shop stop.",
    goals: ["chocolate", "price"],
    prompts: [
      { id: "forg_hi", npcEn: "Shop is quiet.", expect: { latin: "gamarjoba", ka: "გამარჯობა" }, hintEn: "gamarjoba" },
      { id: "forg_choc", npcEn: "Ask for chocolate.", expect: { latin: "shokoladi", ka: "შოკოლადი" }, hintEn: "shokoladi", failEnglish: true },
      { id: "forg_price", npcEn: "How much?", expect: { latin: "ramdeni ghirs", ka: "რამდენი ღირს?" }, hintEn: "ramdeni ghirs" },
      { id: "forg_thanks", npcEn: "Paid.", expect: { latin: "madloba", ka: "მადლობა" }, hintEn: "madloba" },
    ],
  },
  {
    id: "checkout_taxi_cafe",
    place: "hotel",
    title: "Capstone: checkout → taxi → café",
    framing: "Last day mashup — three beats in one scene.",
    goals: ["checkout", "taxi", "cafe", "goodbye"],
    prompts: [
      { id: "cap_check", npcEn: "Desk: you need check-out.", expect: { latin: "gatsereba", ka: "გაწერა", acceptLatin: ["checkout", "check out"] }, hintEn: "gatsereba", failEnglish: true },
      { id: "cap_thanks_desk", npcEn: "Keys returned.", expect: { latin: "madloba", ka: "მადლობა" }, hintEn: "madloba" },
      { id: "cap_taxi", npcEn: "Outside — you need a taxi.", expect: { latin: "taksi", ka: "ტაქსი" }, hintEn: "taksi", failEnglish: true },
      { id: "cap_cafe", npcEn: "Quick café stop first. Order coffee.", expect: { latin: "erti qava", ka: "ერთი ყავა", acceptLatin: ["qava"] }, hintEn: "erti qava" },
      { id: "cap_bye", npcEn: "Say goodbye.", expect: { latin: "nakhvamdis", ka: "ნახვამდის", acceptLatin: ["naxvamdis", "gagimarjos"] }, hintEn: "nakhvamdis (gagimarjos Soft Help if mixed)" },
    ],
  },
];

export const GEORGIA_SCENARIOS: GeorgiaScenario[] = [...day1, ...rest];

export function scenarioById(id: string): GeorgiaScenario | undefined {
  return GEORGIA_SCENARIOS.find((scenario) => scenario.id === id);
}
