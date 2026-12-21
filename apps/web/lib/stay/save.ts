import { isTargetUtterance } from "./looks";
import type {
  StayAddress,
  StayAssessment,
  StayDayEntry,
  StayError,
  StayGap,
  StayInProgress,
  StayInvite,
  StayLastPay,
  StayListeningMode,
  StayPhase,
  StayPhrase,
  StaySave,
  StaySkill,
  StayExamAttempt,
  StayTrackId,
  StayTurn,
  StayVillagePhase,
  StayVocabProgress,
  StayBringBackMiss,
} from "./types";
import { STAY_MAX_DAY, isStayExamKind } from "./types";

export const ESPANOL_SAVE_KEY = "espanol:v1";
export const AUFENTHALT_SAVE_KEY = "aufenthalt:v1";

const PHASES: StayPhase[] = [
  "hub",
  "placement",
  "grammar",
  "village_host",
  "village_place",
  "vocab",
  "exam",
  "close",
];

const VILLAGE_PHASES: StayVillagePhase[] = [
  "arrival",
  "morning",
  "cafe",
  "bakery",
  "grocer",
  "market",
  "pharmacy",
  "friends",
  "restaurant",
  "kitchen",
  "homemeal",
  "meal",
  "outing",
  "family",
  "sick",
  "walk",
];

const SKILLS: StaySkill[] = ["intro", "food", "money", "smalltalk", "manners", "health", "listening"];

function isPhase(value: unknown): value is StayPhase {
  return typeof value === "string" && (PHASES as string[]).includes(value);
}

function isVillagePhase(value: unknown): value is StayVillagePhase {
  return typeof value === "string" && (VILLAGE_PHASES as string[]).includes(value);
}

function isListening(value: unknown): value is StayListeningMode {
  return value === "auto" || value === "on" || value === "off";
}

function isAddress(value: unknown): value is StayAddress {
  return value === "formal" || value === "familiar" || value === "hello";
}

export function saveKeyFor(track: StayTrackId): string {
  return track === "espanol" ? ESPANOL_SAVE_KEY : AUFENTHALT_SAVE_KEY;
}

export function emptyStaySave(track: StayTrackId, firstPlace: string): StaySave {
  return {
    version: 2,
    track,
    day: 0,
    phrases: [],
    memories: {},
    notebooks: {},
    met: [],
    unlocked: [firstPlace],
    offered: [firstPlace],
    visits: {},
    listeningMode: "auto",
    listening: false,
    days: {},
    vocab: {},
    streak: 0,
    bestStreak: 0,
    lastCompletedDate: null,
    inProgress: null,
    playerLines: [],
    wallet: 0,
    cooked: [],
    assessments: [],
    gatesPassed: [],
    pendingInvite: null,
    eventsDone: [],
    teacherNotes: [],
    teacherUnlocked: [],
    readText: false,
    address: null,
    placed: false,
    placementDay: 1,
    basket: [],
    lastPay: null,
    lessonsSkipped: [],
    gaps: [],
    errors: [],
    formProfile: {},
    exams: [],
    bringBackMisses: [],
  };
}

function parseLastPay(raw: unknown): StayLastPay | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Partial<StayLastPay>;
  if (typeof value.cents !== "number" || !Number.isFinite(value.cents)) return null;
  return {
    cents: Math.max(0, Math.round(value.cents)),
    labels: Array.isArray(value.labels)
      ? value.labels.filter((label): label is string => typeof label === "string").map((label) => label.slice(0, 80)).slice(0, 12)
      : [],
    placeId: typeof value.placeId === "string" ? value.placeId.slice(0, 32) : "",
    at: typeof value.at === "string" ? value.at : "",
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
    audio: typeof item.audio === "string" ? item.audio.slice(0, 500) : undefined,
  };
}

function parsePhrase(raw: unknown): StayPhrase | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<StayPhrase> & { fr?: unknown };
  if ("fr" in item && !("native" in item)) return null;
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
    vocabIntroDoneAt: stamp(item.vocabIntroDoneAt),
    hostDoneAt: stamp(item.hostDoneAt),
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
    villagePhase: isVillagePhase(item.villagePhase) ? item.villagePhase : undefined,
    placeId: typeof item.placeId === "string" && item.placeId ? item.placeId.slice(0, 32) : null,
    history,
    updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : new Date().toISOString(),
  };
}

