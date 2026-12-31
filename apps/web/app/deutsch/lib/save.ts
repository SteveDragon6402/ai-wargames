/**
 * Deutsch Phase-1 save — isolated key deutsch:v1.
 */

import { PEOPLE, emptyNotebook } from "../content/people";
import { SUSPECT_SEED } from "../content/suspects";
import type {
  CharacterNotebook,
  CityPlaceId,
  DeutschInProgress,
  DeutschPhase,
  AftermathBeat,
  DeutschPendingReview,
  DeutschPhrase,
  DeutschSavedTurn,
  OfficeRoomId,
  PersonId,
  PublishJudgement,
  SmsThread,
  SuspectCandidate,
  WritingRecord,
} from "../types";

export const DEUTSCH_SAVE_KEY = "deutsch:v1";
export const DEUTSCH_MAX_DAY = 7;
export const DEUTSCH_HISTORY_CAP = 80;
export const DEUTSCH_PHRASE_CAP = 200;

export type {
  CharacterNotebook,
  CityPlaceId,
  DeutschInProgress,
  DeutschPendingReview,
  DeutschPhase,
  AftermathBeat,
  DeutschPhrase,
  DeutschSavedTurn,
  OfficeRoomId,
  PersonId,
  PublishJudgement,
  SmsThread,
  SuspectCandidate,
  WritingRecord,
};

// Re-export save interface (types.ts doesn't export DeutschSave — define here)
export interface DeutschSave {
  version: 1;
  /** Days finished (0 = not started). Play day = min(7, day+1). */
  day: number;
  tutorialDone: boolean;
  /** First-time city-map / stairs tutorial dismissed (replayable from Hilfe). */
  mapNavTutorialDone: boolean;
  flags: string[];
  unlockedPlaces: CityPlaceId[];
  unlockedOfficeRooms: OfficeRoomId[];
  unlockedPeople: PersonId[];
  notebooks: Record<string, CharacterNotebook>;
  suspects: SuspectCandidate[];
  dogBond: number;
  smsThreads: SmsThread[];
  tasksCompleted: string[];
  writings: WritingRecord[];
  phrases: DeutschPhrase[];
  evidenceFailCounts: Record<string, number>;
  leylaAskFails: number;
  /** Latest GM aftermath beats (usually Day 7 publish). */
  aftermath?: AftermathBeat[];
  lastJudgement?: PublishJudgement | null;
  inProgress?: DeutschInProgress | null;
}

const PHASES: DeutschPhase[] = [
  "tutorial",
  "hub",
  "explore",
  "conversation",
  "review",
  "writing",
  "eod_feedback",
  "close",
];

function isPhase(v: unknown): v is DeutschPhase {
  return typeof v === "string" && (PHASES as string[]).includes(v);
}

export function emptyDeutschSave(): DeutschSave {
  const notebooks: Record<string, CharacterNotebook> = {};
  for (const p of PEOPLE) {
    if (p.id === "kalle") continue;
    notebooks[p.id] = emptyNotebook(p, 1);
  }
  return {
    version: 1,
    day: 0,
    tutorialDone: false,
    mapNavTutorialDone: false,
    flags: [],
    unlockedPlaces: ["office"],
    unlockedOfficeRooms: ["open_desk", "konferenz", "kitchenette", "dog_bed"],
    unlockedPeople: ["mira", "anke", "jonas", "tom", "kalle"],
    notebooks,
    suspects: SUSPECT_SEED.map((s) => ({ ...s })),
    dogBond: 0,
    smsThreads: [],
    tasksCompleted: [],
    writings: [],
    phrases: [],
    evidenceFailCounts: {},
    leylaAskFails: 0,
    aftermath: [],
    lastJudgement: null,
    inProgress: null,
  };
}

function parseTurn(raw: unknown): DeutschSavedTurn | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<DeutschSavedTurn>;
  if (item.who !== "you" && item.who !== "them") return null;
  if (typeof item.text !== "string" || !item.text.trim()) return null;
  return { who: item.who, text: item.text.trim().slice(0, 800) };
}

