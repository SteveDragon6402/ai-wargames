/**
 * Georgia Tourist Mode save shape (parallel to sejour, additive).
 */

import { normalizeLatin } from "./answers";
import type { GeorgiaAfterReview } from "./after-review";

export const GEORGIA_SAVE_KEY = "georgia:v1";

export const GEORGIA_MAX_DAY = 18;

export const GEORGIA_PHRASE_CAP = 200;

/** Cap mid-day conversation history so cloud saves stay small. */
export const GEORGIA_HISTORY_CAP = 80;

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

/** Day-flow screens that can be resumed (hub is "no mid-day progress"). */
export type GeorgiaResumePhase =
  | "tutorial"
  | "open"
  | "vocab"
  | "lesson"
  | "roleplay"
  | "script"
  | "bridge"
  | "review"
  | "flashcards"
  | "reading"
  | "checkpoint"
  | "close";

export interface GeorgiaSavedTurn {
  who: "you" | "them";
  text: string;
  pointed?: string;
  gesture?: string;
}

export interface GeorgiaSavedMiss {
  id: string;
  ka: string;
  latin: string;
  en: string;
  note: string;
}

export interface GeorgiaSavedReviewLine {
  role: "you" | "them";
  text: string;
  pointed?: string;
}

/**
 * Mid-day resume snapshot — which day/step plus conversation so far.
 * Cleared when the learner returns to hub or finishes the day.
 */
export interface GeorgiaInProgress {
  day: number;
  phase: GeorgiaResumePhase;
  sceneIndex: number;
  afterReview: GeorgiaAfterReview;
  /** Current roleplay transcript (no audio blobs). */
  history: GeorgiaSavedTurn[];
  /** Unscoped goal ids for the active scene (Roleplay local state). */
  roleplayGoalsDone: string[];
  /** Phrases gathered in the active roleplay before Review. */
  roleplayPhrases: { ka: string; latin: string; en: string }[];
  /** Day-scoped goal ids (`sceneId:goalId`) accumulated across A/B. */
  goalsDone: string[];
  misses: GeorgiaSavedMiss[];
  reviewLines: GeorgiaSavedReviewLine[];
  reviewPhrases: { latin: string; en: string; ka?: string }[];
  checkpointScore?: string | null;
  /** Opening tutorial card index (0–2). Absent on older saves. */
  tutorialStep?: number;
  updatedAt: string;
}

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
  /** Checkpoint days completed (calendar D3 / D8 / D13 / D18). */
  checkpointsDone?: number[];
  /** Automatic mid-day resume — absent/null means hub. */
  inProgress?: GeorgiaInProgress | null;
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
    inProgress: null,
  };
}

const RESUME_PHASES: GeorgiaResumePhase[] = [
  "tutorial",
  "open",
  "vocab",
  "lesson",
  "roleplay",
  "script",
  "bridge",
  "review",
  "flashcards",
  "reading",
  "checkpoint",
  "close",
];

function isResumePhase(value: unknown): value is GeorgiaResumePhase {
  return typeof value === "string" && (RESUME_PHASES as string[]).includes(value);
}

function isAfterReview(value: unknown): value is GeorgiaAfterReview {
  return value === "script" || value === "roleplayB" || value === "flashcards";
}

function parseSavedTurn(raw: unknown): GeorgiaSavedTurn | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<GeorgiaSavedTurn>;
  if (item.who !== "you" && item.who !== "them") return null;
  if (typeof item.text !== "string" || !item.text.trim()) return null;
  return {
    who: item.who,
    text: item.text.trim().slice(0, 400),
    pointed: typeof item.pointed === "string" ? item.pointed.trim().slice(0, 40) : undefined,
    gesture: typeof item.gesture === "string" ? item.gesture.trim().slice(0, 24) : undefined,
  };
}

function parseSavedMiss(raw: unknown): GeorgiaSavedMiss | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<GeorgiaSavedMiss>;
  if (typeof item.id !== "string" || !item.id.trim()) return null;
  return {
    id: item.id.trim().slice(0, 80),
    ka: typeof item.ka === "string" ? item.ka.trim().slice(0, 120) : "",
    latin: typeof item.latin === "string" ? item.latin.trim().slice(0, 120) : "",
    en: typeof item.en === "string" ? item.en.trim().slice(0, 160) : "",
    note: typeof item.note === "string" ? item.note.trim().slice(0, 200) : "",
  };
}

function parseReviewLine(raw: unknown): GeorgiaSavedReviewLine | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<GeorgiaSavedReviewLine>;
  if (item.role !== "you" && item.role !== "them") return null;
  if (typeof item.text !== "string" || !item.text.trim()) return null;
  return {
    role: item.role,
    text: item.text.trim().slice(0, 400),
    pointed: typeof item.pointed === "string" ? item.pointed.trim().slice(0, 40) : undefined,
  };
}

