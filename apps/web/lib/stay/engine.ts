import { scoreStayVocabRecall } from "./answers";
import { isTargetUtterance } from "./looks";
import { neededForPlace, topUpWallet } from "./money";
import type { StayBringBackMiss } from "./types";
import { entryFor, playDay, setEntry } from "./save";
import type { StayDayTemplate, StayExamKind, StayPack, StaySave, StayVocabItem } from "./types";
import { STAY_MAX_DAY } from "./types";

export function templateFor(pack: StayPack, day: number): StayDayTemplate {
  const clamped = Math.max(1, Math.min(STAY_MAX_DAY, day));
  return pack.plan.find((row) => row.day === clamped) ?? pack.plan[0];
}

export function grammarForDay(pack: StayPack, day: number) {
  const tpl = templateFor(pack, day);
  return pack.grammar.find((lesson) => lesson.id === tpl.grammarLessonId) ?? pack.grammar[0];
}

export function examKindForDay(pack: StayPack, day: number): StayExamKind | null {
  return templateFor(pack, day).examKind;
}

export function unlockPlaces(pack: StayPack, day: number): string[] {
  return [...templateFor(pack, day).unlockedPlaces];
}

export function fundStaySaveForPlace(save: StaySave, pack: StayPack, placeId: string, recipeTotal = 0): { save: StaySave; added: number } {
  const kind = pack.places.find((place) => place.id === placeId)?.kind ?? "cafe";
  const topped = topUpWallet(save.wallet, neededForPlace(kind, recipeTotal));
  if (!topped.added) return { save, added: 0 };
  return { save: { ...save, wallet: topped.wallet }, added: topped.added };
}

/** Admin jump: stay play-day is save.day + 1 (days already finished). */
export function jumpStayToDay(save: StaySave, pack: StayPack, playDayNumber: number): StaySave {
  const day = Math.max(1, Math.min(STAY_MAX_DAY, Math.round(playDayNumber)));
  const errandId = templateFor(pack, day).errandPlaceId;
  const funded = fundStaySaveForPlace(save, pack, errandId);
  return {
    ...funded.save,
    day: day - 1,
    placed: true,
    placementDay: Math.min(Math.max(1, save.placementDay || 1), day),
    address: save.address ?? "formal",
    unlocked: [...new Set([...save.unlocked, ...unlockPlaces(pack, day)])],
    inProgress: null,
  };
}

const FLASHCARD_SESSION = 12;
const FLASHCARD_EARLIER_ROOM = 4;

function foldVocab(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9äöüßñ ]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function vocabDue(pack: StayPack, day: number, save: StaySave, item: StayVocabItem): boolean {
  if (item.day > day) return false;
  const domains = new Set(templateFor(pack, day).vocabDomains);
  const progress = save.vocab[item.id];
  if (!progress) return item.day === day || item.core;
  if (progress.box >= 5) return false;
  return domains.has(item.domain) || item.day === day || progress.wrong > progress.correct;
}

function itemForMiss(pack: StayPack, miss: StayBringBackMiss): StayVocabItem | undefined {
  const needle = foldVocab(miss.native);
  return pack.vocab.find((item) => {
    if (item.day !== miss.fromDay) return false;
    const native = foldVocab(item.native);
    const example = item.exampleNative ? foldVocab(item.exampleNative) : "";
    return needle.includes(native) || native.includes(needle) || (example && needle.includes(example));
  });
}

export function newVocabForDay(pack: StayPack, day: number): StayVocabItem[] {
  return pack.vocab.filter((item) => item.day === day);
}

/**
 * Evening cards: every one of today's new words, then missed bring-backs, then older due
 * words. Misses and earlier due still get room; the session may grow past 12.
 */
