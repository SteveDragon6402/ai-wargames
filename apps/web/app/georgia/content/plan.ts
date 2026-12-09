import type { GeorgiaPlaceId } from "../lib/save";
import { GEORGIA_DAY_PRESET_MAP, type GeorgiaDayMode } from "./presets";

export interface GeorgiaDayPlan {
  day: number;
  week: 1 | 2;
  title: string;
  mode: GeorgiaDayMode;
  lessonId: string;
  /** Scene A (always). */
  sceneId: string;
  /** Scene B for Day 2+ dual interactions (omit on Day 1). */
  sceneIdB?: string;
  /**
   * Mid-day Mkhedruli sign/script recognition beat (Day 2+ only).
   * Sits between Scene A and Scene B.
   */
  scriptLessonId?: string;
  readingId: string;
  unlockedPlaces: GeorgiaPlaceId[];
  focusNote: string;
}

/** Ordered scene ids for the day (1 on Day 1, 2 on Day 2+). */
export function planSceneIds(plan: GeorgiaDayPlan): string[] {
  return plan.sceneIdB ? [plan.sceneId, plan.sceneIdB] : [plan.sceneId];
}

/**
 * Interleaved T/C/R spine (georgia-reinforcement-addendum §3).
 * Calendar checkpoints: D3 / D8 / D12 / D14 (labels CP3 / CP7 / CP10 / CP14).
 */