export function parseGeorgiaInProgress(raw: unknown): GeorgiaInProgress | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<GeorgiaInProgress>;
  if (!Number.isInteger(item.day) || (item.day as number) < 1 || (item.day as number) > GEORGIA_MAX_DAY) {
    return null;
  }
  if (!isResumePhase(item.phase)) return null;
  const sceneIndex =
    Number.isInteger(item.sceneIndex) && (item.sceneIndex as number) >= 0 ? (item.sceneIndex as number) : 0;
  const afterReview: GeorgiaAfterReview = isAfterReview(item.afterReview) ? item.afterReview : "flashcards";
  const history = Array.isArray(item.history)
    ? item.history.map(parseSavedTurn).filter((t): t is GeorgiaSavedTurn => Boolean(t)).slice(-GEORGIA_HISTORY_CAP)
    : [];
  const roleplayGoalsDone = Array.isArray(item.roleplayGoalsDone)
    ? item.roleplayGoalsDone.filter((id): id is string => typeof id === "string").slice(0, 32)
    : [];
  const roleplayPhrases = Array.isArray(item.roleplayPhrases)
    ? item.roleplayPhrases
        .filter(
          (p): p is { ka: string; latin: string; en: string } =>
            Boolean(p) &&
            typeof p === "object" &&
            typeof (p as { latin?: unknown }).latin === "string" &&
            typeof (p as { en?: unknown }).en === "string",
        )
        .map((p) => ({
          ka: typeof p.ka === "string" ? p.ka.trim().slice(0, 120) : "",
          latin: p.latin.trim().slice(0, 120),
          en: p.en.trim().slice(0, 160),
        }))
        .slice(0, 24)
    : [];
  const goalsDone = Array.isArray(item.goalsDone)
    ? item.goalsDone.filter((id): id is string => typeof id === "string").slice(0, 64)
    : [];
  const misses = Array.isArray(item.misses)
    ? item.misses.map(parseSavedMiss).filter((m): m is GeorgiaSavedMiss => Boolean(m)).slice(0, 24)
    : [];
  const reviewLines = Array.isArray(item.reviewLines)
    ? item.reviewLines
        .map(parseReviewLine)
        .filter((l): l is GeorgiaSavedReviewLine => Boolean(l))
        .slice(-GEORGIA_HISTORY_CAP)
    : [];
  const reviewPhrases = Array.isArray(item.reviewPhrases)
    ? item.reviewPhrases
        .filter(
          (p): p is { latin: string; en: string; ka?: string } =>
            Boolean(p) &&
            typeof p === "object" &&
            typeof (p as { latin?: unknown }).latin === "string" &&
            typeof (p as { en?: unknown }).en === "string",
        )
        .map((p) => ({
          latin: p.latin.trim().slice(0, 120),
          en: p.en.trim().slice(0, 160),
          ka: typeof p.ka === "string" ? p.ka.trim().slice(0, 120) : undefined,
        }))
        .slice(0, 24)
    : [];
  return {
    day: item.day as number,
    phase: item.phase,
    sceneIndex,
    afterReview,
    history,
    roleplayGoalsDone,
    roleplayPhrases,
    goalsDone,
    misses,
    reviewLines,
    reviewPhrases,
    checkpointScore: typeof item.checkpointScore === "string" ? item.checkpointScore.slice(0, 120) : null,
    tutorialStep:
      Number.isInteger(item.tutorialStep) && (item.tutorialStep as number) >= 0
        ? Math.min(8, item.tutorialStep as number)
        : undefined,
    updatedAt: typeof item.updatedAt === "string" && item.updatedAt ? item.updatedAt : new Date(0).toISOString(),
  };
}

function pickGeorgiaInProgress(
  base: GeorgiaSave,
  incoming: GeorgiaSave,
): GeorgiaInProgress | null {
  const a = incoming.inProgress ?? null;
  const b = base.inProgress ?? null;
  if (!a && b) {
    if (incoming.tutorialDone && b.phase === "tutorial") return null;
    if (incoming.day > base.day) return null;
    return b;
  }
  if (a && !b) return a;
  if (!a && !b) return null;
  const aTs = Date.parse(a!.updatedAt || "") || 0;
  const bTs = Date.parse(b!.updatedAt || "") || 0;
  if (aTs !== bTs) return aTs >= bTs ? a : b;
  const depth = (p: GeorgiaInProgress) =>
    p.history.length + p.sceneIndex + (p.tutorialStep ?? 0) + p.goalsDone.length;
  return depth(a!) >= depth(b!) ? a : b;
}

