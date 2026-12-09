/**
 * Georgia adaptation of French `hideNpcText` (course/engine/answers.ts).
 * Tourist cadence: fade reading crutches ~day 7–10; dinner/restaurant stays readable.
 */

export type GeorgiaListeningMode = "auto" | "on" | "off";

const READABLE_PLACES = new Set(["restaurant"]);
const ERRAND_PLACES = new Set(["cafe", "shop", "pharmacy", "rental", "slopes", "taxi", "hotel", "airport"]);

/**
 * Whether NPC latin chat should stay masked until Hear / reveal.
 * Auto: hide from day ≥ 8 on staff scenes; hide errands after 2 prior visits; dinners readable.
 * C19: callers may force hide via scene.listenFirst (past B / R) regardless of place.
 */
export function hideNpcText(
  day: number,
  place: string,
  mode: GeorgiaListeningMode = "auto",
  visits = 0,
  listenFirst = false,
): boolean {
  if (mode === "off") return false;
  if (mode === "on" || listenFirst) return true;
  if (READABLE_PLACES.has(place) && !listenFirst) return false;
  const d = Math.max(1, Math.min(14, day || 1));
  if (d >= 8 && place !== "restaurant") return true;
  if (ERRAND_PLACES.has(place) && visits >= 2) return true;
  return false;
}

/**
 * Whether English gloss crutches stay on vocab/lesson chrome.
 * Fade starts day 7; mostly gone by day 10+ (Mkhedruli/latin only).
 */
export function showEnglishGloss(day: number): boolean {
  return day < 7;
}

/** Soft EN under lesson examples — weak from day 7, off from day 10. */
export function showLessonEnglish(day: number): boolean {
  return day < 10;
}

export function fadeNote(day: number): string | null {
  if (day >= 8 && day <= 12) {
    return "More of the trip hides its words — listen first, then reveal if you need the latin.";
  }
  if (day >= 7 && day < 8) {
    return "English glosses are fading — lean on latin and Mkhedruli signs.";
  }
  return null;
}
