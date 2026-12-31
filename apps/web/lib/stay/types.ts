/** Shared 28-day Latin-script stay, French-scale, culturally local scenes. */

export const STAY_TRACKS = ["espanol", "aufenthalt"] as const;
export type StayTrackId = (typeof STAY_TRACKS)[number];

export const STAY_MAX_DAY = 28;

export type StayExamKind = "w1" | "w2" | "w3" | "w4";
export type StayPhase =
  | "hub"
  | "placement"
  | "words"
  | "grammar"
  | "village_host"
  | "village_place"
  | "vocab"
  | "exam"
  | "close";
export type StayVillagePhase =
  | "arrival"
  | "morning"
  | "cafe"
  | "bakery"
  | "grocer"
  | "market"
  | "pharmacy"
  | "friends"
  | "restaurant"
  | "kitchen"
  | "homemeal"
  | "meal"
  | "outing"
  | "family"
  | "sick"
  | "walk";
export type StayExerciseKind = "mcq" | "gap" | "tiles" | "listen" | "translate";
export type StayExamSection = "listening" | "reading" | "language" | "writing";
export type StayListeningMode = "auto" | "on" | "off";
export type StayNpcRole = "host" | "shop" | "friend" | "family";
export type StayAddress = "formal" | "familiar" | "hello";
export type StayShopKind = "morning" | "grocer" | "market" | "pharmacy" | "restaurant";
export type StaySceneKind =
  | "host"
  | "kitchen"
  | "homemeal"
  | "cafe"
  | "bakery"
  | "grocer"
  | "market"
  | "pharmacy"
  | "friends"
  | "tapas"
  | "gasthaus"
  | "formal"
  | "park"
  | "cinema"
  | "sport"
  | "family"
  | "sick"
  | "street";
export type StayPlaceKind =
  | "cafe"
  | "bakery"
  | "grocer"
  | "friends"
  | "restaurant"
  | "market"
  | "formal"
  | "park"
  | "cinema"
  | "sport"
  | "pharmacy";
export type StaySkill = "intro" | "food" | "money" | "smalltalk" | "manners" | "health" | "listening";

export function isStayTrackId(value: unknown): value is StayTrackId {
  return typeof value === "string" && (STAY_TRACKS as readonly string[]).includes(value);
}

export function isStayExamKind(value: unknown): value is StayExamKind {
  return value === "w1" || value === "w2" || value === "w3" || value === "w4";
}

export interface StayPerson {
  id: string;
  name: string;
  role: StayNpcRole;
  placeId: string;
  /** Hometown or usual haunt, shown in speed-friending as "from {place}". */
  from?: string;
  blurb: string;
  character: string;
  formal: boolean;
  initials: string;
  hue: string;
  portrait?: string;
  sickPortrait?: string;
}

export interface StayPlace {
  id: string;
  label: string;
  native: string;
  icon: string;
  kind: StayPlaceKind;
  sceneKind: StaySceneKind;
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
  /** Runtime flag: this exercise reviews an earlier day's topic. */
  review?: boolean;
}