export function mergeGeorgiaSaves(base: GeorgiaSave, incoming: GeorgiaSave): GeorgiaSave {
  return {
    ...base,
    ...incoming,
    inProgress: pickGeorgiaInProgress(base, incoming),
    phrases: incoming.phrases.length >= base.phrases.length ? incoming.phrases : base.phrases,
  };
}

/** Pick the fresher of two saves (higher day, else mid-day progress, else newer stamp). */
export function preferGeorgiaSave(a: GeorgiaSave, b: GeorgiaSave): GeorgiaSave {
  if (a.day !== b.day) return a.day > b.day ? a : b;
  const aProg = a.inProgress ?? null;
  const bProg = b.inProgress ?? null;
  if (aProg && !bProg) return a;
  if (bProg && !aProg) return b;
  if (aProg && bProg) {
    if (aProg.updatedAt !== bProg.updatedAt) {
      return aProg.updatedAt >= bProg.updatedAt ? a : b;
    }
    const aDepth = aProg.history.length + aProg.goalsDone.length + aProg.sceneIndex;
    const bDepth = bProg.history.length + bProg.goalsDone.length + bProg.sceneIndex;
    return aDepth >= bDepth ? a : b;
  }
  // Same completed day, no mid-progress — prefer richer phrasebook.
  if (a.phrases.length !== b.phrases.length) return a.phrases.length >= b.phrases.length ? a : b;
  return a;
}

function isPlace(value: unknown): value is GeorgiaPlaceId {
  return (
    typeof value === "string" &&
    ["airport", "hotel", "cafe", "restaurant", "shop", "taxi", "rental", "slopes", "pharmacy"].includes(value)
  );
}

function parsePhrase(raw: unknown): GeorgiaPhrase | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<GeorgiaPhrase>;
  const latin = typeof item.latin === "string" ? item.latin.trim().slice(0, 120) : "";
  const en = typeof item.en === "string" ? item.en.trim().slice(0, 160) : "";
  if (!latin || !en) return null;
  const ka = typeof item.ka === "string" ? item.ka.trim().slice(0, 120) : "";
  const day = Number.isInteger(item.day) && (item.day as number) >= 0 ? (item.day as number) : 0;
  const source = typeof item.source === "string" ? item.source.trim().slice(0, 40) || "you" : "you";
  const id =
    typeof item.id === "string" && item.id.trim()
      ? item.id.trim().slice(0, 80)
      : `${day}-${normalizeLatin(latin).slice(0, 40) || "phrase"}`;
  return { id, ka, latin, en, day, source };
}

/** Dedupe by normalized latin; newest latin/en/ka win when merging. Cap 200. */
export function addGeorgiaPhrase(
  phrases: readonly GeorgiaPhrase[],
  input: { latin: string; en: string; ka?: string; source?: string; day?: number; id?: string },
): GeorgiaPhrase[] {
  const latin = input.latin.trim().slice(0, 120);
  const en = input.en.trim().slice(0, 160);
  if (!latin || !en) return [...phrases];
  const key = normalizeLatin(latin);
  if (!key) return [...phrases];
  const next: GeorgiaPhrase = {
    id: input.id?.trim().slice(0, 80) || `${input.day ?? 0}-${key.slice(0, 40)}`,
    ka: (input.ka ?? "").trim().slice(0, 120),
    latin,
    en,
    day: input.day ?? 0,
    source: (input.source ?? "you").trim().slice(0, 40) || "you",
  };
  const without = phrases.filter((p) => normalizeLatin(p.latin) !== key);
  return [...without, next].slice(-GEORGIA_PHRASE_CAP);
}

export function addGeorgiaPhrases(
  phrases: readonly GeorgiaPhrase[],
  batch: readonly { latin: string; en: string; ka?: string; source?: string; day?: number; id?: string }[],
): GeorgiaPhrase[] {
  let next = [...phrases];
  for (const item of batch) next = addGeorgiaPhrase(next, item);
  return next;
}

export function phraseAlreadySaved(phrases: readonly GeorgiaPhrase[], latin: string): boolean {
  const key = normalizeLatin(latin);
  if (!key) return false;
  return phrases.some((p) => normalizeLatin(p.latin) === key);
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
  const phrases = Array.isArray(item.phrases)
    ? item.phrases.map(parsePhrase).filter((p): p is GeorgiaPhrase => Boolean(p)).slice(0, GEORGIA_PHRASE_CAP)
    : [];
  return {
    version: 1,
    day,
    phrases,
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
    inProgress: item.inProgress == null ? null : parseGeorgiaInProgress(item.inProgress),
  };
}
