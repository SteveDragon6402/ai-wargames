import type { GeorgiaPlaceId } from "../lib/save";
import { GEORGIA_DAY_PRESET_MAP, type GeorgiaDayMode } from "./presets";

export interface GeorgiaDayBridge {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
}

export interface GeorgiaDayPlan {
  day: number;
  week: 1 | 2 | 3;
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
  /**
   * Optional full-screen interstitial after mid-script / before Scene B
   * (e.g. D6 hotel → room-service phone cutaway).
   */
  bridgeBeforeB?: GeorgiaDayBridge;
  readingId: string;
  unlockedPlaces: GeorgiaPlaceId[];
  focusNote: string;
}

/** Ordered scene ids for the day (1 on Day 1, 2 on Day 2+). */
export function planSceneIds(plan: GeorgiaDayPlan): string[] {
  return plan.sceneIdB ? [plan.sceneId, plan.sceneIdB] : [plan.sceneId];
}

/**
 * 18-day ski-tourist spine (dinner teach moved before mountain arc).
 * Calendar checkpoints: D3 / D8 / D13 / D18 (labels CP3 / CP7 / CP10 / CP14).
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
    title: "Meal cart + drinks loop",
    lessonId: "inflight_food",
    sceneId: "inflight_meal_day2",
    sceneIdB: "cabin_reinforce_day2",
    scriptLessonId: "script_day2_drinks",
    readingId: "meal_card",
    unlockedPlaces: ["airport"],
    focusNote: "Order with erti/ori + drink; B reinforces D1 drinks and D2 one/two.",
  },
  {
    day: 3,
    week: 1,
    mode: "C",
    title: "Taxi, then hotel teach",
    lessonId: "taxi_hotel_band",
    sceneId: "taxi_only_day3",
    sceneIdB: "hotel_teach_day3",
    scriptLessonId: "script_day3_airport",
    readingId: "airport_signs",
    unlockedPlaces: ["airport", "taxi", "hotel"],
    focusNote: "A taxi only → signs → B hotel teach (reservation, we-two, key, wifi) — CP3.",
  },
  {
    day: 4,
    week: 1,
    mode: "R",
    title: "Reinforce taxi + hotel",
    lessonId: "reinforce_early",
    sceneId: "taxi_water_day4",
    sceneIdB: "hotel_stay_day4",
    scriptLessonId: "script_day4_hotel",
    readingId: "hotel_welcome",
    unlockedPlaces: ["airport", "taxi", "hotel"],
    focusNote: "Pure reinforce: taxi with water offer (D1 vocab) + past hotel stay.",
  },
  {
    day: 5,
    week: 1,
    mode: "C",
    title: "Café, bill & pay",
    lessonId: "cafe_pay",
    sceneId: "cafe_pay_day5",
    sceneIdB: "past_hotel_day5",
    scriptLessonId: "script_day5_cafe",
    readingId: "cafe_menu",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe"],
    focusNote: "Café order + bill + pay cluster; B hotel echo (not café).",
  },
  {
    day: 6,
    week: 1,
    mode: "C",
    title: "Repair → room service",
    lessonId: "repair_english",
    sceneId: "english_repair_day6",
    sceneIdB: "room_service_day6",
    scriptLessonId: "script_day6_light",
    bridgeBeforeB: {
      eyebrow: "Cutaway · Your room",
      title: "You're in your room",
      body: "You're hungry — ordering room service. Clear the desk chat; this is a phone call from the room.",
      cta: "Call room service →",
    },
    readingId: "hotel_message",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe"],
    focusNote: "Repair kit, then hotel→room cutaway: phone room-service order recycles drinks/food.",
  },
  {
    day: 7,
    week: 1,
    mode: "R",
    title: "Early-band consolidation",
    lessonId: "reinforce_mid",
    sceneId: "remix_cafe_day7",
    sceneIdB: "remix_hotel_day7",
    scriptLessonId: "script_day7_doors",
    readingId: "price_tags",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop"],
    focusNote: "Full consolidation: café/bill/pay + hotel past.",
  },
  {
    day: 8,
    week: 1,
    mode: "R",
    title: "Pay consolidation (shop)",
    lessonId: "reinforce_pay_shop",
    sceneId: "shop_pay_reinforce_day8",
    sceneIdB: "past_cafe_day8",
    scriptLessonId: "script_day8_doors",
    readingId: "price_tags",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop"],
    focusNote: "Second consolidation — reinforce pay in a shop context (not first teach) — CP7.",
  },
  {
    day: 9,
    week: 1,
    mode: "C",
    title: "Dinner + checkout teach",
    lessonId: "dinner_exit",
    sceneId: "dinner_exit_day14",
    sceneIdB: "farewell_taxi_day14",
    scriptLessonId: "script_day9_menu",
    readingId: "restaurant_menu",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant"],
    focusNote: "First dinner + checkout teach (after pay consolidation; before mountain arc).",
  },
  {
    day: 10,
    week: 2,
    mode: "C",
    title: "Toward Gudauri",
    lessonId: "mountain_taxi",
    sceneId: "gudauri_day9",
    sceneIdB: "past_taxi_day9",
    scriptLessonId: "script_day10_gudauri",
    readingId: "transfer_voucher",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant"],
    focusNote: "Gudauri + weather soft; B past taxi stop/price.",
  },
  {
    day: 11,
    week: 2,
    mode: "R",
    title: "Transit + stay remix",
    lessonId: "reinforce_transit",
    sceneId: "remix_transit_day10",
    sceneIdB: "remix_pay_day10",
    scriptLessonId: "script_day11_light",
    readingId: "transfer_voucher",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant"],
    focusNote: "Pure remix: taxi/Gudauri + hotel/pay.",
  },
  {
    day: 12,
    week: 2,
    mode: "C",
    title: "Where is the toilet?",
    lessonId: "directions",
    sceneId: "where_day11",
    sceneIdB: "past_cafe_day11",
    scriptLessonId: "script_day12_where",
    readingId: "timetable",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant"],
    focusNote: "Where/toilet peak script; B past café/pay.",
  },
  {
    day: 13,
    week: 2,
    mode: "C",
    title: "Rental + lift",
    lessonId: "rental_lift",
    sceneId: "rental_lift_day12",
    sceneIdB: "past_where_day12",
    scriptLessonId: "script_day13_rental_piste",
    readingId: "rental_board",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental", "slopes"],
    focusNote: "Two sets + pass/open; B past where — CP10 on calendar D13.",
  },
  {
    day: 14,
    week: 2,
    mode: "R",
    title: "Mountain / pay / hotel remix",
    lessonId: "reinforce_mountain",
    sceneId: "remix_mountain_day13",
    sceneIdB: "remix_hotel_pay_day13",
    scriptLessonId: "script_day14_light",
    readingId: "piste_board",
    unlockedPlaces: ["airport", "taxi", "hotel", "cafe", "shop", "restaurant", "rental", "slopes"],
    focusNote: "Post-rental consolidation before pharmacy — mountain + pay + hotel (not dinner first-teach).",
  },
  {
    day: 15,
    week: 3,
    mode: "C",
    title: "Pharmacy + dinner past",
    lessonId: "pharmacy",
    sceneId: "pharmacy_day15",
    sceneIdB: "dinner_past_day15",
    scriptLessonId: "script_day15_pharmacy",
    readingId: "pharmacy_hours",
    unlockedPlaces: [
      "airport",
      "taxi",
      "hotel",
      "cafe",
      "shop",
      "restaurant",
      "rental",
      "slopes",
      "pharmacy",
    ],
    focusNote: "Present pharmacy teach; B reinforces dinner/bill (not pharmacy echo).",
  },
  {
    day: 16,
    week: 3,
    mode: "R",
    title: "Dinner / checkout reinforce",
    lessonId: "reinforce_late_dinner",
    sceneId: "remix_dinner_day16",
    sceneIdB: "remix_checkout_day16",
    scriptLessonId: "script_day16_light",
    readingId: "restaurant_menu",
    unlockedPlaces: [
      "airport",
      "taxi",
      "hotel",
      "cafe",
      "shop",
      "restaurant",
      "rental",
      "slopes",
      "pharmacy",
    ],
    focusNote: "Reinforce-only: dinner/bill + checkout (first taught on D9).",
  },
  {
    day: 17,
    week: 3,
    mode: "R",
    title: "Mountain / where / repair",
    lessonId: "reinforce_late_mountain",
    sceneId: "remix_where_day17",
    sceneIdB: "remix_repair_day17",
    scriptLessonId: "script_day17_light",
    readingId: "piste_board",
    unlockedPlaces: [
      "airport",
      "taxi",
      "hotel",
      "cafe",
      "shop",
      "restaurant",
      "rental",
      "slopes",
      "pharmacy",
    ],
    focusNote: "Reinforce-only: where/mountain + repair recovery.",
  },
  {
    day: 18,
    week: 3,
    mode: "R",
    title: "Trip close remix",
    lessonId: "reinforce_capstone",
    sceneId: "remix_pharmacy_day18",
    sceneIdB: "remix_exit_day18",
    scriptLessonId: "script_day18_light",
    readingId: "pharmacy_hours",
    unlockedPlaces: [
      "airport",
      "taxi",
      "hotel",
      "cafe",
      "shop",
      "restaurant",
      "rental",
      "slopes",
      "pharmacy",
    ],
    focusNote: "Final reinforce — pharmacy + dinner/exit recycle — CP14.",
  },
];

export const GEORGIA_TEACH_DAYS = 18;
export const GEORGIA_MAX_DAY = 18;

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
