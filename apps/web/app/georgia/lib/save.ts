/**
 * Georgia Tourist Mode save shape (parallel to sejour, additive).
 */

export const GEORGIA_SAVE_KEY = "georgia:v1";

export const GEORGIA_MAX_DAY = 18;

export type GeorgiaPlaceId =
  | "airport"
  | "hotel"
  | "cafe"
  | "restaurant"
  | "shop"
  | "taxi"
  | "rental"
  | "slopes"
  | "pharmacy";

export interface GeorgiaPhrase {
  id: string;
  ka: string;
  latin: string;
  en: string;
  day: number;
  source: string;
}

export interface GeorgiaGap {
  id: string;
  note: string;
}

export type GeorgiaListeningMode = "auto" | "on" | "off";

export interface GeorgiaSave {
  version: 1;
  /** Days already finished. On-screen day is usually day + 1 (capped at GEORGIA_MAX_DAY). */
  day: number;
  phrases: GeorgiaPhrase[];
  mastered: string[];
  gaps: GeorgiaGap[];
  lessonsDone: string[];
  scenariosDone: string[];
  readingsDone: string[];
  unlocked: GeorgiaPlaceId[];
  visits: Record<string, number>;
  drill: { ka: string; latin: string; en: string }[];
  /** Opening tutorial completed (French arrival pattern). */
  tutorialDone?: boolean;
  listeningMode?: GeorgiaListeningMode;
  /** Checkpoint days completed (3/7/10/14). */
  checkpointsDone?: number[];
}

export function emptyGeorgiaSave(): GeorgiaSave {
  return {
    version: 1,
    day: 0,
    phrases: [],
    mastered: [],
    gaps: [],
    lessonsDone: [],
    scenariosDone: [],
    readingsDone: [],
    unlocked: ["airport"],
    visits: {},
    drill: [],
    tutorialDone: false,
    listeningMode: "auto",
    checkpointsDone: [],
  };
}

function isPlace(value: unknown): value is GeorgiaPlaceId {
  return (
    typeof value === "string" &&
    ["airport", "hotel", "cafe", "restaurant", "shop", "taxi", "rental", "slopes", "pharmacy"].includes(value)
  );
}

export function parseGeorgiaSave(raw: unknown): GeorgiaSave | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<GeorgiaSave>;
  if (item.version !== 1) return null;
  const day = Number.isInteger(item.day) && (item.day as number) >= 0 ? (item.day as number) : 0;
  const unlocked: GeorgiaPlaceId[] = Array.isArray(item.unlocked)
    ? item.unlocked.filter(isPlace)
    : (["airport"] as GeorgiaPlaceId[]);
  const listeningMode: GeorgiaListeningMode =
    item.listeningMode === "on" || item.listeningMode === "off" || item.listeningMode === "auto"
      ? item.listeningMode
      : "auto";
  return {
    version: 1,
    day,
    phrases: Array.isArray(item.phrases) ? (item.phrases as GeorgiaPhrase[]).slice(0, 200) : [],
    mastered: Array.isArray(item.mastered)
      ? item.mastered.filter((id): id is string => typeof id === "string").slice(0, 96)
      : [],
    gaps: Array.isArray(item.gaps) ? (item.gaps as GeorgiaGap[]).slice(0, 12) : [],
    lessonsDone: Array.isArray(item.lessonsDone)
      ? item.lessonsDone.filter((id): id is string => typeof id === "string").slice(0, 64)
      : [],
    scenariosDone: Array.isArray(item.scenariosDone)
      ? item.scenariosDone.filter((id): id is string => typeof id === "string").slice(0, 64)
      : [],
    readingsDone: Array.isArray(item.readingsDone)
      ? item.readingsDone.filter((id): id is string => typeof id === "string").slice(0, 64)
      : [],
    unlocked: unlocked.length ? unlocked : (["airport"] as GeorgiaPlaceId[]),
    visits:
      item.visits && typeof item.visits === "object"
        ? Object.fromEntries(
            Object.entries(item.visits)
              .filter(([, n]) => typeof n === "number" && Number.isFinite(n))
              .slice(0, 40),
          )
        : {},
    drill: Array.isArray(item.drill) ? (item.drill as GeorgiaSave["drill"]).slice(0, 24) : [],
    tutorialDone: Boolean(item.tutorialDone),
    listeningMode,
    checkpointsDone: Array.isArray(item.checkpointsDone)
      ? item.checkpointsDone.filter((n): n is number => typeof n === "number" && Number.isInteger(n)).slice(0, 8)
      : [],
  };
}
