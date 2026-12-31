import { NextResponse } from "next/server";
import { todayIsoInTz } from "@/lib/db";
import { isStayExamKind } from "./types";
import { latinAnswersMatch, scoreStayGrammarAnswers, STAY_GRAMMAR_PASS_PERCENT } from "./answers";
import { selectExamItems } from "./exam-select";
import {
  applyVocabAnswers,
  examKindForDay,
  markExamDone,
  markGrammarDone,
  markHostDone,
  markVillageDone,
  markVocabDone,
  markVocabIntroDone,
  newVocabForDay,
  nextHref,
  recordBringBackMisses,
  templateFor,
  vocabForDay,
} from "./engine";
import { grammarWithReview } from "./repetition";
import { loadStaySave, persistStaySave } from "./load";
import { stayPack } from "./packs";
import { entryFor, playDay } from "./save";
import { TRACK_META } from "@/lib/tracks";
import type { StayBringBackMiss, StayExamKind, StayTrackId } from "./types";

export async function stayToday(track: StayTrackId, userId: string, timezone: string) {
  const pack = stayPack(track);
  const save = await loadStaySave(track, userId);
  const day = playDay(save);
  const lesson = grammarWithReview(pack, day);
  const tpl = templateFor(pack, day);
  const introWords = newVocabForDay(pack, day);
  const next = nextHref(pack, save);
  return NextResponse.json({
    pack: { id: pack.id, label: pack.label, town: pack.town, language: TRACK_META[track].language },
    day,
    maxDay: 28,
    save,
    lesson,
    introWords,
    plan: tpl,
    entry: entryFor(save, day),
    next: save.placed ? next : { href: pack.placementHref, cta: pack.chrome.placement, detail: "Sit the placement before day one." },
    chrome: pack.chrome,
    placed: save.placed,
  });
}

export async function stayCompleteGrammar(
  track: StayTrackId,
  userId: string,
  body: { day?: number; lessonId?: string; answers?: Record<string, string>; skip?: boolean },
) {
  const pack = stayPack(track);
  const save = await loadStaySave(track, userId);
  const day = body.day ?? playDay(save);
  const lesson = grammarWithReview(pack, day);
  if (body.skip) {
    const already = save.lessonsSkipped.includes(lesson.id);
    const skipped = already
      ? save.lessonsSkipped.filter((id) => id !== lesson.id)
      : [...save.lessonsSkipped, lesson.id].slice(0, 40);
    let next = save;
    if (!already && lesson.day === playDay(save)) {
      next = markGrammarDone(save, lesson.day, `Day ${lesson.day} skipped ${lesson.id} (already knew) in ${pack.town}.`);
    }
    next = { ...next, lessonsSkipped: skipped };
    await persistStaySave(track, next, `${track}_grammar_skip`, { day: lesson.day, skip: true }, userId);
    return NextResponse.json({ ok: true, passed: true, skipped: !already, save: next, next: nextHref(pack, next) });
  }
  const answers = body.answers && typeof body.answers === "object" ? body.answers : {};
  const scored = scoreStayGrammarAnswers(lesson.exercises, answers, STAY_GRAMMAR_PASS_PERCENT);
  let next = save;
  if (scored.passed) {
    const note = `Day ${day} grammar ${lesson.id}: ${scored.scorePercent}% in ${pack.town}.`;
    next = markGrammarDone(save, day, note);
    next = {
      ...next,
      teacherUnlocked: [...new Set([...next.teacherUnlocked, ...templateFor(pack, day).unlockedPlaces])],
    };
  }
  await persistStaySave(track, next, `${track}_grammar`, { day, passed: scored.passed }, userId);
  return NextResponse.json({
    ok: true,
    ...scored,
    save: next,
    next: nextHref(pack, next),
  });
}