function parseAssessment(raw: unknown): StayAssessment | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<StayAssessment>;
  if (typeof item.scene !== "string" || !Number.isInteger(item.day)) return null;
  const ratings: Partial<Record<StaySkill, number>> = {};
  if (item.ratings && typeof item.ratings === "object") {
    for (const skill of SKILLS) {
      const value = (item.ratings as Record<string, unknown>)[skill];
      if (typeof value === "number" && Number.isInteger(value)) ratings[skill] = Math.max(0, Math.min(4, value));
    }
  }
  return { scene: item.scene.slice(0, 32), day: item.day as number, ratings };
}

function parseGap(raw: unknown): StayGap | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<StayGap>;
  if (typeof item.id !== "string" || typeof item.note !== "string") return null;
  return { id: item.id.slice(0, 64), note: item.note.slice(0, 240) };
}

function parseError(raw: unknown): StayError | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<StayError>;
  if (typeof item.said !== "string" || typeof item.correct !== "string") return null;
  return {
    id: typeof item.id === "string" ? item.id.slice(0, 64) : `err_${Date.now()}`,
    topic: typeof item.topic === "string" ? item.topic.slice(0, 48) : "grammar",
    said: item.said.slice(0, 160),
    correct: item.correct.slice(0, 160),
    day: Number.isInteger(item.day) ? (item.day as number) : 0,
  };
}

function parseInvite(raw: unknown): StayInvite | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<StayInvite>;
  if (typeof item.friendId !== "string" || typeof item.outing !== "string") return null;
  return { friendId: item.friendId.slice(0, 32), outing: item.outing.slice(0, 32) };
}

function parseBasket(raw: unknown): { id: string; qty: number }[] {
  if (!Array.isArray(raw)) return [];
  const out: { id: string; qty: number }[] = [];
  for (const row of raw.slice(0, 24)) {
    if (!row || typeof row !== "object") continue;
    const id = typeof (row as { id?: unknown }).id === "string" ? (row as { id: string }).id.slice(0, 32) : "";
    const qty = Number((row as { qty?: unknown }).qty);
    if (!id || !Number.isFinite(qty) || qty < 1) continue;
    out.push({ id, qty: Math.min(12, Math.round(qty)) });
  }
  return out;
}

