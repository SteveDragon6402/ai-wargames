import { isTargetUtterance } from "./looks";
import type {
  StayDayEntry,
  StayInProgress,
  StayListeningMode,
  StayPhase,
  StayPhrase,
  StaySave,
  StayTrackId,
  StayTurn,
  StayVocabProgress,
} from "./types";
import { STAY_MAX_DAY } from "./types";

export const ESPANOL_SAVE_KEY = "espanol:v1";
export const AUFENTHALT_SAVE_KEY = "aufenthalt:v1";

const PHASES: StayPhase[] = [
  "hub",
  "grammar",
  "village_host",
  "village_place",
  "vocab",
  "exam",
  "close",
];

function isPhase(value: unknown): value is StayPhase {
  return typeof value === "string" && (PHASES as string[]).includes(value);
}

function isListening(value: unknown): value is StayListeningMode {
  return value === "auto" || value === "on" || value === "off";
}

export function saveKeyFor(track: StayTrackId): string {
  return track === "espanol" ? ESPANOL_SAVE_KEY : AUFENTHALT_SAVE_KEY;
}

export function emptyStaySave(track: StayTrackId, firstPlace: string): StaySave {
  return {
    version: 1,
    track,
    day: 0,
    phrases: [],
    memories: {},
    notebooks: {},
    met: [],
    unlocked: [firstPlace],
    visits: {},
    listeningMode: "auto",
    days: {},
    vocab: {},
    streak: 0,
    bestStreak: 0,
    lastCompletedDate: null,
    inProgress: null,
    playerLines: [],
  };
}

function parseTurn(raw: unknown): StayTurn | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<StayTurn>;
  if (item.who !== "you" && item.who !== "them") return null;
  if (typeof item.text !== "string" || !item.text.trim()) return null;
  return {
    who: item.who,
    text: item.text.trim().slice(0, 400),
    speakerId: typeof item.speakerId === "string" ? item.speakerId.slice(0, 32) : undefined,
  };
}

function parsePhrase(raw: unknown): StayPhrase | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<StayPhrase>;
  const native = typeof item.native === "string" ? item.native.trim() : "";
  if (!native) return null;
  return {
    id: typeof item.id === "string" ? item.id.slice(0, 40) : native.slice(0, 12),
    native: native.slice(0, 180),
    en: typeof item.en === "string" ? item.en.slice(0, 180) : "",
    source: typeof item.source === "string" ? item.source.slice(0, 40) : "",
    day: Number.isInteger(item.day) && (item.day as number) >= 0 ? (item.day as number) : 0,
  };
}

function parseDayEntry(raw: unknown): StayDayEntry | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<StayDayEntry>;
  const stamp = (value: unknown) => (typeof value === "string" && value ? value : null);
  return {
    grammarDoneAt: stamp(item.grammarDoneAt),
    villageDoneAt: stamp(item.villageDoneAt),
    vocabDoneAt: stamp(item.vocabDoneAt),
    examDoneAt: stamp(item.examDoneAt),
    completedAt: stamp(item.completedAt),
  };
}

function parseVocab(raw: unknown): StayVocabProgress | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<StayVocabProgress>;
  if (typeof item.itemId !== "string" || !item.itemId.trim()) return null;
  return {
    itemId: item.itemId.trim().slice(0, 64),
    box: Number.isInteger(item.box) ? Math.max(0, Math.min(5, item.box as number)) : 0,
    correct: Number.isInteger(item.correct) ? Math.max(0, item.correct as number) : 0,
    wrong: Number.isInteger(item.wrong) ? Math.max(0, item.wrong as number) : 0,
    lastSeenAt: typeof item.lastSeenAt === "string" ? item.lastSeenAt : null,
  };
}

function parseInProgress(raw: unknown): StayInProgress | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<StayInProgress>;
  if (!Number.isInteger(item.day) || (item.day as number) < 1 || (item.day as number) > STAY_MAX_DAY) {
    return null;
  }
  if (!isPhase(item.phase) || item.phase === "hub" || item.phase === "close") return null;
  const history = Array.isArray(item.history)
    ? item.history.map(parseTurn).filter((t): t is StayTurn => Boolean(t)).slice(-80)
    : [];
  return {
    day: item.day as number,
    phase: item.phase,
    placeId: typeof item.placeId === "string" && item.placeId ? item.placeId.slice(0, 32) : null,
    history,
    updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : new Date().toISOString(),
  };
}