export async function stayCompleteVillage(
  track: StayTrackId,
  userId: string,
  body: { day?: number; playerLines?: string[]; slot?: "c1" | "c2" },
) {
  const pack = stayPack(track);
  const save = await loadStaySave(track, userId);
  const day = body.day ?? playDay(save);
  const lines = Array.isArray(body.playerLines) ? body.playerLines.filter((l): l is string => typeof l === "string") : [];
  const result =
    body.slot === "c1" ? markHostDone(save, day, pack, lines) : markVillageDone(save, day, pack, lines);
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  await persistStaySave(track, result, body.slot === "c1" ? `${track}_host` : `${track}_village`, { day }, userId);
  return NextResponse.json({ ok: true, save: result, next: nextHref(pack, result), slot: body.slot ?? "c2" });
}

export async function stayWordsGet(track: StayTrackId, userId: string) {
  const pack = stayPack(track);
  const save = await loadStaySave(track, userId);
  const day = playDay(save);
  return NextResponse.json({
    items: newVocabForDay(pack, day),
    day,
    hostId: pack.hostId,
    chrome: pack.chrome,
    language: pack.language,
    save,
  });
}

export async function stayWordsPost(track: StayTrackId, userId: string, body: { day?: number }) {
  const pack = stayPack(track);
  const save = await loadStaySave(track, userId);
  const day = body.day ?? playDay(save);
  const next = markVocabIntroDone(save, day);
  await persistStaySave(track, next, `${track}_words`, { day }, userId);
  return NextResponse.json({ ok: true, save: next, next: nextHref(pack, next) });
}

export async function stayBringBackPost(
  track: StayTrackId,
  userId: string,
  body: { missed?: StayBringBackMiss[]; used?: string[] },
) {
  const save = await loadStaySave(track, userId);
  const missed = Array.isArray(body.missed) ? body.missed : [];
  const used = Array.isArray(body.used) ? body.used.filter((row): row is string => typeof row === "string") : [];
  const next = recordBringBackMisses(save, missed, used);
  await persistStaySave(track, next, `${track}_bringback`, { missed: missed.length }, userId);
  return NextResponse.json({ ok: true, save: next });
}

export async function stayVocabGet(track: StayTrackId, userId: string) {
  const pack = stayPack(track);
  const save = await loadStaySave(track, userId);
  const day = playDay(save);
  const entry = entryFor(save, day);
  if (!entry.grammarDoneAt || !entry.villageDoneAt) {
    return NextResponse.json({
      locked: true,
      reason: "Finish grammar and the town outing first.",
      items: [],
      day,
    });
  }
  return NextResponse.json({ locked: false, items: vocabForDay(pack, day, save), day, save });
}

export async function stayVocabPost(
  track: StayTrackId,
  userId: string,
  timezone: string,
  body: { answers?: { itemId: string; typed: string }[]; completeSession?: boolean; day?: number },
) {
  const pack = stayPack(track);
  const save = await loadStaySave(track, userId);
  const day = body.day ?? playDay(save);
  const answers = Array.isArray(body.answers) ? body.answers : [];
  let next = applyVocabAnswers(save, pack, answers);
  if (body.completeSession) {
    next = markVocabDone(next, pack, day, todayIsoInTz(timezone));
  }
  await persistStaySave(track, next, `${track}_vocab`, { day }, userId);
  const entry = entryFor(next, day);
  return NextResponse.json({
    ok: true,
    save: next,
    next: nextHref(pack, next),
    examReady: Boolean(examKindForDay(pack, day) && entry.vocabDoneAt && !entry.examDoneAt),
    streak: next.streak,
    advanced: Boolean(entry.completedAt),
  });
}