export const GEORGIA_DAY_PLANS: GeorgiaDayPlan[] = [
  {
    day: 1,
    week: 1,
    mode: "T",
    title: "Cabin drink pack",
    lessonId: "cabin_basics",
    sceneId: "cabin_day1",
    readingId: "cabin_card",
    unlockedPlaces: ["airport"],
    focusNote: "Hello, thanks, and the full drink/snack pack.",
  },
  {
    day: 2,
    week: 1,
    mode: "T",
    title: "Meal cart + cabin reinforce",
    lessonId: "inflight_food",
    sceneId: "inflight_meal_day2",
    sceneIdB: "cabin_reinforce_day2",
    scriptLessonId: "script_day2_drinks",
    readingId: "meal_card",
    unlockedPlaces: ["airport"],
    focusNote: "Order with erti + drink; recycle cabin drinks on the second chat.",
  },
  {
    day: 3,
    week: 1,
    mode: "C",
    title: "Taxi + hotel teach",
    lessonId: "taxi_hotel_band",
    sceneId: "taxi_hotel_day3",
    sceneIdB: "hotel_teach_day3",
    scriptLessonId: "script_day3_airport",
    readingId: "airport_signs",
    unlockedPlaces: ["airport", "taxi", "hotel"],
    focusNote: "Taxi to hotel, then present-teach key / wifi / sauzme — CP3.",
  },
  {
    day: 4,
    week: 1,
    mode: "R",
    title: "Reinforce order + check-in",
    lessonId: "reinforce_early",
    sceneId: "reinforce_order_day4",
    sceneIdB: "hotel_stay_day4",
    scriptLessonId: "script_day4_hotel",
    readingId: "hotel_welcome",
    unlockedPlaces: ["airport", "taxi", "hotel"],
    focusNote: "Pure reinforce: past drinks/order + past hotel stay.",
  },
  {
    day: 5,
    week: 1,
    mode: "T",
    title: "Café + bill",
    lessonId: "cafe_order",
    sceneId: "cafe_day5",
    sceneIdB: "past_drinks_day5",
    scriptLessonId: "script_day5_cafe",
    readingId: "cafe_menu",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe"],
    focusNote: "Order for two and ask for the bill; second chat recycles earlier drinks.",
  },
  {
    day: 6,
    week: 1,
    mode: "C",
    title: "Repair → resume",
    lessonId: "repair_english",
    sceneId: "english_repair_day6",
    sceneIdB: "past_hotel_day6",
    scriptLessonId: "script_day6_light",
    readingId: "hotel_message",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe"],
    focusNote: "Repair kit, then resume; second chat recycles hotel lines.",
  },
  {
    day: 7,
    week: 1,
    mode: "R",
    title: "Early-band remix",
    lessonId: "reinforce_mid",
    sceneId: "remix_cafe_day7",
    sceneIdB: "remix_hotel_day7",
    scriptLessonId: "script_day7_doors",
    readingId: "price_tags",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop"],
    focusNote: "Pure remix: café/bill + hotel/taxi past.",
  },
  {
    day: 8,
    week: 1,
    mode: "C",
    title: "Shop & pay",
    lessonId: "shop_prices",
    sceneId: "shop_day8",
    sceneIdB: "past_cafe_day8",
    scriptLessonId: "script_day8_doors",
    readingId: "price_tags",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop"],
    focusNote: "Price + card pay; B past café/bill — CP7 on calendar D8.",
  },
  {
    day: 9,
    week: 2,
    mode: "C",
    title: "Toward Gudauri",
    lessonId: "mountain_taxi",
    sceneId: "gudauri_day9",
    sceneIdB: "past_taxi_day9",
    scriptLessonId: "script_day9_gudauri",
    readingId: "transfer_voucher",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop"],
    focusNote: "Gudauri + weather soft; B past taxi stop/price.",
  },
  {
    day: 10,
    week: 2,
    mode: "R",
    title: "Transit + stay remix",
    lessonId: "reinforce_transit",
    sceneId: "remix_transit_day10",
    sceneIdB: "remix_pay_day10",
    scriptLessonId: "script_day10_light",
    readingId: "transfer_voucher",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop"],
    focusNote: "Pure remix: taxi/Gudauri + hotel/pay.",
  },
  {
    day: 11,
    week: 2,
    mode: "C",
    title: "Where is the toilet?",
    lessonId: "directions",
    sceneId: "where_day11",
    sceneIdB: "past_cafe_day11",
    scriptLessonId: "script_day11_where",
    readingId: "timetable",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop"],
    focusNote: "Where/toilet peak script; B past café/pay.",
  },
  {
    day: 12,
    week: 2,
    mode: "C",
    title: "Rental + lift",
    lessonId: "rental_lift",
    sceneId: "rental_lift_day12",
    sceneIdB: "past_where_day12",
    scriptLessonId: "script_day12_rental_piste",
    readingId: "rental_board",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "rental", "slopes"],
    focusNote: "Two sets + pass/open; B past where — CP10 on calendar D12.",
  },
  {
    day: 13,
    week: 2,
    mode: "C",
    title: "Pharmacy + mountain past",
    lessonId: "pharmacy",
    sceneId: "pharmacy_day13",
    sceneIdB: "mountain_past_day13",
    scriptLessonId: "script_day13_pharmacy",
    readingId: "pharmacy_hours",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "rental", "slopes", "pharmacy"],
    focusNote: "Present pharmacy teach; B past rental/lift/where.",
  },
  {
    day: 14,
    week: 2,
    mode: "C",
    title: "Dinner + checkout",
    lessonId: "dinner_exit",
    sceneId: "dinner_exit_day14",
    sceneIdB: "farewell_taxi_day14",
    scriptLessonId: "script_day14_menu",
    readingId: "restaurant_menu",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental", "slopes", "pharmacy"],
    focusNote: "Capstone dinner+exit (G8); B past taxi — CP14.",
  },
];

export const GEORGIA_TEACH_DAYS = 14;
export const GEORGIA_MAX_DAY = 14;

export function getGeorgiaDayPlan(day: number): GeorgiaDayPlan {
  const clamped = Math.max(1, Math.min(GEORGIA_MAX_DAY, day));
  return GEORGIA_DAY_PLANS[clamped - 1]!;
}

/** Pure reinforce days (warm-up vocab remix; no new productive). */
export function isRecallDay(day: number): boolean {
  return GEORGIA_DAY_PRESET_MAP[day]?.mode === "R";
}

export function dayMode(day: number): GeorgiaDayMode {
  return GEORGIA_DAY_PRESET_MAP[day]?.mode ?? getGeorgiaDayPlan(day).mode;
}