export function vocabForDay(pack: StayPack, day: number, save: StaySave): StayVocabItem[] {
  const todayNew = newVocabForDay(pack, day);
  const picked = new Map<string, StayVocabItem>();
  for (const item of todayNew) picked.set(item.id, item);

  const missItems: StayVocabItem[] = [];
  for (const miss of save.bringBackMisses ?? []) {
    const item = itemForMiss(pack, miss);
    if (item && vocabDue(pack, day, save, item) && !picked.has(item.id)) missItems.push(item);
  }
  for (const item of missItems) picked.set(item.id, item);

  const earlier: StayVocabItem[] = [];
  for (const item of pack.vocab) {
    if (picked.has(item.id) || item.day === day) continue;
    if (!vocabDue(pack, day, save, item)) continue;
    earlier.push(item);
  }
  earlier.sort((a, b) => a.day - b.day || Number(b.core) - Number(a.core));

  const extraRoom = day <= 1 ? 0 : FLASHCARD_EARLIER_ROOM;
  const fillTarget = Math.max(FLASHCARD_SESSION, picked.size + extraRoom);
  for (const item of earlier) {
    if (picked.size >= fillTarget) break;
    picked.set(item.id, item);
  }
  return [...picked.values()];
}

export function applyVocabAnswers(
  save: StaySave,
  pack: StayPack,
  answers: { itemId: string; typed: string }[],
): StaySave {
  const vocab = { ...save.vocab };
  const now = new Date().toISOString();
  for (const row of answers) {
    const item = pack.vocab.find((v) => v.id === row.itemId);
    if (!item) continue;
    const ok = scoreStayVocabRecall(item, row.typed);
    const prev = vocab[item.id] ?? { itemId: item.id, box: 0, correct: 0, wrong: 0, lastSeenAt: null };
    vocab[item.id] = {
      itemId: item.id,
      box: Math.max(0, Math.min(5, prev.box + (ok ? 1 : -1))),
      correct: prev.correct + (ok ? 1 : 0),
      wrong: prev.wrong + (ok ? 0 : 1),
      lastSeenAt: now,
    };
  }
  return { ...save, vocab };
}

export function markGrammarDone(save: StaySave, day: number, note?: string): StaySave {
  const now = new Date().toISOString();
  const entry = { ...entryFor(save, day), grammarDoneAt: entryFor(save, day).grammarDoneAt ?? now };
  const teacherNotes = note
    ? [...save.teacherNotes, note.slice(0, 240)].slice(-40)
    : save.teacherNotes;
  return { ...setEntry(save, day, entry), teacherNotes, inProgress: null };
}

function spokeInStay(save: StaySave, pack: StayPack, playerLines: string[]): boolean {
  return (
    playerLines.some((line) => isTargetUtterance(line, pack.stems)) ||
    save.playerLines.some((line) => isTargetUtterance(line, pack.stems))
  );
}

export function markVocabIntroDone(save: StaySave, day: number): StaySave {
  const now = new Date().toISOString();
  const current = entryFor(save, day);
  return { ...setEntry(save, day, { ...current, vocabIntroDoneAt: current.vocabIntroDoneAt ?? now }), inProgress: null };
}

export function markHostDone(save: StaySave, day: number, pack: StayPack, playerLines: string[]): StaySave | { error: string; status: 409 } {
  if (!spokeInStay(save, pack, playerLines)) {
    return { error: pack.chrome.villageNeedSpeech, status: 409 };
  }
  const now = new Date().toISOString();
  const current = entryFor(save, day);
  const visits = { ...save.visits };
  visits.host = (visits.host ?? 0) + 1;
  const next: StaySave = {
    ...save,
    visits,
    unlocked: [...new Set([...save.unlocked, ...unlockPlaces(pack, day)])],
    playerLines: [...save.playerLines, ...playerLines].slice(-40),
  };
  return { ...setEntry(next, day, { ...current, hostDoneAt: current.hostDoneAt ?? now }), inProgress: null };
}