export interface StayGrammarLesson {
  id: string;
  day: number;
  week: number;
  title: string;
  subtitle: string;
  explanation: string[];
  keyPoints: { native: string; en: string; note?: string }[];
  examples: { native: string; en: string }[];
  exercises: StayGrammarExercise[];
  useItPrompt: string;
  domains: string[];
  skills: StaySkill[];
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

export interface StayPlacementQuestion {
  id: string;
  prompt: string;
  options: string[];
  answer: string;
  startDay: number;
}

export interface StayDayTemplate {
  day: number;
  grammarLessonId: string;
  unlockedPlaces: string[];
  vocabDomains: string[];
  examKind: StayExamKind | null;
  errandPlaceId: string;
  hostNote: string;
  cook: boolean;
  outing?: string;
}

export interface StayChrome {
  loading: string;
  startDay: string;
  continueDay: string;
  morningLine: string;
  grammarCta: string;
  villageCta: string;
  hostCta: string;
  wordsCta: string;
  vocabCta: string;
  examCta: string;
  checkpointCta: string;
  composer: string;
  hear: string;
  keep: string;
  notLanguage: string;
  villageNeedSpeech: string;
  allGames: string;
  phrasebook: string;
  coach: string;
  review: string;
  translate: string;
  listening: string;
  placement: string;
  wallet: string;
  pay: string;
  more: string;
  lessons: string;
  startOver: string;
  leave: string;
}

export interface StayCatalogItem {
  id: string;
  native: string;
  nativePlural: string;
  en: string;
  price: number;
  icon: string;
  image?: string;
  shop: StayShopKind;
  aisle?: string;
  symptom?: string;
  sick?: boolean;
}

export interface StayCookingStep {
  say: string;
  en: string;
  item: string;
  itemNative: string;
  into: string;
  result: string;
  resultNative: string;
  resultIcon: string;
}

export interface StayRecipe {
  id: string;
  name: string;
  native: string;
  lines: { itemId: string; qty: number }[];
  note: string[];
  utensils: string[];
  steps: StayCookingStep[];
  mealWords: { native: string; en: string }[];
}

export interface StayUtensil {
  id: string;
  native: string;
  en: string;
  icon: string;
  image?: string;
}

export interface StayEventSpec {
  id: "family" | "sick";
  title: string;
  subtitle: string;
  characterId: string;
  sceneKind: StaySceneKind;
  minDay: number;
  intro: string;
}

export interface StayCinemaLine {
  speaker: string;
  character: string;
  native: string;
  en: string;
  shot: string;
  emoji: string;
  sceneKind: StaySceneKind;
}

export interface StayCinemaClip {
  id: string;
  youtubeId: string;
  youtubeQuery: string;
  title: string;
  film: string;
  year: number;
  level: 1 | 2 | 3;
  context: string;
  lines: StayCinemaLine[];
  words: { native: string; en: string }[];
  question: {
    prompt: string;
    promptEn: string;
    choices: { native: string; en: string; correct?: boolean }[];
  };
}

export interface StayLastPay {
  cents: number;
  labels: string[];
  placeId: string;
  at: string;
}

export interface StayError {
  id: string;
  topic: string;
  said: string;
  correct: string;
  day: number;
}

export interface StayGap {
  id: string;
  note: string;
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
  wordsHref: string;
  examHref: string;
  placementHref: string;
  muteEnv: string;
  ttsModel: "eleven_v3";
  people: StayPerson[];
  places: StayPlace[];
  grammar: StayGrammarLesson[];
  vocab: StayVocabItem[];
  exam: StayExamItem[];
  placement: StayPlacementQuestion[];
  plan: StayDayTemplate[];
  stems: string[];
  voices: Record<string, string>;
  chrome: StayChrome;
  npcLanguageRule: string;
  catalog: StayCatalogItem[];
  recipes: StayRecipe[];
  utensils: StayUtensil[];
  events: StayEventSpec[];
  clips: StayCinemaClip[];
  friendIds: string[];
  familyId: string;
  pharmacistId: string;
  morningPlaceId: string;
  grocerPlaceId: string;
  marketPlaceId: string;
  pharmacyPlaceId: string;
  friendsPlaceId: string;
  cashLabel: string;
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
  audio?: string;
}

export interface StayDayEntry {
  grammarDoneAt: string | null;
  villageDoneAt: string | null;
  vocabDoneAt: string | null;
  examDoneAt: string | null;
  completedAt: string | null;
  /** Opening vocab lesson (new words). Optional on older saves. */
  vocabIntroDoneAt?: string | null;
  /** Conversation 1 (morning with the host). Optional on older saves. */
  hostDoneAt?: string | null;
}

export interface StayBringBackMiss {
  native: string;
  en: string;
  fromDay: number;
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
  villagePhase?: StayVillagePhase;
  placeId: string | null;
  history: StayTurn[];
  updatedAt: string;
  /** Vocab intro / evening flashcards — current card in the deck. */
  cardIdx?: number;
  quizIdx?: number;
  vocabStage?: "flashcards" | "recall";
  /** Grammar overlay — study vs practice, plus exercise index. */
  grammarStep?: "study" | "practice";
  grammarExIdx?: number;
  /** In-progress weekly paper answers keyed by item id. */
  examAnswers?: Record<string, string>;
  examKind?: StayExamKind;
  /** Cafe / restaurant counter rows (grocer uses save.basket). */
  counter?: { id: string; qty: number }[];
  paidCents?: number;
}

export interface StayAssessment {
  scene: string;
  day: number;
  ratings: Partial<Record<StaySkill, number>>;
}

export interface StayInvite {
  friendId: string;
  outing: string;
}

export interface StaySave {
  version: 2;
  track: StayTrackId;
  /** Days already finished. On-screen day is usually day + 1, capped at 28. */
  day: number;
  phrases: StayPhrase[];
  memories: Record<string, StayTurn[]>;
  notebooks: Record<string, string[]>;
  met: string[];
  unlocked: string[];
  offered: string[];
  visits: Record<string, number>;
  listeningMode: StayListeningMode;
  listening: boolean;
  days: Record<string, StayDayEntry>;
  vocab: Record<string, StayVocabProgress>;
  streak: number;
  bestStreak: number;
  lastCompletedDate: string | null;
  inProgress: StayInProgress | null;
  playerLines: string[];
  wallet: number;
  cooked: string[];
  assessments: StayAssessment[];
  gatesPassed: string[];
  pendingInvite: StayInvite | null;
  eventsDone: string[];
  teacherNotes: string[];
  teacherUnlocked: string[];
  readText: boolean;
  address: StayAddress | null;
  placed: boolean;
  placementDay: number;
  basket: { id: string; qty: number }[];
  lastPay: StayLastPay | null;
  lessonsSkipped: string[];
  gaps: StayGap[];
  errors: StayError[];
  formProfile: Record<string, string>;
  /** Weekly exam attempts (W1–W4). Optional on older saves. */
  exams: StayExamAttempt[];
  /** Bring-back phrases the learner missed; feed flashcards and the next setup card. */
  bringBackMisses: StayBringBackMiss[];
}

export interface StayExamAttempt {
  kind: StayExamKind;
  day: number;
  scorePercent: number;
  passed: boolean;
  at: string;
}