export function parseDeutschInProgress(raw: unknown): DeutschInProgress | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<DeutschInProgress>;
  if (typeof item.day !== "number" || item.day < 1 || item.day > DEUTSCH_MAX_DAY) return null;
  if (!isPhase(item.phase)) return null;
  if (typeof item.placeId !== "string") return null;
  const history = Array.isArray(item.history)
    ? item.history.map(parseTurn).filter((t): t is DeutschSavedTurn => Boolean(t)).slice(-DEUTSCH_HISTORY_CAP)
    : [];
  return {
    day: item.day,
    phase: item.phase,
    placeId: item.placeId as CityPlaceId,
    officeRoomId: typeof item.officeRoomId === "string" ? (item.officeRoomId as OfficeRoomId) : undefined,
    personId: typeof item.personId === "string" ? (item.personId as PersonId) : undefined,
    history,
    draftText: typeof item.draftText === "string" ? item.draftText.slice(0, 12000) : undefined,
    secondaryDraftText:
      typeof item.secondaryDraftText === "string" ? item.secondaryDraftText.slice(0, 12000) : undefined,
    writingPass: typeof item.writingPass === "number" ? Math.max(0, Math.floor(item.writingPass)) : undefined,
    editorReview:
      item.editorReview && typeof item.editorReview === "object"
        ? {
            personId: String((item.editorReview as { personId?: string }).personId ?? "mira") as PersonId,
            briefDe: String((item.editorReview as { briefDe?: string }).briefDe ?? ""),
            openingDe: String((item.editorReview as { openingDe?: string }).openingDe ?? ""),
            returnToWriting: Boolean((item.editorReview as { returnToWriting?: boolean }).returnToWriting),
          }
        : undefined,
    pendingReview: parsePendingReview(item.pendingReview),
    officePlan: typeof item.officePlan === "boolean" ? item.officePlan : undefined,
    updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : new Date().toISOString(),
  };
}

function pickDeutschInProgress(
  base: DeutschSave,
  incoming: DeutschSave,
): DeutschInProgress | null {
  const a = incoming.inProgress ?? null;
  const b = base.inProgress ?? null;
  if (!a && b) {
    if (incoming.day > base.day) return null;
    return b;
  }
  if (a && !b) return a;
  if (!a && !b) return null;
  if (a!.phase === b!.phase && a!.history.length !== b!.history.length) {
    return a!.history.length >= b!.history.length ? a : b;
  }
  const aTs = Date.parse(a!.updatedAt || "") || 0;
  const bTs = Date.parse(b!.updatedAt || "") || 0;
  if (aTs !== bTs) return aTs >= bTs ? a : b;
  const depth = (p: DeutschInProgress) =>
    p.history.length + (p.draftText?.length ?? 0) + (p.officePlan ? 1 : 0);
  return depth(a!) >= depth(b!) ? a : b;
}

export function mergeDeutschSaves(base: DeutschSave, incoming: DeutschSave): DeutschSave {
  return {
    ...base,
    ...incoming,
    inProgress: pickDeutschInProgress(base, incoming),
    flags: incoming.flags.length >= base.flags.length ? incoming.flags : base.flags,
    writings: incoming.writings.length >= base.writings.length ? incoming.writings : base.writings,
  };
}

function parsePendingReview(raw: unknown): DeutschPendingReview | null | undefined {
  if (raw === null) return null;
  if (!raw || typeof raw !== "object") return undefined;
  const item = raw as Partial<DeutschPendingReview>;
  if (typeof item.analysis !== "string" || !item.analysis.trim()) return undefined;
  return {
    storySummary: typeof item.storySummary === "string" ? item.storySummary.slice(0, 2000) : "",
    storyUnlocks: Array.isArray(item.storyUnlocks)
      ? item.storyUnlocks.filter((u): u is string => typeof u === "string").slice(0, 10)
      : [],
    analysis: item.analysis.slice(0, 8000),
    tip: typeof item.tip === "string" ? item.tip.slice(0, 800) : "",
    ready: Boolean(item.ready),
  };
}

function parseSuspect(raw: unknown): SuspectCandidate | null {
  if (!raw || typeof raw !== "object") return null;
  const s = raw as Partial<SuspectCandidate>;
  if (typeof s.id !== "string" || typeof s.displayName !== "string") return null;
  if (!["open", "eliminated", "confirmed", "locked"].includes(String(s.status))) return null;
  return {
    id: s.id as SuspectCandidate["id"],
    displayName: s.displayName,
    blurbDe: typeof s.blurbDe === "string" ? s.blurbDe : "",
    status: s.status as SuspectCandidate["status"],
    eliminatedDay: typeof s.eliminatedDay === "number" ? s.eliminatedDay : undefined,
    evidenceNoteDe: typeof s.evidenceNoteDe === "string" ? s.evidenceNoteDe : undefined,
  };
}