/** Reject French/Georgia/Deutsch saves so games cannot cross-load. */
export function parseStaySave(raw: unknown, track: StayTrackId): StaySave | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Record<string, unknown>;
  if (value.version !== 1 && value.version !== 2) return null;
  if (value.track !== track) return null;
  if (!Number.isInteger(value.day) || (value.day as number) < 0) return null;
  if (typeof value.visits === "number") return null;
  if (Array.isArray(value.flags)) return null;
  if (
    typeof value.address === "string" &&
    value.address !== "formal" &&
    value.address !== "familiar" &&
    value.address !== "hello"
  ) {
    return null;
  }
  if (Array.isArray(value.phrases) && value.phrases[0] && typeof value.phrases[0] === "object") {
    const first = value.phrases[0] as Record<string, unknown>;
    if ("ka" in first || "fr" in first) return null;
  }

  const phrases = Array.isArray(value.phrases)
    ? value.phrases.map(parsePhrase).filter((p): p is StayPhrase => Boolean(p)).slice(0, 200)
    : [];

  const memories: Record<string, StayTurn[]> = {};
  if (value.memories && typeof value.memories === "object") {
    for (const [id, turns] of Object.entries(value.memories as Record<string, unknown>).slice(0, 40)) {
      if (!Array.isArray(turns)) continue;
      memories[id.slice(0, 32)] = turns.map(parseTurn).filter((t): t is StayTurn => Boolean(t)).slice(-40);
    }
  }

  const notebooks: Record<string, string[]> = {};
  if (value.notebooks && typeof value.notebooks === "object") {
    for (const [id, notes] of Object.entries(value.notebooks as Record<string, unknown>).slice(0, 40)) {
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
    for (const [key, rec] of Object.entries(value.vocab as Record<string, unknown>).slice(0, 400)) {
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
    ? value.unlocked.filter((id): id is string => typeof id === "string").slice(0, 24)
    : [];
  const offered = Array.isArray(value.offered)
    ? value.offered.filter((id): id is string => typeof id === "string").slice(0, 24)
    : [...unlocked];

  const assessments = Array.isArray(value.assessments)
    ? value.assessments.map(parseAssessment).filter((a): a is StayAssessment => Boolean(a)).slice(-80)
    : [];

  const walletRaw = value.wallet;
  const wallet =
    typeof walletRaw === "number" && Number.isFinite(walletRaw)
      ? Math.max(0, Math.round(walletRaw))
      : Array.isArray(walletRaw)
        ? walletRaw.reduce((sum: number, coin) => sum + (typeof coin === "number" ? coin : 0), 0)
        : 0;

  return {
    version: 2,
    track,
    day: Math.max(0, Math.min(STAY_MAX_DAY, value.day as number)),
    phrases,
    memories,
    notebooks,
    met: Array.isArray(value.met) ? value.met.filter((id): id is string => typeof id === "string").slice(0, 32) : [],
    unlocked,
    offered,
    visits,
    listeningMode: isListening(value.listeningMode) ? value.listeningMode : "auto",
    listening: Boolean(value.listening),
    days,
    vocab,
    streak: Number.isInteger(value.streak) ? Math.max(0, value.streak as number) : 0,
    bestStreak: Number.isInteger(value.bestStreak) ? Math.max(0, value.bestStreak as number) : 0,
    lastCompletedDate: typeof value.lastCompletedDate === "string" ? value.lastCompletedDate : null,
    inProgress: parseInProgress(value.inProgress),
    playerLines: Array.isArray(value.playerLines)
      ? value.playerLines.filter((line): line is string => typeof line === "string").map((line) => line.slice(0, 200)).slice(-40)
      : [],
    wallet,
    cooked: Array.isArray(value.cooked) ? value.cooked.filter((id): id is string => typeof id === "string").slice(0, 24) : [],
    assessments,
    gatesPassed: Array.isArray(value.gatesPassed)
      ? value.gatesPassed.filter((id): id is string => typeof id === "string").slice(0, 24)
      : [],
    pendingInvite: parseInvite(value.pendingInvite),
    eventsDone: Array.isArray(value.eventsDone)
      ? value.eventsDone.filter((id): id is string => typeof id === "string").slice(0, 12)
      : [],
    teacherNotes: Array.isArray(value.teacherNotes)
      ? value.teacherNotes.filter((n): n is string => typeof n === "string").map((n) => n.slice(0, 240)).slice(-40)
      : [],
    teacherUnlocked: Array.isArray(value.teacherUnlocked)
      ? value.teacherUnlocked.filter((id): id is string => typeof id === "string").slice(0, 24)
      : [],
    readText: Boolean(value.readText),
    address: isAddress(value.address) ? value.address : null,
    placed: Boolean(value.placed),
    placementDay: Number.isInteger(value.placementDay)
      ? Math.max(1, Math.min(STAY_MAX_DAY, value.placementDay as number))
      : 1,
    basket: parseBasket(value.basket),
    lastPay: parseLastPay(value.lastPay),
    lessonsSkipped: Array.isArray(value.lessonsSkipped)
      ? value.lessonsSkipped.filter((id): id is string => typeof id === "string").slice(0, 40)
      : [],
    gaps: Array.isArray(value.gaps)
      ? value.gaps.map(parseGap).filter((g): g is StayGap => Boolean(g)).slice(-24)
      : [],
    errors: Array.isArray(value.errors)
      ? value.errors.map(parseError).filter((e): e is StayError => Boolean(e)).slice(-80)
      : [],
    formProfile: parseFormProfile(value.formProfile),
    exams: parseExams(value.exams),
    bringBackMisses: parseBringBackMisses(value.bringBackMisses),
  };
}

function parseBringBackMisses(raw: unknown): StayBringBackMiss[] {
  if (!Array.isArray(raw)) return [];
  const out: StayBringBackMiss[] = [];
  for (const row of raw.slice(-40)) {
    if (!row || typeof row !== "object") continue;
    const value = row as Partial<StayBringBackMiss>;
    if (typeof value.native !== "string" || !value.native.trim()) continue;
    out.push({
      native: value.native.trim().slice(0, 120),
      en: typeof value.en === "string" ? value.en.trim().slice(0, 160) : "",
      fromDay: Number.isInteger(value.fromDay) ? Math.max(1, value.fromDay as number) : 1,
    });
  }
  return out;
}

function parseExams(raw: unknown): StayExamAttempt[] {
  if (!Array.isArray(raw)) return [];
  const out: StayExamAttempt[] = [];
  for (const row of raw.slice(-8)) {
    if (!row || typeof row !== "object") continue;
    const value = row as Partial<StayExamAttempt>;
    if (!isStayExamKind(value.kind)) continue;
    if (typeof value.scorePercent !== "number" || !Number.isFinite(value.scorePercent)) continue;
    out.push({
      kind: value.kind,
      day: Number.isInteger(value.day) ? Math.max(1, value.day as number) : 7,
      scorePercent: Math.max(0, Math.min(100, Math.round(value.scorePercent))),
      passed: Boolean(value.passed),
      at: typeof value.at === "string" ? value.at : new Date().toISOString(),
    });
  }
  return out;
}

function parseFormProfile(value: unknown): Record<string, string> {
  const profile: Record<string, string> = {};
  if (!value || typeof value !== "object" || Array.isArray(value)) return profile;
  for (const [key, entry] of Object.entries(value as Record<string, unknown>).slice(0, 16)) {
    if (typeof entry === "string") profile[key.slice(0, 32)] = entry.slice(0, 120);
  }
  return profile;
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
      vocabIntroDoneAt: null,
      hostDoneAt: null,
    }
  );
}

