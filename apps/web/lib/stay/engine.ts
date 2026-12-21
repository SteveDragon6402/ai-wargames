import { scoreStayVocabRecall } from "./answers";
import { isTargetUtterance } from "./looks";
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

/** Admin jump: stay play-day is save.day + 1 (days already finished). */
export function jumpStayToDay(save: StaySave, pack: StayPack, playDayNumber: number): StaySave {
  const day = Math.max(1, Math.min(STAY_MAX_DAY, Math.round(playDayNumber)));
  return {
    ...save,
    day: day - 1,
    placed: true,
    placementDay: Math.min(Math.max(1, save.placementDay || 1), day),
    address: save.address ?? "formal",
    unlocked: [...new Set([...save.unlocked, ...unlockPlaces(pack, day)])],
    inProgress: null,
  };
}

export function vocabForDay(pack: StayPack, day: number, save: StaySave): StayVocabItem[] {
  const domains = new Set(templateFor(pack, day).vocabDomains);
  const due = pack.vocab.filter((item) => {
    if (item.day > day) return false;
    const progress = save.vocab[item.id];
    if (!progress) return item.day === day || item.core;
    if (progress.box >= 5) return false;
    return domains.has(item.domain) || item.day === day || progress.wrong > progress.correct;
  });
  const unique = new Map<string, StayVocabItem>();
  for (const item of due) unique.set(item.id, item);
  const list = [...unique.values()];
  list.sort((a, b) => a.day - b.day || Number(b.core) - Number(a.core));
  return list.slice(0, 12);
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
  return { ...setEntry(save, day, entry), teacherNotes };
}

export function markVillageDone(save: StaySave, day: number, pack: StayPack, playerLines: string[]): StaySave | { error: string; status: 409 } {
  const spoke =
    playerLines.some((line) => isTargetUtterance(line, pack.stems)) ||
    save.playerLines.some((line) => isTargetUtterance(line, pack.stems));
  if (!spoke) {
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
  return setEntry(next, day, { ...current, villageDoneAt: current.villageDoneAt ?? now });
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

export function nextHref(pack: StayPack, save: StaySave): { href: string; cta: string; detail: string } {
  const day = playDay(save);
  const entry = entryFor(save, day);
  const examKind = examKindForDay(pack, day);
  if (!entry.grammarDoneAt) {
    return { href: pack.grammarHref, cta: pack.chrome.grammarCta, detail: pack.chrome.morningLine };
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
      detail: `Week ${week} paper for the days you just lived.`,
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
