import type { GeorgiaPlaceId } from "../lib/save";

/** 14-day tourist curriculum templates. Content bodies land in later PRs. */
export interface GeorgiaDayPlan {
  day: number;
  week: 1 | 2;
  title: string;
  lessonId: string;
  scenarioIds: string[];
  readingId: string;
  unlockedPlaces: GeorgiaPlaceId[];
  focusNote: string;
}

const BASE: Omit<GeorgiaDayPlan, "day" | "week" | "title" | "lessonId" | "scenarioIds" | "readingId" | "focusNote">[] = [];

void BASE;

export const GEORGIA_DAY_PLANS: GeorgiaDayPlan[] = [
  {
    day: 1,
    week: 1,
    title: "Flight, arrival & hotel",
    lessonId: "greetings",
    scenarioIds: ["flight_tutorial", "taxi_to_hotel", "hotel_checkin"],
    readingId: "airport_signs",
    unlockedPlaces: ["airport", "taxi", "hotel"],
    focusNote: "Greetings → taxi → hotel check-in. Type latin; read Mkhedruli on signs.",
  },
  {
    day: 2,
    week: 1,
    title: "Hotel morning",
    lessonId: "reservation",
    scenarioIds: ["hotel_wifi_breakfast"],
    readingId: "hotel_welcome",
    unlockedPlaces: ["airport", "taxi", "hotel"],
    focusNote: "Reservation phrases recycle; wifi and breakfast.",
  },
  {
    day: 3,
    week: 1,
    title: "Room & breakfast",
    lessonId: "where_is",
    scenarioIds: ["hotel_wifi", "breakfast"],
    readingId: "breakfast_board",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe"],
    focusNote: "Where is…? Breakfast and wifi.",
  },
  {
    day: 4,
    week: 1,
    title: "First café",
    lessonId: "ordering",
    scenarioIds: ["cafe_order"],
    readingId: "cafe_menu",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe"],
    focusNote: "One coffee, please — ordering for two.",
  },
  {
    day: 5,
    week: 1,
    title: "Shop & prices",
    lessonId: "prices",
    scenarioIds: ["shop_buy"],
    readingId: "price_tags",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop"],
    focusNote: "How much? Cash or card.",
  },
  {
    day: 6,
    week: 1,
    title: "Restaurant dinner",
    lessonId: "bill",
    scenarioIds: ["restaurant_order", "ask_bill"],
    readingId: "restaurant_menu",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant"],
    focusNote: "Dietary needs and the bill.",
  },
  {
    day: 7,
    week: 1,
    title: "Week-one review",
    lessonId: "repair",
    scenarioIds: ["mixed_desk_cafe"],
    readingId: "hotel_message",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant"],
    focusNote: "Slowly / write it down / say it again.",
  },
  {
    day: 8,
    week: 2,
    title: "Taxi to the mountains",
    lessonId: "destinations",
    scenarioIds: ["taxi_transfer"],
    readingId: "transfer_voucher",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant"],
    focusNote: "Destination and stop here.",
  },
  {
    day: 9,
    week: 2,
    title: "Directions & tickets",
    lessonId: "directions",
    scenarioIds: ["ask_directions"],
    readingId: "timetable",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant"],
    focusNote: "Left, right, straight, ticket.",
  },
  {
    day: 10,
    week: 2,
    title: "Ski rental",
    lessonId: "we_need",
    scenarioIds: ["ski_rental"],
    readingId: "rental_board",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental"],
    focusNote: "We need two sets — sizes and hire.",
  },
  {
    day: 11,
    week: 2,
    title: "Lift & piste",
    lessonId: "ski_pass",
    scenarioIds: ["lift_pass", "piste_open"],
    readingId: "piste_board",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental", "slopes"],
    focusNote: "Pass, lift, open/closed, help.",
  },
  {
    day: 12,
    week: 2,
    title: "Weather & pharmacy",
    lessonId: "pharmacy",
    scenarioIds: ["pharmacy_help"],
    readingId: "pharmacy_hours",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental", "slopes", "pharmacy"],
    focusNote: "Cold, headache, pharmacy politely.",
  },
  {
    day: 13,
    week: 2,
    title: "Village evening",
    lessonId: "combine",
    scenarioIds: ["dinner_again", "forgotten_item"],
    readingId: "village_flyer",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental", "slopes", "pharmacy"],
    focusNote: "Reuse week-two patterns under noise.",
  },
  {
    day: 14,
    week: 2,
    title: "Capstone tourist day",
    lessonId: "capstone",
    scenarioIds: ["checkout_taxi_cafe"],
    readingId: "postcard",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental", "slopes", "pharmacy"],
    focusNote: "Checkout help, taxi, café — full review.",
  },
];

export function getGeorgiaDayPlan(day: number): GeorgiaDayPlan {
  const clamped = Math.max(1, Math.min(14, day));
  return GEORGIA_DAY_PLANS[clamped - 1]!;
}
