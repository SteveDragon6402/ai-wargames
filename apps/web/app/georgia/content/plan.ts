import type { GeorgiaPlaceId } from "../lib/save";

export interface GeorgiaDayPlan {
  day: number;
  week: 1 | 2;
  title: string;
  lessonId: string;
  sceneId: string;
  readingId: string;
  unlockedPlaces: GeorgiaPlaceId[];
  focusNote: string;
}

export const GEORGIA_DAY_PLANS: GeorgiaDayPlan[] = [
  {
    day: 1,
    week: 1,
    title: "Cabin basics",
    lessonId: "cabin_basics",
    sceneId: "cabin_day1",
    readingId: "cabin_card",
    unlockedPlaces: ["airport"],
    focusNote: "Hello, thanks, water — plus kartuli ar vitsi survival.",
  },
  {
    day: 2,
    week: 1,
    title: "In-flight food",
    lessonId: "inflight_food",
    sceneId: "inflight_meal_day2",
    readingId: "meal_card",
    unlockedPlaces: ["airport"],
    focusNote: "Order a drink on the meal cart.",
  },
  {
    day: 3,
    week: 1,
    title: "Taxi",
    lessonId: "taxi_basics",
    sceneId: "taxi_day3",
    readingId: "airport_signs",
    unlockedPlaces: ["airport", "taxi"],
    focusNote: "Taxi to the hotel — destination and stop.",
  },
  {
    day: 4,
    week: 1,
    title: "Hotel check-in",
    lessonId: "hotel_checkin",
    sceneId: "hotel_checkin_day4",
    readingId: "hotel_welcome",
    unlockedPlaces: ["airport", "taxi", "hotel"],
    focusNote: "Reservation, we are two, key, wifi.",
  },
  {
    day: 5,
    week: 1,
    title: "Café order",
    lessonId: "cafe_order",
    sceneId: "cafe_day5",
    readingId: "cafe_menu",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe"],
    focusNote: "Coffee/tea for two; ask what is this?",
  },
  {
    day: 6,
    week: 1,
    title: "English? Slowly?",
    lessonId: "repair_english",
    sceneId: "english_repair_day6",
    readingId: "hotel_message",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe"],
    focusNote: "Repair strategies when Georgian fails.",
  },
  {
    day: 7,
    week: 1,
    title: "Shop & prices",
    lessonId: "shop_prices",
    sceneId: "shop_day7",
    readingId: "price_tags",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop"],
    focusNote: "How much? Card, cash, receipt.",
  },
  {
    day: 8,
    week: 2,
    title: "Toward Gudauri",
    lessonId: "mountain_taxi",
    sceneId: "mountain_taxi_day8",
    readingId: "transfer_voucher",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop"],
    focusNote: "Destination, stop, cold/snow/good.",
  },
  {
    day: 9,
    week: 2,
    title: "Directions",
    lessonId: "directions",
    sceneId: "directions_day9",
    readingId: "timetable",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop"],
    focusNote: "Where is…? Left, right, straight.",
  },
  {
    day: 10,
    week: 2,
    title: "Ski rental",
    lessonId: "ski_rental",
    sceneId: "rental_day10",
    readingId: "rental_board",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "rental"],
    focusNote: "Two sets and size.",
  },
  {
    day: 11,
    week: 2,
    title: "Lift & piste",
    lessonId: "lift_piste",
    sceneId: "lift_day11",
    readingId: "piste_board",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "rental", "slopes"],
    focusNote: "Pass, open/closed, help.",
  },
  {
    day: 12,
    week: 2,
    title: "Pharmacy",
    lessonId: "pharmacy",
    sceneId: "pharmacy_day12",
    readingId: "pharmacy_hours",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "rental", "slopes", "pharmacy"],
    focusNote: "Headache / medicine politely.",
  },
  {
    day: 13,
    week: 2,
    title: "Village dinner",
    lessonId: "village_dinner",
    sceneId: "dinner_day13",
    readingId: "restaurant_menu",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental", "slopes", "pharmacy"],
    focusNote: "Local food, wine or beer, and the bill.",
  },
  {
    day: 14,
    week: 2,
    title: "Checkout & goodbye",
    lessonId: "capstone",
    sceneId: "capstone_day14",
    readingId: "postcard",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental", "slopes", "pharmacy"],
    focusNote: "Checkout, goodbye, recycle survival phrases.",
  },
  // Days 15–18 — recall / repetition (overnight brief; French uses /course/vocab + weeklies instead)
  {
    day: 15,
    week: 2,
    title: "Recall · cabin & café",
    lessonId: "cabin_basics",
    sceneId: "recall_cafe_day15",
    readingId: "cafe_menu",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental", "slopes", "pharmacy"],
    focusNote: "Recall greetings and café orders — no new vocabulary.",
  },
  {
    day: 16,
    week: 2,
    title: "Recall · hotel & shop",
    lessonId: "hotel_checkin",
    sceneId: "recall_shop_day16",
    readingId: "price_tags",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental", "slopes", "pharmacy"],
    focusNote: "Recall desk + prices without English gloss crutches.",
  },
  {
    day: 17,
    week: 2,
    title: "Recall · mountain",
    lessonId: "ski_rental",
    sceneId: "recall_rental_day17",
    readingId: "rental_board",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental", "slopes", "pharmacy"],
    focusNote: "Recall rental and piste survival lines.",
  },
  {
    day: 18,
    week: 2,
    title: "Recall · farewell mix",
    lessonId: "capstone",
    sceneId: "recall_capstone_day18",
    readingId: "postcard",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental", "slopes", "pharmacy"],
    focusNote: "Final recall: checkout, thanks, goodbye.",
  },
];

export const GEORGIA_TEACH_DAYS = 14;
export const GEORGIA_MAX_DAY = 18;

export function getGeorgiaDayPlan(day: number): GeorgiaDayPlan {
  const clamped = Math.max(1, Math.min(GEORGIA_MAX_DAY, day));
  return GEORGIA_DAY_PLANS[clamped - 1]!;
}

export function isRecallDay(day: number): boolean {
  return day >= 15 && day <= GEORGIA_MAX_DAY;
}
