import type { StayBringBackMiss, StayGrammarExercise, StayGrammarLesson, StayPack, StayTrackId, StayVocabItem } from "./types";

export type StayTalkSlot = "c1" | "c2";
export type StayC1Event = "arrival" | "family" | "sick";

export interface StayBringBackPhrase {
  native: string;
  en: string;
  fromDay: number;
  topic: string;
}

export interface StaySlotPlan {
  focus: string;
  bringBackDays: number[];
  event?: StayC1Event;
  cook?: boolean;
}

export interface StayDayRepetition {
  day: number;
  c1: StaySlotPlan;
  c2: StaySlotPlan;
}

type RawSlot = {
  f: string;
  b: number[];
  e?: StayC1Event;
  cook?: boolean;
};

function slot(raw: RawSlot): StaySlotPlan {
  return {
    focus: raw.f,
    bringBackDays: [...raw.b],
    event: raw.e,
    cook: raw.cook,
  };
}

function build(days: [RawSlot, RawSlot][]): StayDayRepetition[] {
  return days.map(([c1, c2], i) => ({
    day: i + 1,
    c1: slot(c1),
    c2: slot(c2),
  }));
}

function addBack(plan: StayDayRepetition[], day: number, which: StayTalkSlot, teachDay: number) {
  const row = plan[day - 1];
  if (!row) return;
  const target = row[which];
  if (!target.bringBackDays.includes(teachDay)) target.bringBackDays = [...target.bringBackDays, teachDay];
}

const ESPANOL_RAW: [RawSlot, RawSlot][] = [
  [{ f: "greetings, me llamo, ser, usted", b: [], e: "arrival" }, { f: "order coffee + tostada, price", b: [1] }],
  [{ f: "today's plan; cooking tonight", b: [1] }, { f: "estar/where, articles; cook tostadas", b: [1], cook: true }],
  [{ f: "numbers for shopping list", b: [1, 2] }, { f: "quisiera/numbers recap; introduce yourself to each person", b: [1, 2, 3] }],
  [{ f: "lunch plan, numbers of plates", b: [1, 3] }, { f: "present tense; order tapas with numbers", b: [1, 3] }],
  [{ f: "shopping list from cooking", b: [1, 2, 3] }, { f: "tener/hay; buy quantities; cooking words", b: [1, 2, 3, 4], cook: true }],
  [{ f: "picnic: take supermarket food", b: [1, 3, 5] }, { f: "ir + places; recap tapas + supermarket items", b: [1, 3, 4, 5] }],
  [{ f: "usted/tú; week 1 recap chat", b: [1, 2, 3, 5] }, { f: "recap ordering and prices; introductions", b: [1, 3, 4, 6] }],
  [{ f: "what did you order before?", b: [1, 3, 4] }, { f: "ordering tapas again, la cuenta", b: [1, 3, 4, 7] }],
  [{ f: "likes at breakfast", b: [1, 3, 8] }, { f: "gustar; introduce yourself again; ask likes", b: [1, 3, 7, 8] }],
  [{ f: "ir a plans; cook gazpacho", b: [1, 5, 9], cook: true }, { f: "order merienda; say plans with voy a", b: [1, 3, 6, 9] }],
  [{ f: "today's times", b: [1, 10] }, { f: "telling time; buy ticket (numbers); order a drink", b: [1, 3, 7, 10] }],
  [{ f: "ser vs estar about food and mood", b: [1, 2, 11] }, { f: "order dinner (usted); ser/estar for food", b: [1, 3, 7, 8] }],
  [{ f: "compare dishes", b: [1, 9, 12] }, { f: "comparatives; buy quantities, prices", b: [1, 3, 5, 12] }],
  [{ f: "week 1–2 recap", b: [1, 2, 5, 6, 11] }, { f: "order tapas; recap likes, time, ser/estar", b: [1, 3, 8, 9, 12, 13] }],
  [{ f: "what you did ayer", b: [1, 10, 11] }, { f: "pretérito; buy tickets; say what you saw", b: [1, 3, 7, 11] }],
  [{ f: "reflexives, morning routine; cook", b: [1, 5, 11, 15], cook: true }, { f: "order breakfast; talk routine and times", b: [1, 3, 7, 11] }],
  [{ f: "picnic plan, por/para", b: [1, 15, 16] }, { f: "por/para; directions; picnic food from supermarket", b: [1, 3, 5, 6, 13] }],
  [{ f: "family, possessives", b: [1, 7, 15, 17], e: "family" }, { f: "introduce Jorge; order for two; numbers", b: [1, 3, 9, 12] }],
  [{ f: "shopping list with lo/la", b: [1, 5, 18] }, { f: "object pronouns; order tapas, la cuenta", b: [1, 3, 4, 8] }],
  [{ f: "invitations recap", b: [1, 10, 15] }, { f: "invitations; introductions; likes", b: [1, 7, 9, 11] }],
  [{ f: "week 3 recap incl. por/para", b: [15, 16, 17, 18] }, { f: "invite/accept; past weekend; comparatives", b: [1, 3, 13, 15, 19, 20] }],
  [{ f: "symptoms; helping", b: [1, 7, 16], e: "sick" }, { f: "health; ask price; quantities", b: [1, 3, 5, 17] }],
  [{ f: "opinion about yesterday", b: [1, 15, 22] }, { f: "opinions; order dinner; compare dishes", b: [1, 3, 8, 12, 13] }],
  [{ f: "plans for leaving", b: [1, 10, 18, 23] }, { f: "plans; past; directions; por/para", b: [1, 6, 15, 17, 19] }],
  [{ f: "helping; routine; health", b: [7, 16, 22], e: "sick" }, { f: "health again; quantities; prices; object pronouns", b: [3, 5, 19, 22] }],
  [{ f: "kitchen commands; cook together", b: [2, 5, 7, 12], cook: true }, { f: "buy ingredients with quantities; comparatives", b: [1, 3, 5, 13, 26] }],
  [{ f: "goodbyes; memories in past", b: [1, 15, 18, 25] }, { f: "order one last time; introductions callback; goodbye", b: [1, 3, 7, 9, 27] }],
  [{ f: "month recap; goodbye", b: [1, 16, 20, 24, 27] }, { f: "final meal: order, opinions, past, plans", b: [3, 8, 10, 15, 23, 28] }],
];