export function markVillageDone(save: StaySave, day: number, pack: StayPack, playerLines: string[]): StaySave | { error: string; status: 409 } {
  if (!spokeInStay(save, pack, playerLines)) {
    return { error: pack.chrome.villageNeedSpeech, status: 409 };
  }
  const now = new Date().toISOString();
  const current = entryFor(save, day);
  const visits = { ...save.visits };
  const place = templateFor(pack, day).errandPlaceId;
  visits[place] = (visits[place] ?? 0) + 1;
  const next: StaySave = {
    ...save,
    visits,
    unlocked: [...new Set([...save.unlocked, ...unlockPlaces(pack, day)])],
    playerLines: [...save.playerLines, ...playerLines].slice(-40),
  };
  return {
    ...setEntry(next, day, {
      ...current,
      hostDoneAt: current.hostDoneAt ?? now,
      villageDoneAt: current.villageDoneAt ?? now,
    }),
    inProgress: null,
  };
}

export function recordBringBackMisses(save: StaySave, missed: StayBringBackMiss[], usedNatives: string[]): StaySave {
  const used = new Set(usedNatives.map(foldVocab));
  const kept = (save.bringBackMisses ?? []).filter((row) => !used.has(foldVocab(row.native)));
  const incoming = missed.filter((row) => !used.has(foldVocab(row.native)));
  const merged: StayBringBackMiss[] = [...kept];
  for (const row of incoming) {
    if (merged.some((m) => foldVocab(m.native) === foldVocab(row.native))) continue;
    merged.push(row);
  }
  return { ...save, bringBackMisses: merged.slice(-40) };
}

export function markVocabDone(save: StaySave, pack: StayPack, day: number, todayIso: string): StaySave {
  const now = new Date().toISOString();
  const entry = { ...entryFor(save, day), vocabDoneAt: entryFor(save, day).vocabDoneAt ?? now };
  return closeDayIfReady(setEntry(save, day, entry), pack, day, todayIso);
}

export function markExamDone(save: StaySave, pack: StayPack, day: number, todayIso: string): StaySave {
  const now = new Date().toISOString();
  const entry = { ...entryFor(save, day), examDoneAt: entryFor(save, day).examDoneAt ?? now };
  return closeDayIfReady(setEntry(save, day, entry), pack, day, todayIso);
}

export function closeDayIfReady(save: StaySave, pack: StayPack, day: number, todayIso: string): StaySave {
  const entry = entryFor(save, day);
  if (!entry.grammarDoneAt || !entry.villageDoneAt || !entry.vocabDoneAt) return save;
  const examKind = examKindForDay(pack, day);
  if (examKind && !entry.examDoneAt) return save;
  if (entry.completedAt) return save;

  let streak = 1;
  if (save.lastCompletedDate) {
    const prev = Date.parse(save.lastCompletedDate);
    const now = Date.parse(todayIso);
    const diff = Math.round((now - prev) / 86_400_000);
    streak = diff === 1 ? save.streak + 1 : 1;
  }
  const closed = setEntry(save, day, { ...entry, completedAt: new Date().toISOString() });
  const nextDay = save.day === day - 1 || save.day < day ? Math.min(STAY_MAX_DAY, Math.max(save.day, day)) : save.day;
  return {
    ...closed,
    day: Math.max(nextDay, day),
    streak,
    bestStreak: Math.max(save.bestStreak, streak),
    lastCompletedDate: todayIso,
    inProgress: null,
    playerLines: [],
  };
}

export function introDone(entry: { vocabIntroDoneAt?: string | null; grammarDoneAt?: string | null }): boolean {
  return Boolean(entry.vocabIntroDoneAt || entry.grammarDoneAt);
}

export function hostDone(entry: { hostDoneAt?: string | null; villageDoneAt?: string | null }): boolean {
  return Boolean(entry.hostDoneAt || entry.villageDoneAt);
}

