/**
 * Multi-skill scene presets + day→preset map + weakness tags.
 * 18-day restructure spine (georgia-curriculum-restructure-2026-12-10).
 */

export type GeorgiaWeaknessTag =
  | "drinks"
  | "taxi"
  | "hotel"
  | "breakfast"
  | "bill"
  | "repair"
  | "where"
  | "pay"
  | "mountain"
  | "health"
  | "exit"
  | "polite";

export type GeorgiaDayMode = "T" | "C" | "R";

export interface GeorgiaScenePreset {
  id: string;
  title: string;
  clusters: string[];
  tags: GeorgiaWeaknessTag[];
  /** Past-only reinforce preset (safe for D5+ B). */
  pastOnly?: boolean;
}

export const GEORGIA_PRESETS: GeorgiaScenePreset[] = [
  { id: "a_cabin_drinks", title: "Cabin drinks", clusters: ["polite", "drinks"], tags: ["polite", "drinks"] },
  { id: "a_meal_order", title: "Meal order", clusters: ["order"], tags: ["drinks"] },
  { id: "a_taxi_to_hotel", title: "Taxi only", clusters: ["taxi"], tags: ["taxi"] },
  {
    id: "b_hotel_teach",
    title: "Hotel present teach",
    clusters: ["reservation", "we-two", "key", "wifi", "sauzme"],
    tags: ["hotel", "breakfast"],
  },
  {
    id: "b_hotel_stay",
    title: "Hotel stay recycle",
    clusters: ["key", "wifi", "sauzme"],
    tags: ["hotel", "breakfast"],
    pastOnly: true,
  },
  {
    id: "a_taxi_water",
    title: "Taxi + water offer",
    clusters: ["taxi", "water"],
    tags: ["taxi", "drinks"],
    pastOnly: true,
  },
  { id: "a_cafe_bill", title: "Café + bill + pay", clusters: ["order", "bill", "pay"], tags: ["drinks", "bill", "pay"] },
  { id: "a_repair_resume", title: "Repair → resume", clusters: ["repair", "past ask"], tags: ["repair", "drinks"] },
  {
    id: "b_room_service",
    title: "Room-service phone",
    clusters: ["order", "drinks"],
    tags: ["hotel", "drinks"],
    pastOnly: true,
  },
  { id: "a_shop_pay", title: "Shop pay reinforce", clusters: ["price", "card"], tags: ["pay"], pastOnly: true },
  { id: "a_gudauri_weather", title: "Gudauri + weather", clusters: ["gudauri", "weather"], tags: ["taxi", "mountain"] },
  { id: "a_where_order", title: "Where + soft order", clusters: ["where", "drink soft"], tags: ["where", "drinks"] },
  { id: "a_rental_lift", title: "Rental + lift", clusters: ["rental", "pass/open"], tags: ["mountain"] },
  { id: "a_pharmacy", title: "Pharmacy present", clusters: ["pharmacy"], tags: ["health"] },
  {
    id: "a_dinner_exit",
    title: "Dinner + exit close",
    clusters: ["dinner", "checkout"],
    tags: ["bill", "exit"],
  },
  {
    id: "b_drinks_polite",
    title: "Drinks + polite + numbers",
    clusters: ["drinks", "polite", "one/two"],
    tags: ["drinks", "polite"],
  },
  {
    id: "b_order_bill",
    title: "Order + bill",
    clusters: ["order", "bill"],
    tags: ["drinks", "bill"],
    pastOnly: true,
  },
  {
    id: "b_taxi_recycle",
    title: "Taxi recycle",
    clusters: ["stop", "price"],
    tags: ["taxi"],
    pastOnly: true,
  },
  { id: "b_pay_recycle", title: "Pay recycle", clusters: ["pay"], tags: ["pay"], pastOnly: true },
  {
    id: "b_where_then_order",
    title: "Where → drink",
    clusters: ["where", "drink"],
    tags: ["where", "drinks"],
    pastOnly: true,
  },
  {
    id: "b_mountain_past",
    title: "Mountain past",
    clusters: ["rental", "lift", "where"],
    tags: ["mountain", "where"],
    pastOnly: true,
  },
  {
    id: "b_checkout_taxi",
    title: "Taxi farewell",
    clusters: ["taxi farewell"],
    tags: ["taxi", "exit"],
    pastOnly: true,
  },
  {
    id: "b_dinner_past",
    title: "Dinner past",
    clusters: ["dinner", "bill"],
    tags: ["bill", "drinks"],
    pastOnly: true,
  },
];

export function presetById(id: string): GeorgiaScenePreset | undefined {
  return GEORGIA_PRESETS.find((p) => p.id === id);
}

/** Calendar day → A/B preset wiring. */
export const GEORGIA_DAY_PRESET_MAP: Record<
  number,
  { mode: GeorgiaDayMode; presetA: string; presetB?: string; listenFirstB?: boolean }
> = {
  1: { mode: "T", presetA: "a_cabin_drinks" },
  2: { mode: "T", presetA: "a_meal_order", presetB: "b_drinks_polite", listenFirstB: false },
  3: { mode: "C", presetA: "a_taxi_to_hotel", presetB: "b_hotel_teach", listenFirstB: false },
  4: { mode: "R", presetA: "a_taxi_water", presetB: "b_hotel_stay", listenFirstB: true },
  5: { mode: "C", presetA: "a_cafe_bill", presetB: "b_hotel_stay", listenFirstB: true },
  6: { mode: "C", presetA: "a_repair_resume", presetB: "b_room_service", listenFirstB: true },
  7: { mode: "R", presetA: "b_order_bill", presetB: "b_hotel_stay", listenFirstB: true },
  8: { mode: "R", presetA: "a_shop_pay", presetB: "b_order_bill", listenFirstB: true },
  9: { mode: "C", presetA: "a_dinner_exit", presetB: "b_checkout_taxi", listenFirstB: true },
  10: { mode: "C", presetA: "a_gudauri_weather", presetB: "b_taxi_recycle", listenFirstB: true },
  11: { mode: "R", presetA: "b_taxi_recycle", presetB: "b_pay_recycle", listenFirstB: true },
  12: { mode: "C", presetA: "a_where_order", presetB: "b_order_bill", listenFirstB: true },
  13: { mode: "C", presetA: "a_rental_lift", presetB: "b_where_then_order", listenFirstB: true },
  14: { mode: "R", presetA: "b_mountain_past", presetB: "b_pay_recycle", listenFirstB: true },
  15: { mode: "C", presetA: "a_pharmacy", presetB: "b_dinner_past", listenFirstB: true },
  16: { mode: "R", presetA: "b_dinner_past", presetB: "b_hotel_stay", listenFirstB: true },
  17: { mode: "R", presetA: "b_where_then_order", presetB: "a_repair_resume", listenFirstB: true },
  18: { mode: "R", presetA: "a_pharmacy", presetB: "b_checkout_taxi", listenFirstB: true },
};

export function dayPresetMap(day: number) {
  return GEORGIA_DAY_PRESET_MAP[day];
}

/** True when B should force listen-first (past-only / R). */
export function shouldListenFirstB(day: number): boolean {
  const row = GEORGIA_DAY_PRESET_MAP[day];
  if (!row?.presetB) return false;
  if (row.mode === "R") return true;
  return Boolean(row.listenFirstB);
}