const AUFENTHALT_RAW: [RawSlot, RawSlot][] = [
  [{ f: "greetings, heißen, sein, Sie", b: [], e: "arrival" }, { f: "order Brötchen + coffee, price", b: [1] }],
  [{ f: "today's plan; cooking tonight", b: [1] }, { f: "der/die/das, wo; cook Abendbrot", b: [1], cook: true }],
  [{ f: "numbers for shopping list", b: [1, 2] }, { f: "möchten/numbers recap; introduce yourself to each person", b: [1, 2, 3] }],
  [{ f: "lunch plan", b: [1, 3] }, { f: "present tense; order food and drink, prices", b: [1, 3] }],
  [{ f: "shopping list from cooking", b: [1, 2, 3] }, { f: "haben/es gibt; buy quantities; cooking words", b: [1, 2, 3, 4], cook: true }],
  [{ f: "walk plan, take snacks", b: [1, 3, 5] }, { f: "gehen + places; recap ordering + shop items", b: [1, 3, 4, 5] }],
  [{ f: "Sie/du; week 1 recap chat", b: [1, 2, 3, 5] }, { f: "recap ordering and prices; introductions", b: [1, 3, 4, 6] }],
  [{ f: "what did you buy before?", b: [1, 3, 4] }, { f: "Akkusativ den/einen; buy quantities", b: [1, 3, 5, 7] }],
  [{ f: "separable verbs in plans", b: [1, 6, 8] }, { f: "separable verbs; introduce yourself again", b: [1, 3, 7, 8] }],
  [{ f: "likes at breakfast", b: [1, 3, 9] }, { f: "gern/mögen; order a Schoppen (Sie)", b: [1, 3, 7, 8] }],
  [{ f: "today's times", b: [1, 9, 10] }, { f: "telling time; buy ticket (numbers); order a drink", b: [1, 3, 7, 10] }],
  [{ f: "modals: what you must do", b: [1, 8, 11] }, { f: "modals; order lunch; die Rechnung", b: [1, 3, 4, 9] }],
  [{ f: "compounds; cook Abendbrot", b: [1, 2, 5], cook: true }, { f: "compounds; Akkusativ; quantities, prices", b: [1, 3, 5, 8, 12] }],
  [{ f: "week 1–2 recap", b: [1, 2, 5, 6, 11] }, { f: "order; recap Akkusativ, likes, time, modals", b: [1, 3, 4, 8, 9, 10, 12] }],
  [{ f: "what you did gestern", b: [1, 9, 11] }, { f: "Perfekt; buy tickets; say what you saw", b: [1, 3, 7, 11] }],
  [{ f: "Dativ; cook", b: [1, 5, 8, 15], cook: true }, { f: "Dativ (mir/Ihnen); order breakfast", b: [1, 3, 7, 8] }],
  [{ f: "Sunday plan, weil", b: [1, 12, 16] }, { f: "weil/denn; directions; Perfekt", b: [1, 6, 9, 15] }],
  [{ f: "family, possessives", b: [1, 7, 15, 17], e: "family" }, { f: "introduce Jakob; order for two; numbers", b: [1, 3, 10, 16] }],
  [{ f: "word order in plans", b: [1, 15, 18] }, { f: "word order; order; Dativ/Akkusativ", b: [1, 3, 8, 10, 16] }],
  [{ f: "invitations recap", b: [1, 9, 15] }, { f: "invitations; introductions; likes", b: [1, 7, 10, 11] }],
  [{ f: "week 3 recap incl. weil and word order", b: [15, 16, 17, 18, 19] }, { f: "invite/accept; past weekend; separable verbs", b: [1, 3, 9, 15, 20] }],
  [{ f: "symptoms; helping", b: [1, 7, 16], e: "sick" }, { f: "health; price; quantities; Dativ Ihnen", b: [1, 3, 5, 16] }],
  [{ f: "opinion about yesterday", b: [1, 15, 22] }, { f: "opinions; order; Akkusativ in ich finde den…", b: [1, 3, 8, 10, 19] }],
  [{ f: "plans for leaving", b: [1, 15, 18, 23] }, { f: "Konjunktiv II polite requests; weil; directions", b: [1, 6, 12, 17] }],
  [{ f: "helping; health", b: [7, 16, 22], e: "sick" }, { f: "health again; quantities; prices; modals", b: [3, 5, 12, 22] }],
  [{ f: "kitchen instructions; cook together", b: [2, 5, 7, 8], cook: true }, { f: "buy ingredients with quantities; compounds", b: [1, 3, 5, 13, 26] }],
  [{ f: "goodbyes; memories in Perfekt", b: [1, 15, 18, 25] }, { f: "order one last time; introductions callback; goodbye", b: [1, 3, 7, 10, 13, 27] }],
  [{ f: "month recap; goodbye", b: [1, 17, 19, 20, 24, 27] }, { f: "final meal: order, opinions, Perfekt, polite request", b: [3, 8, 15, 16, 23, 28] }],
];