function hrefForInProgress(
  pack: StayPack,
  save: StaySave,
  pending: NonNullable<StaySave["inProgress"]>,
  day: number,
  entry: ReturnType<typeof entryFor>,
): { href: string; cta: string; detail: string } | null {
  switch (pending.phase) {
    case "placement":
      if (!save.placed) {
        return { href: pack.placementHref, cta: pack.chrome.placement, detail: "Sit the placement before day one." };
      }
      return null;
    case "words":
      if (!introDone(entry)) {
        return { href: pack.wordsHref, cta: pack.chrome.wordsCta, detail: "Pick up the word cards where you left off." };
      }
      return null;
    case "village_host":
      if (!hostDone(entry)) {
        return { href: pack.villageHref, cta: pack.chrome.hostCta, detail: "Back with the host — the conversation is saved." };
      }
      return null;
    case "village_place":
      if (!hostDone(entry)) {
        return { href: pack.villageHref, cta: pack.chrome.hostCta, detail: "Back with the host — the conversation is saved." };
      }
      if (!entry.villageDoneAt) {
        return { href: pack.villageHref, cta: pack.chrome.villageCta, detail: "The outing is still open. Pick up in town." };
      }
      return null;
    case "grammar":
      if (!entry.grammarDoneAt) {
        return { href: pack.grammarHref, cta: pack.chrome.grammarCta, detail: "Grammar — continue the lesson." };
      }
      return null;
    case "vocab":
      if (entry.villageDoneAt && !entry.vocabDoneAt) {
        return { href: pack.vocabHref, cta: pack.chrome.vocabCta, detail: "Evening cards — continue the deck." };
      }
      return null;
    case "exam":
      if (examKindForDay(pack, day) && !entry.examDoneAt) {
        const week = examKindForDay(pack, day)!.slice(1);
        return {
          href: `${pack.examHref}?kind=${examKindForDay(pack, day)}`,
          cta: pack.chrome.examCta,
          detail: `Week ${week} paper — answers you already marked are saved.`,
        };
      }
      return null;
    default:
      return null;
  }
}

export function nextHref(pack: StayPack, save: StaySave): { href: string; cta: string; detail: string } {
  const day = playDay(save);
  const entry = entryFor(save, day);
  const examKind = examKindForDay(pack, day);
  const pending = save.inProgress;
  if (pending && pending.day === day) {
    const mid = hrefForInProgress(pack, save, pending, day, entry);
    if (mid) return mid;
  }
  if (!introDone(entry)) {
    return { href: pack.wordsHref, cta: pack.chrome.wordsCta, detail: "New words for today, then breakfast with the host." };
  }
  if (!hostDone(entry)) {
    return { href: pack.villageHref, cta: pack.chrome.hostCta, detail: pack.chrome.morningLine };
  }
  if (!entry.grammarDoneAt) {
    return { href: pack.grammarHref, cta: pack.chrome.grammarCta, detail: "Grammar, with a little review of earlier days." };
  }
  if (!entry.villageDoneAt) {
    return { href: pack.villageHref, cta: pack.chrome.villageCta, detail: "The lesson is done. The outing is still ahead." };
  }
  if (!entry.vocabDoneAt) {
    return { href: pack.vocabHref, cta: pack.chrome.vocabCta, detail: "Evening cards before the day closes." };
  }
  if (examKind && !entry.examDoneAt) {
    const week = examKind.slice(1);
    return {
      href: `${pack.examHref}?kind=${examKind}`,
      cta: pack.chrome.examCta,
      detail: `Week ${week} paper for everything taught so far.`,
    };
  }
  if (save.day >= STAY_MAX_DAY) {
    return { href: pack.href, cta: pack.chrome.allGames, detail: `${STAY_MAX_DAY} days complete` };
  }
  return { href: pack.href, cta: pack.chrome.startDay, detail: `Day ${day} of ${STAY_MAX_DAY}` };
}

export function statusDetail(pack: StayPack, save: StaySave): string {
  if (save.inProgress && save.inProgress.phase !== "hub" && save.inProgress.phase !== "close") {
    return `Day ${save.inProgress.day} · mid-day save`;
  }
  if (save.day >= STAY_MAX_DAY) return `${STAY_MAX_DAY} days complete`;
  if (save.day > 0) return `${save.day} / ${STAY_MAX_DAY} days · next Day ${playDay(save)}`;
  return pack.chrome.morningLine;
}
