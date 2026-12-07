import type { GeorgiaPlaceId } from "../lib/save";
import type { GeorgiaAnswerSpec } from "../lib/answers";

export interface ScenarioPrompt {
  id: string;
  /** What the NPC just said / situation cue (English framing for beginners). */
  npcEn: string;
  /** Optional Mkhedruli the NPC used (shown after attempt or in tutorial). */
  npcKa?: string;
  npcLatin?: string;
  /** What the learner should type. */
  expect: GeorgiaAnswerSpec;
  hintEn: string;
  /** If true, English-only replies are an intentional soft-fail teaching beat. */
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

export const GEORGIA_SCENARIOS: GeorgiaScenario[] = [
  {
    id: "flight_tutorial",
    place: "airport",
    title: "Flight tutorial",
    framing: "On the flight into Georgia, you practice the first words before the wheels touch down.",
    goals: ["greet", "yes_no", "thanks"],
    prompts: [
      {
        id: "flight_hello",
        npcEn: "Your seatmate smiles. Greet them in Georgian.",
        expect: { latin: "gamarjoba", ka: "გამარჯობა", acceptLatin: ["gamarjoba!"] },
        hintEn: "Type: gamarjoba",
      },
      {
        id: "flight_yes",
        npcEn: "They ask if this is your first trip: “P’irveli-a?” Nod yes in Georgian.",
        npcKa: "პირველია?",
        npcLatin: "pirvelia?",
        expect: { latin: "ki", ka: "კი" },
        hintEn: "Yes = ki",
      },
      {
        id: "flight_thanks",
        npcEn: "They pass you a water bottle. Thank them.",
        expect: { latin: "madloba", ka: "მადლობა", acceptLatin: ["madloba!"] },
        hintEn: "Thank you = madloba",
      },
    ],
  },
  {
    id: "taxi_to_hotel",
    place: "taxi",
    title: "Taxi to the hotel",
    framing: "Outside arrivals, a driver waits. You need a taxi to the hotel — Georgian only works here.",
    goals: ["taxi", "hotel", "please"],
    prompts: [
      {
        id: "taxi_excuse",
        npcEn: "Get the driver’s attention politely.",
        expect: { latin: "ukatsravad", ka: "უკაცრავად", acceptLatin: ["ukatsravad!"] },
        hintEn: "Excuse me = ukatsravad",
        failEnglish: true,
      },
      {
        id: "taxi_word",
        npcEn: "He looks up. Say you need a taxi.",
        expect: { latin: "taksi", ka: "ტაქსი", acceptLatin: ["taxi", "taksi, tu sheidzleba"] },
        hintEn: "Taxi = taksi",
        failEnglish: true,
      },
      {
        id: "taxi_hotel",
        npcEn: "“Sada?” — Where to? Say hotel.",
        npcKa: "სადა?",
        npcLatin: "sada?",
        expect: { latin: "sastumro", ka: "სასტუმრო", acceptLatin: ["sast'umro", "sastumro, tu sheidzleba"] },
        hintEn: "Hotel = sastumro",
        failEnglish: true,
      },
      {
        id: "taxi_thanks",
        npcEn: "He nods toward the car. Thank him.",
        expect: { latin: "madloba", ka: "მადლობა" },
        hintEn: "madloba",
      },
    ],
  },
  {
    id: "hotel_checkin",
    place: "hotel",
    title: "Hotel check-in",
    framing: "You and your partner reach the mountain-town desk. Check in for two.",
    goals: ["reservation", "two", "thanks"],
    prompts: [
      {
        id: "desk_hello",
        npcEn: "The receptionist looks up from the computer.",
        npcKa: "გამარჯობა!",
        npcLatin: "gamarjoba!",
        expect: { latin: "gamarjoba", ka: "გამარჯობა" },
        hintEn: "Start with gamarjoba",
      },
      {
        id: "desk_reservation",
        npcEn: "“Sakheli?” — Name? Tell them you have a reservation.",
        npcKa: "სახელი?",
        npcLatin: "sakheli?",
        expect: {
          latin: "rezervatsia makvs",
          ka: "რეზერვაცია მაქვს",
          acceptLatin: ["rezervacia makvs", "me rezervatsia makvs"],
        },
        hintEn: "I have a reservation = rezervatsia makvs",
        failEnglish: true,
      },
      {
        id: "desk_two",
        npcEn: "“Ramdeni k’atsi?” — How many people? You are two.",
        npcKa: "რამდენი კაცი?",
        npcLatin: "ramdeni katsi?",
        expect: {
          latin: "chven ortni vart",
          ka: "ჩვენ ორნი ვართ",
          acceptLatin: ["chven ori vart", "ori", "chven ortni vart"],
        },
        hintEn: "We are two = chven ortni vart (or ori)",
        failEnglish: true,
      },
      {
        id: "desk_key_thanks",
        npcEn: "She slides two keys across. Thank her.",
        npcKa: "გთხოვთ, გასაღებები.",
        npcLatin: "gtkhort, gasaghebebi.",
        expect: { latin: "madloba", ka: "მადლობა" },
        hintEn: "madloba",
      },
    ],
  },
];

export function scenarioById(id: string): GeorgiaScenario | undefined {
  return GEORGIA_SCENARIOS.find((scenario) => scenario.id === id);
}