const ESPANOL_PLAN = build(ESPANOL_RAW);
addBack(ESPANOL_PLAN, 24, "c2", 20);
addBack(ESPANOL_PLAN, 21, "c1", 14);
addBack(ESPANOL_PLAN, 28, "c1", 14);
addBack(ESPANOL_PLAN, 24, "c1", 21);
addBack(ESPANOL_PLAN, 28, "c2", 21);

const AUFENTHALT_PLAN = build(AUFENTHALT_RAW);
addBack(AUFENTHALT_PLAN, 23, "c2", 13);
addBack(AUFENTHALT_PLAN, 24, "c2", 20);
addBack(AUFENTHALT_PLAN, 21, "c1", 14);
addBack(AUFENTHALT_PLAN, 28, "c1", 14);
addBack(AUFENTHALT_PLAN, 24, "c1", 21);
addBack(AUFENTHALT_PLAN, 28, "c2", 21);

const PLANS: Record<StayTrackId, StayDayRepetition[]> = {
  espanol: ESPANOL_PLAN,
  aufenthalt: AUFENTHALT_PLAN,
};

export function stayRepetitionPlan(track: StayTrackId): StayDayRepetition[] {
  return PLANS[track];
}

export function stayDayRepetition(track: StayTrackId, day: number): StayDayRepetition {
  const plan = PLANS[track];
  return plan[Math.max(0, Math.min(plan.length, day) - 1)] ?? plan[0];
}

export function staySlotPlan(track: StayTrackId, day: number, slot: StayTalkSlot): StaySlotPlan {
  return stayDayRepetition(track, day)[slot];
}

export function talkSlotFromRole(role: string | undefined): StayTalkSlot {
  if (role === "host" || role === "arrival" || role === "sick" || role === "family") return "c1";
  return "c2";
}

export function topicLabel(pack: StayPack, day: number): string {
  const lesson = pack.grammar.find((row) => row.day === day);
  if (lesson?.title) return lesson.title;
  const row = stayDayRepetition(pack.id, day);
  return row.c1.focus.split(";")[0]?.trim() ?? row.c1.focus;
}

function fold(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9äöüßñáéíóúü ]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function phraseWasUsed(native: string, playerLines: string[]): boolean {
  const target = fold(native);
  if (!target) return false;
  const blob = fold(playerLines.join(" "));
  if (blob.includes(target)) return true;
  const tokens = target.split(" ").filter((t) => t.length >= 4);
  if (!tokens.length) {
    return target.split(" ").filter(Boolean).some((t) => blob.includes(t));
  }
  const hits = tokens.filter((t) => blob.includes(t)).length;
  return hits >= Math.min(2, tokens.length) || (tokens.length === 1 && hits === 1);
}

export function scoreBringBack(
  phrases: StayBringBackPhrase[],
  playerLines: string[],
): { used: StayBringBackPhrase[]; missed: StayBringBackPhrase[] } {
  const used: StayBringBackPhrase[] = [];
  const missed: StayBringBackPhrase[] = [];
  for (const phrase of phrases) {
    if (phraseWasUsed(phrase.native, playerLines)) used.push(phrase);
    else missed.push(phrase);
  }
  return { used, missed };
}