export function parseDeutschSave(raw: unknown): DeutschSave | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<DeutschSave>;
  if (item.version !== 1) return null;
  if (typeof item.day !== "number" || item.day < 0 || item.day > DEUTSCH_MAX_DAY) return null;

  const base = emptyDeutschSave();
  const suspects = Array.isArray(item.suspects)
    ? item.suspects.map(parseSuspect).filter((s): s is SuspectCandidate => Boolean(s))
    : base.suspects;
  if (suspects.length < 4) {
    // merge missing from seed
    for (const seed of base.suspects) {
      if (!suspects.some((s) => s.id === seed.id)) suspects.push(seed);
    }
  }

  return {
    version: 1,
    day: Math.floor(item.day),
    tutorialDone: Boolean(item.tutorialDone),
    mapNavTutorialDone: Boolean(item.mapNavTutorialDone),
    flags: Array.isArray(item.flags) ? item.flags.filter((f) => typeof f === "string").slice(0, 400) : [],
    unlockedPlaces: (() => {
      const places = Array.isArray(item.unlockedPlaces)
        ? (item.unlockedPlaces.filter((p) => typeof p === "string") as CityPlaceId[])
        : [];
      return places.length ? [...new Set([...places, "office" as CityPlaceId])] : base.unlockedPlaces;
    })(),
    unlockedOfficeRooms: (() => {
      const rooms = Array.isArray(item.unlockedOfficeRooms)
        ? (item.unlockedOfficeRooms.filter((p) => typeof p === "string") as OfficeRoomId[])
        : [];
      // Never strand a save with zero rooms (legacy / corrupt saves).
      return rooms.length
        ? [...new Set([...base.unlockedOfficeRooms.filter((r) => ["open_desk", "konferenz", "kitchenette", "dog_bed"].includes(r)), ...rooms])]
        : base.unlockedOfficeRooms;
    })(),
    unlockedPeople: (() => {
      const people = Array.isArray(item.unlockedPeople)
        ? (item.unlockedPeople.filter((p) => typeof p === "string") as PersonId[])
        : [];
      return people.length
        ? [...new Set([...base.unlockedPeople.filter((p) => ["mira", "anke", "jonas", "tom", "kalle"].includes(p)), ...people])]
        : base.unlockedPeople;
    })(),
    notebooks:
      item.notebooks && typeof item.notebooks === "object"
        ? ({ ...base.notebooks, ...(item.notebooks as Record<string, CharacterNotebook>) } as Record<
            string,
            CharacterNotebook
          >)
        : base.notebooks,
    suspects,
    dogBond: typeof item.dogBond === "number" ? Math.max(0, Math.min(20, item.dogBond)) : 0,
    smsThreads: Array.isArray(item.smsThreads) ? (item.smsThreads as SmsThread[]) : [],
    tasksCompleted: Array.isArray(item.tasksCompleted)
      ? item.tasksCompleted.filter((t) => typeof t === "string")
      : [],
    writings: Array.isArray(item.writings) ? (item.writings as WritingRecord[]) : [],
    phrases: Array.isArray(item.phrases) ? (item.phrases as DeutschPhrase[]).slice(-DEUTSCH_PHRASE_CAP) : [],
    evidenceFailCounts:
      item.evidenceFailCounts && typeof item.evidenceFailCounts === "object"
        ? (item.evidenceFailCounts as Record<string, number>)
        : {},
    leylaAskFails: typeof item.leylaAskFails === "number" ? item.leylaAskFails : 0,
    aftermath: Array.isArray(item.aftermath) ? (item.aftermath as AftermathBeat[]) : [],
    lastJudgement:
      item.lastJudgement && typeof item.lastJudgement === "object"
        ? (item.lastJudgement as PublishJudgement)
        : null,
    inProgress: item.inProgress == null ? null : parseDeutschInProgress(item.inProgress),
  };
}

/**
 * Prefer the fresher / richer save.
 * Order: finished day → flag count → mid-day inProgress presence →
 * inProgress.updatedAt → history/draft depth. Ties keep `a`.
 * Used when merging localStorage cache with server (server should win after
 * cookie clear / other device if it has newer inProgress.updatedAt).
 */
export function preferDeutschSave(a: DeutschSave, b: DeutschSave): DeutschSave {
  if (a.day !== b.day) return a.day > b.day ? a : b;
  if (a.flags.length !== b.flags.length) return a.flags.length > b.flags.length ? a : b;
  const aProg = a.inProgress ?? null;
  const bProg = b.inProgress ?? null;
  if (aProg && !bProg) return a;
  if (bProg && !aProg) return b;
  if (aProg && bProg) {
    if (aProg.updatedAt !== bProg.updatedAt) {
      return aProg.updatedAt >= bProg.updatedAt ? a : b;
    }
    const aDepth =
      aProg.history.length +
      (aProg.draftText?.length ?? 0) +
      (aProg.secondaryDraftText?.length ?? 0) +
      (aProg.writingPass ?? 0);
    const bDepth =
      bProg.history.length +
      (bProg.draftText?.length ?? 0) +
      (bProg.secondaryDraftText?.length ?? 0) +
      (bProg.writingPass ?? 0);
    return aDepth >= bDepth ? a : b;
  }
  if (a.writings.length !== b.writings.length) return a.writings.length >= b.writings.length ? a : b;
  if (a.smsThreads.length !== b.smsThreads.length) {
    return a.smsThreads.length >= b.smsThreads.length ? a : b;
  }
  return a;
}

export function playDay(save: DeutschSave): number {
  if (save.day >= DEUTSCH_MAX_DAY) return DEUTSCH_MAX_DAY;
  return Math.min(DEUTSCH_MAX_DAY, Math.max(1, save.day + 1));
}