export function setEntry(save: StaySave, day: number, entry: StayDayEntry): StaySave {
  return { ...save, days: { ...save.days, [String(day)]: entry } };
}

export function preferStaySave(a: StaySave | null, b: StaySave | null): StaySave | null {
  if (!a) return b;
  if (!b) return a;
  if (a.track !== b.track) return a;
  const score = (s: StaySave) =>
    s.day * 1000 +
    Object.keys(s.days).length * 40 +
    s.phrases.length +
    (s.inProgress ? 20 : 0) +
    Object.keys(s.vocab).length +
    s.assessments.length +
    (s.placed ? 5 : 0);
  return score(b) > score(a) ? b : a;
}

export function recordPlayerLine(save: StaySave, line: string, stems: readonly string[]): StaySave {
  if (!isTargetUtterance(line, stems)) return save;
  return { ...save, playerLines: [...save.playerLines, line.trim().slice(0, 200)].slice(-40) };
}

export function spokeToday(save: StaySave, stems: readonly string[]): boolean {
  return save.playerLines.some((line) => isTargetUtterance(line, stems));
}

export function addStayPhrase(save: StaySave, native: string, en: string, source: string, day: number): StaySave {
  const trimmed = native.trim();
  if (!trimmed) return save;
  if (save.phrases.some((p) => p.native.toLowerCase() === trimmed.toLowerCase())) return save;
  return {
    ...save,
    phrases: [
      ...save.phrases,
      { id: `${Date.now().toString(36)}-${save.phrases.length}`, native: trimmed.slice(0, 180), en: en.slice(0, 180), source, day },
    ].slice(-200),
  };
}

export function persistStayLocal(track: StayTrackId, save: StaySave) {
  try {
    localStorage.setItem(saveKeyFor(track), JSON.stringify(save));
  } catch {
    /* ignore */
  }
}

export function loadStayLocal(track: StayTrackId): StaySave | null {
  try {
    const raw = localStorage.getItem(saveKeyFor(track));
    if (!raw) return null;
    return parseStaySave(JSON.parse(raw), track);
  } catch {
    return null;
  }
}