function phraseFromItem(pack: StayPack, item: StayVocabItem): StayBringBackPhrase {
  const native = item.exampleNative?.trim() || (item.article ? `${item.article} ${item.native}` : item.native);
  const en = item.exampleEn?.trim() || item.en;
  return { native, en, fromDay: item.day, topic: topicLabel(pack, item.day) };
}

export function bringBackPhrases(
  pack: StayPack,
  days: number[],
  missed: StayBringBackMiss[] = [],
  max = 4,
): StayBringBackPhrase[] {
  const out: StayBringBackPhrase[] = [];
  const seen = new Set<string>();
  const push = (phrase: StayBringBackPhrase) => {
    const key = fold(phrase.native);
    if (!key || seen.has(key) || out.length >= max) return;
    seen.add(key);
    out.push(phrase);
  };
  for (const miss of missed) {
    if (days.includes(miss.fromDay)) push({ ...miss, topic: topicLabel(pack, miss.fromDay) });
  }
  for (const day of days) {
    if (out.length >= max) break;
    const items = pack.vocab.filter((item) => item.day === day);
    const preferred = items.find((item) => item.exampleNative) ?? items.find((item) => item.core) ?? items[0];
    if (preferred) push(phraseFromItem(pack, preferred));
  }
  if (out.length < 2) {
    for (const day of days) {
      for (const item of pack.vocab.filter((row) => row.day === day)) {
        push(phraseFromItem(pack, item));
        if (out.length >= Math.max(2, max)) break;
      }
      if (out.length >= 2) break;
    }
  }
  return out.slice(0, max);
}

export function laterReturnSlots(track: StayTrackId, teachDay: number): string[] {
  const out: string[] = [];
  for (const row of PLANS[track]) {
    if (row.day <= teachDay) continue;
    if (row.c1.bringBackDays.includes(teachDay)) out.push(`d${row.day}c1`);
    if (row.c2.bringBackDays.includes(teachDay)) out.push(`d${row.day}c2`);
  }
  return out;
}

export function returnCounts(track: StayTrackId): { day: number; count: number; slots: string[] }[] {
  return Array.from({ length: 28 }, (_, i) => {
    const day = i + 1;
    const slots = laterReturnSlots(track, day);
    return { day, count: slots.length, slots };
  });
}

function reviewExercisesFromDays(pack: StayPack, days: number[], count: number, day: number): StayGrammarExercise[] {
  const picked: StayGrammarExercise[] = [];
  const seen = new Set<string>();
  for (const sourceDay of days) {
    if (sourceDay >= day) continue;
    const lesson = pack.grammar.find((row) => row.day === sourceDay);
    if (!lesson) continue;
    for (const exercise of lesson.exercises) {
      if (seen.has(exercise.answer + exercise.prompt)) continue;
      seen.add(exercise.answer + exercise.prompt);
      picked.push({
        ...exercise,
        id: `${exercise.id}_r${day}`,
        prompt: `Review · ${exercise.prompt}`,
        review: true,
      });
      if (picked.length >= count) return picked;
    }
  }
  return picked;
}

export function grammarWithReview(pack: StayPack, day: number): StayGrammarLesson {
  const lesson = pack.grammar.find((row) => row.day === day) ?? pack.grammar[0];
  if (day <= 1) return lesson;
  const row = stayDayRepetition(pack.id, day);
  const days = [...new Set([...row.c1.bringBackDays, ...row.c2.bringBackDays])].filter((d) => d < day).sort((a, b) => a - b);
  const reviewCount = day <= 2 ? 2 : 3;
  const review = reviewExercisesFromDays(pack, days, reviewCount, day);
  if (review.length < 2) return lesson;
  const keep = lesson.exercises.slice(0, Math.max(0, lesson.exercises.length - review.length));
  return { ...lesson, exercises: [...keep, ...review] };
}

export function npcBringBackBlock(pack: StayPack, day: number, slot: StayTalkSlot): string {
  const spec = staySlotPlan(pack.id, day, slot);
  const phrases = bringBackPhrases(pack, spec.bringBackDays, [], 4);
  const lines = phrases.map((p) => `- «${p.native}» (${p.en}) from day ${p.fromDay}: ${p.topic}`).join("\n");
  const greet =
    pack.id === "espanol"
      ? "Start with a greeting or introduction when natural. If this is a food place, order food the way they practised before."
      : "Start with a greeting or introduction when natural. If this is a food place, order food the way they practised before.";
  return `Today's conversation focus: ${spec.focus}
${spec.bringBackDays.length ? `Steer the guest to reuse these earlier topics, not only today's new material:\n${lines}` : "This is an early day; keep the talk on today's focus."}
${greet}`;
}
