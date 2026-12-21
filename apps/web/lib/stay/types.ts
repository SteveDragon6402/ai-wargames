/** Shared 7-day Latin-script stay (Le Séjour loop, compressed). */

export const STAY_TRACKS = ["espanol", "aufenthalt"] as const;
export type StayTrackId = (typeof STAY_TRACKS)[number];

export const STAY_MAX_DAY = 7;

export type StayExamKind = "checkpoint" | "final";
export type StayPhase = "hub" | "grammar" | "village_host" | "village_place" | "vocab" | "exam" | "close";
export type StayExerciseKind = "mcq" | "gap" | "tiles" | "listen" | "translate";
export type StayExamSection = "listening" | "reading" | "language" | "writing";
export type StayListeningMode = "auto" | "on" | "off";
export type StayNpcRole = "host" | "shop" | "friend";

export function isStayTrackId(value: unknown): value is StayTrackId {
  return typeof value === "string" && (STAY_TRACKS as readonly string[]).includes(value);
}

export interface StayPerson {
  id: string;
  name: string;
  role: StayNpcRole;
  placeId: string;
  blurb: string;
  portrait: string;
  character: string;
  formal: boolean;
}

export interface StayPlace {
  id: string;
  label: string;
  native: string;
  icon: string;
  scene: string;
  hint: string;
  npcId: string;
  /** French Le Séjour place this stands in for (documentation + tests). */
  frenchEquivalent: string;
}

export interface StayVocabItem {
  id: string;
  native: string;
  en: string;
  article?: string;
  domain: string;
  day: number;
  core: boolean;
  exampleNative?: string;
  exampleEn?: string;
}

export interface StayGrammarExercise {
  id: string;
  kind: StayExerciseKind;
  prompt: string;
  audioNative?: string;
  options?: string[];
  answer: string;
  accept?: string[];
  explanation: string;
}

export interface StayGrammarLesson {
  id: string;
  day: number;
  title: string;
  subtitle: string;
  explanation: string[];
  keyPoints: { native: string; en: string; note?: string }[];
  examples: { native: string; en: string }[];
  exercises: StayGrammarExercise[];
  useItPrompt: string;
  domains: string[];
}

export interface StayExamItem {
  id: string;
  section: StayExamSection;
  kind: StayExamKind;
  prompt: string;
  stimulusNative?: string;
  options?: string[];
  answer?: string;
  rubric?: string[];
}

export interface StayDayTemplate {
  day: number;
  grammarLessonId: string;
  unlockedPlaces: string[];
  vocabDomains: string[];
  examKind: StayExamKind | null;
  errandPlaceId: string;
  hostNote: string;
}

export interface StayChrome {
  loading: string;
  startDay: string;
  continueDay: string;
  morningLine: string;
  grammarCta: string;
  villageCta: string;
  vocabCta: string;
  examCta: string;
  checkpointCta: string;
  composer: string;
  hear: string;
  notLanguage: string;
  villageNeedSpeech: string;
  allGames: string;
}

export interface StayPack {
  id: StayTrackId;
  saveKey: string;
  label: string;
  language: string;
  languageCode: "es" | "de";
  town: string;
  hostId: string;
  href: string;
  villageHref: string;
  grammarHref: string;
  vocabHref: string;
  examHref: string;
  muteEnv: string;
  ttsModel: "eleven_v3";
  people: StayPerson[];
  places: StayPlace[];
  grammar: StayGrammarLesson[];
  vocab: StayVocabItem[];
  exam: StayExamItem[];
  plan: StayDayTemplate[];
  stems: string[];
  voices: Record<string, string>;
  chrome: StayChrome;
  npcLanguageRule: string;
}

export interface StayPhrase {
  id: string;
  native: string;
  en: string;
  source: string;
  day: number;
}

export interface StayTurn {
  who: "you" | "them";
  text: string;
  speakerId?: string;
}

export interface StayDayEntry {
  grammarDoneAt: string | null;
  villageDoneAt: string | null;
  vocabDoneAt: string | null;
  examDoneAt: string | null;
  completedAt: string | null;
}

export interface StayVocabProgress {
  itemId: string;
  box: number;
  correct: number;
  wrong: number;
  lastSeenAt: string | null;
}

export interface StayInProgress {
  day: number;
  phase: StayPhase;
  placeId: string | null;
  history: StayTurn[];
  updatedAt: string;
}

export interface StaySave {
  version: 1;
  track: StayTrackId;
  /** Days already finished. On-screen day is usually day + 1, capped at 7. */
  day: number;
  phrases: StayPhrase[];
  memories: Record<string, StayTurn[]>;
  notebooks: Record<string, string[]>;
  met: string[];
  unlocked: string[];
  visits: Record<string, number>;
  listeningMode: StayListeningMode;
  days: Record<string, StayDayEntry>;
  vocab: Record<string, StayVocabProgress>;
  streak: number;
  bestStreak: number;
  lastCompletedDate: string | null;
  inProgress: StayInProgress | null;
  playerLines: string[];
}

export interface StayExamAttempt {
  kind: StayExamKind;
  day: number;
  scorePercent: number;
  passed: boolean;
  at: string;
}