/** Reject French/Georgia/Deutsch saves so games cannot cross-load. */
export function parseStaySave(raw: unknown, track: StayTrackId): StaySave | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Record<string, unknown>;
  if (value.version !== 1) return null;
  if (value.track !== track) return null;
  if (!Number.isInteger(value.day) || (value.day as number) < 0) return null;
  if (typeof value.visits === "number") return null;
  if (Array.isArray(value.flags)) return null; // deutsch mystery flags
  if (value.cooked != null) return null; // french sejour
  if (Array.isArray(value.phrases) && value.phrases[0] && typeof value.phrases[0] === "object") {
    const first = value.phrases[0] as Record<string, unknown>;
    if ("ka" in first || "fr" in first) return null;
  }

  const phrases = Array.isArray(value.phrases)
    ? value.phrases.map(parsePhrase).filter((p): p is StayPhrase => Boolean(p)).slice(0, 120)
    : [];

  const memories: Record<string, StayTurn[]> = {};
  if (value.memories && typeof value.memories === "object") {
    for (const [id, turns] of Object.entries(value.memories as Record<string, unknown>).slice(0, 30)) {
      if (!Array.isArray(turns)) continue;
      memories[id.slice(0, 32)] = turns.map(parseTurn).filter((t): t is StayTurn => Boolean(t)).slice(-40);
    }
  }

  const notebooks: Record<string, string[]> = {};
  if (value.notebooks && typeof value.notebooks === "object") {
    for (const [id, notes] of Object.entries(value.notebooks as Record<string, unknown>).slice(0, 30)) {
      if (!Array.isArray(notes)) continue;
      notebooks[id.slice(0, 32)] = notes.filter((n): n is string => typeof n === "string").map((n) => n.slice(0, 200)).slice(0, 24);
    }
  }

  const days: Record<string, StayDayEntry> = {};
  if (value.days && typeof value.days === "object") {
    for (const [key, entry] of Object.entries(value.days as Record<string, unknown>)) {
      const parsed = parseDayEntry(entry);
      if (parsed) days[String(key).slice(0, 2)] = parsed;
    }
  }

  const vocab: Record<string, StayVocabProgress> = {};
  if (value.vocab && typeof value.vocab === "object") {
    for (const [key, rec] of Object.entries(value.vocab as Record<string, unknown>).slice(0, 200)) {
      const parsed = parseVocab(rec);
      if (parsed) vocab[key.slice(0, 64)] = parsed;
    }
  }

  const visits: Record<string, number> = {};
  if (value.visits && typeof value.visits === "object" && !Array.isArray(value.visits)) {
    for (const [k, v] of Object.entries(value.visits as Record<string, unknown>)) {
      if (typeof v === "number" && Number.isInteger(v) && v >= 0) visits[k.slice(0, 32)] = v;
    }
  }

  const unlocked = Array.isArray(value.unlocked)
    ? value.unlocked.filter((id): id is string => typeof id === "string").slice(0, 20)
    : [];

  return {
    version: 1,
    track,
    day: Math.max(0, Math.min(STAY_MAX_DAY, value.day as number)),
    phrases,
    memories,
    notebooks,
    met: Array.isArray(value.met) ? value.met.filter((id): id is string => typeof id === "string").slice(0, 24) : [],
    unlocked,
    visits,
    listeningMode: isListening(value.listeningMode) ? value.listeningMode : "auto",
    days,
    vocab,
    streak: Number.isInteger(value.streak) ? Math.max(0, value.streak as number) : 0,
    bestStreak: Number.isInteger(value.bestStreak) ? Math.max(0, value.bestStreak as number) : 0,
    lastCompletedDate: typeof value.lastCompletedDate === "string" ? value.lastCompletedDate : null,
    inProgress: parseInProgress(value.inProgress),
    playerLines: Array.isArray(value.playerLines)
      ? value.playerLines.filter((line): line is string => typeof line === "string").map((line) => line.slice(0, 200)).slice(-40)
      : [],
  };
}

export function playDay(save: StaySave): number {
  return Math.min(STAY_MAX_DAY, Math.max(1, save.day + 1));
}

export function entryFor(save: StaySave, day: number): StayDayEntry {
  return (
    save.days[String(day)] ?? {
      grammarDoneAt: null,
      villageDoneAt: null,
      vocabDoneAt: null,
      examDoneAt: null,
      completedAt: null,
    }
  );
}

export function setEntry(save: StaySave, day: number, entry: StayDayEntry): StaySave {
  return { ...save, days: { ...save.days, [String(day)]: entry } };
}

/** Prefer the richer of local vs server without mixing tracks. */
export function preferStaySave(a: StaySave | null, b: StaySave | null): StaySave | null {
  if (!a) return b;
  if (!b) return a;
  if (a.track !== b.track) return a;
  const score = (s: StaySave) =>
    s.day * 1000 +
    Object.keys(s.days).length * 40 +
    s.phrases.length +
    (s.inProgress ? 20 : 0) +
    Object.keys(s.vocab).length;
  return score(b) > score(a) ? b : a;
}

export function recordPlayerLine(save: StaySave, line: string, stems: readonly string[]): StaySave {
  if (!isTargetUtterance(line, stems)) return save;
  return { ...save, playerLines: [...save.playerLines, line.trim().slice(0, 200)].slice(-40) };
}

export function spokeToday(save: StaySave, stems: readonly string[]): boolean {
  return save.playerLines.some((line) => isTargetUtterance(line, stems));
}
