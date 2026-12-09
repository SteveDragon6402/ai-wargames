import type { GeorgiaPlaceId } from "../lib/save";

export interface GeorgiaDayPlan {
  day: number;
  week: 1 | 2;
  title: string;
  lessonId: string;
  /** Scene A (always). */
  sceneId: string;
  /** Scene B for Day 2+ dual interactions (omit on Day 1). */
  sceneIdB?: string;
  readingId: string;
  unlockedPlaces: GeorgiaPlaceId[];
  focusNote: string;
}

/** Ordered scene ids for the day (1 on Day 1, 2 on Day 2+). */
export function planSceneIds(plan: GeorgiaDayPlan): string[] {
  return plan.sceneIdB ? [plan.sceneId, plan.sceneIdB] : [plan.sceneId];
}

export const GEORGIA_DAY_PLANS: GeorgiaDayPlan[] = [
  {
    day: 1,
    week: 1,
    title: "Cabin drink pack",
    lessonId: "cabin_basics",
    sceneId: "cabin_day1",
    readingId: "cabin_card",
    unlockedPlaces: ["airport"],
    focusNote: "Hello, thanks, and the full drink/snack pack — water, coffee, tea, wine, snack.",
  },
  {
    day: 2,
    week: 1,
    title: "Meal cart + cabin reinforce",
    lessonId: "inflight_food",
    sceneId: "inflight_meal_day2",
    sceneIdB: "cabin_reinforce_day2",
    readingId: "meal_card",
    unlockedPlaces: ["airport"],
    focusNote: "Order with erti + drink; second cabin beat recycles the drink pack.",
  },
  {
    day: 3,
    week: 1,
    title: "Taxi + arrivals",
    lessonId: "taxi_basics",
    sceneId: "arrivals_taxi_day3",
    sceneIdB: "taxi_day3",
    readingId: "airport_signs",
    unlockedPlaces: ["airport", "taxi"],
    focusNote: "Find a taxi, then ride to the hotel — stop here / how much?",
  },
  {
    day: 4,
    week: 1,
    title: "Hotel check-in",
    lessonId: "hotel_checkin",
    sceneId: "hotel_checkin_day4",
    readingId: "hotel_welcome",
    unlockedPlaces: ["airport", "taxi", "hotel"],
    focusNote: "Reservation as two, then key / wifi follow-up.",
  },
  {
    day: 5,
    week: 1,
    title: "Café order",
    lessonId: "cafe_order",
    sceneId: "cafe_day5",
    readingId: "cafe_menu",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe"],
    focusNote: "Drinks for two; mystery dish or soft bill — Georgian-only staff.",
  },
  {
    day: 6,
    week: 1,
    title: "English? Slowly?",
    lessonId: "repair_english",
    sceneId: "english_repair_day6",
    readingId: "hotel_message",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe"],
    focusNote: "Repair kit when Georgian fails; Scene B mostly recycles café/hotel.",
  },
  {
    day: 7,
    week: 1,
    title: "Shop & prices",
    lessonId: "shop_prices",
    sceneId: "shop_day7",
    readingId: "price_tags",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop"],
    focusNote: "How much? Then card / receipt — checkpoint 7.",
  },
  {
    day: 8,
    week: 2,
    title: "Toward Gudauri",
    lessonId: "mountain_taxi",
    sceneId: "mountain_taxi_day8",
    readingId: "transfer_voucher",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop"],
    focusNote: "Gudauri transfer, then soft weather chat in the taxi.",
  },
  {
    day: 9,
    week: 2,
    title: "Directions",
    lessonId: "directions",
    sceneId: "directions_day9",
    readingId: "timetable",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop"],
    focusNote: "Where is…? Left, right, straight — Scene B recycles.",
  },
  {
    day: 10,
    week: 2,
    title: "Ski rental",
    lessonId: "ski_rental",
    sceneId: "rental_day10",
    readingId: "rental_board",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "rental"],
    focusNote: "Two sets, then size/fit follow-up — checkpoint 10.",
  },
  {
    day: 11,
    week: 2,
    title: "Lift & piste",
    lessonId: "lift_piste",
    sceneId: "lift_day11",
    readingId: "piste_board",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "rental", "slopes"],
    focusNote: "Ski pass, sabagiro, open/closed; Scene B recycles weather/pass.",
  },
  {
    day: 12,
    week: 2,
    title: "Pharmacy",
    lessonId: "pharmacy",
    sceneId: "pharmacy_day12",
    readingId: "pharmacy_hours",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "rental", "slopes", "pharmacy"],
    focusNote: "Aptiaki / unwell / medicine; then directions recycle.",
  },
  {
    day: 13,
    week: 2,
    title: "Village dinner",
    lessonId: "village_dinner",
    sceneId: "dinner_day13",
    readingId: "restaurant_menu",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental", "slopes", "pharmacy"],
    focusNote: "Local food + without meat; drink/bill recycle.",
  },
  {
    day: 14,
    week: 2,
    title: "Checkout & goodbye",
    lessonId: "capstone",
    sceneId: "capstone_day14",
    readingId: "postcard",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental", "slopes", "pharmacy"],
    focusNote: "Checkout + nakhvamdis; farewell taxi recycle — checkpoint 14.",
  },
  {
    day: 15,
    week: 2,
    title: "Recall · cabin & café",
    lessonId: "cabin_basics",
    sceneId: "recall_cafe_day15",
    readingId: "cafe_menu",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental", "slopes", "pharmacy"],
    focusNote: "Recall polite + drinks — no new vocabulary.",
  },
  {
    day: 16,
    week: 2,
    title: "Recall · hotel & shop",
    lessonId: "hotel_checkin",
    sceneId: "recall_shop_day16",
    readingId: "price_tags",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental", "slopes", "pharmacy"],
    focusNote: "Recall shop pay + hotel wifi/key — no new vocabulary.",
  },
  {
    day: 17,
    week: 2,
    title: "Recall · mountain",
    lessonId: "ski_rental",
    sceneId: "recall_rental_day17",
    readingId: "rental_board",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental", "slopes", "pharmacy"],
    focusNote: "Recall rental + lift/open — no new vocabulary.",
  },
  {
    day: 18,
    week: 2,
    title: "Recall · farewell mix",
    lessonId: "capstone",
    sceneId: "recall_capstone_day18",
    readingId: "postcard",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental", "slopes", "pharmacy"],
    focusNote: "Final recall: dinner bill + checkout/goodbye.",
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