export async function stayExamGet(track: StayTrackId, userId: string, kindRaw: string | null) {
  const pack = stayPack(track);
  const save = await loadStaySave(track, userId);
  const day = playDay(save);
  const expected = examKindForDay(pack, day);
  const kind = (isStayExamKind(kindRaw) ? kindRaw : expected) as StayExamKind | null;
  const entry = entryFor(save, day);
  if (!kind || kind !== expected) {
    return NextResponse.json({ error: "This exam is not open." }, { status: 403 });
  }
  if (!entry.grammarDoneAt || !entry.villageDoneAt || !entry.vocabDoneAt) {
    return NextResponse.json({ error: "Finish the day's lesson, outing, and cards first." }, { status: 403 });
  }
  const items = selectExamItems(pack, kind);
  return NextResponse.json({ kind, week: kind ? Number(kind.slice(1)) : null, day, items, save });
}

export async function stayExamPost(
  track: StayTrackId,
  userId: string,
  timezone: string,
  body: { kind?: string; answers?: Record<string, string>; day?: number },
) {
  const pack = stayPack(track);
  const save = await loadStaySave(track, userId);
  const day = body.day ?? playDay(save);
  const expected = examKindForDay(pack, day);
  const kind = isStayExamKind(body.kind) ? body.kind : expected;
  if (!kind || kind !== expected) {
    return NextResponse.json({ error: "This exam is not open." }, { status: 403 });
  }
  const items = selectExamItems(pack, kind);
  const answers = body.answers && typeof body.answers === "object" ? body.answers : {};
  let correct = 0;
  let max = 0;
  for (const item of items) {
    if (item.section === "writing") {
      max += 1;
      const said = (answers[item.id] ?? "").trim();
      if (said.split(/\s+/).length >= 6) correct += 0.6;
      continue;
    }
    max += 1;
    if (item.answer && latinAnswersMatch(answers[item.id] ?? "", item.answer)) correct += 1;
  }
  const scorePercent = max > 0 ? Math.round((correct / max) * 100) : 0;
  const passed = scorePercent >= 60;
  const attempt = { kind, day, scorePercent, passed, at: new Date().toISOString() };
  const marked = markExamDone(save, pack, day, todayIsoInTz(timezone));
  const next = { ...marked, exams: [...(marked.exams ?? []), attempt].slice(-8) };
  await persistStaySave(track, next, `${track}_exam`, { day, kind, scorePercent, passed }, userId);
  return NextResponse.json({
    ok: true,
    attempt: { kind, day, scorePercent, passed, at: new Date().toISOString() },
    save: next,
    next: nextHref(pack, next),
  });
}

export async function stayPlacementGet(track: StayTrackId, userId: string) {
  const pack = stayPack(track);
  const save = await loadStaySave(track, userId);
  return NextResponse.json({
    questions: pack.placement,
    placed: save.placed,
    placementDay: save.placementDay,
    town: pack.town,
    chrome: pack.chrome,
  });
}

export async function stayPlacementPost(
  track: StayTrackId,
  userId: string,
  body: { answers?: Record<string, string>; startAnyway?: boolean },
) {
  const pack = stayPack(track);
  const save = await loadStaySave(track, userId);
  const answers = body.answers && typeof body.answers === "object" ? body.answers : {};
  let correct = 0;
  let startDay = 1;
  for (const question of pack.placement) {
    if (latinAnswersMatch(answers[question.id] ?? "", question.answer)) {
      correct += 1;
      startDay = Math.max(startDay, question.startDay);
    }
  }
  if (body.startAnyway || correct < 4) startDay = 1;
  else if (correct < 8) startDay = Math.min(startDay, 8);
  const next = {
    ...save,
    placed: true,
    placementDay: startDay,
    day: Math.max(save.day, startDay - 1),
    teacherNotes: [...save.teacherNotes, `Placement ${correct}/${pack.placement.length}; start day ${startDay}.`].slice(-40),
  };
  await persistStaySave(track, next, `${track}_placement`, { startDay, correct }, userId);
  return NextResponse.json({
    ok: true,
    startDay,
    correct,
    total: pack.placement.length,
    save: next,
    next: nextHref(pack, next),
  });
}
