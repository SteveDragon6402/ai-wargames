import { NextResponse } from "next/server";
import { todayIsoInTz } from "@/lib/db";
import { latinAnswersMatch, scoreStayGrammarAnswers, STAY_GRAMMAR_PASS_PERCENT } from "./answers";
import {
  applyVocabAnswers,
  examKindForDay,
  grammarForDay,
  markExamDone,
  markGrammarDone,
  markVillageDone,
  markVocabDone,
  nextHref,
  templateFor,
  vocabForDay,
} from "./engine";
import { loadStaySave, persistStaySave } from "./load";
import { stayPack } from "./packs";
import { entryFor, playDay } from "./save";
import type { StayExamKind, StayTrackId } from "./types";

export async function stayToday(track: StayTrackId, userId: string, timezone: string) {
  const pack = stayPack(track);
  const save = await loadStaySave(track, userId);
  const day = playDay(save);
  const lesson = grammarForDay(pack, day);
  const tpl = templateFor(pack, day);
  const next = nextHref(pack, save);
  return NextResponse.json({
    pack: { id: pack.id, label: pack.label, town: pack.town, language: pack.language },
    day,
    save,
    lesson,
    plan: tpl,
    entry: entryFor(save, day),
    next,
    chrome: pack.chrome,
  });
}

export async function stayCompleteGrammar(
  track: StayTrackId,
  userId: string,
  body: { day?: number; lessonId?: string; answers?: Record<string, string> },
) {
  const pack = stayPack(track);
  const save = await loadStaySave(track, userId);
  const day = body.day ?? playDay(save);
  const lesson = grammarForDay(pack, day);
  const answers = body.answers && typeof body.answers === "object" ? body.answers : {};
  const scored = scoreStayGrammarAnswers(lesson.exercises, answers, STAY_GRAMMAR_PASS_PERCENT);
  let next = save;
  if (scored.passed) next = markGrammarDone(save, day);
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
  body: { day?: number; playerLines?: string[] },
) {
  const pack = stayPack(track);
  const save = await loadStaySave(track, userId);
  const day = body.day ?? playDay(save);
  const lines = Array.isArray(body.playerLines) ? body.playerLines.filter((l): l is string => typeof l === "string") : [];
  const result = markVillageDone(save, day, pack, lines);
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  await persistStaySave(track, result, `${track}_village`, { day }, userId);
  return NextResponse.json({ ok: true, save: result, next: nextHref(pack, result) });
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
  return NextResponse.json({ locked: false, items: vocabForDay(pack, day, save), day });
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
  const kind = (kindRaw === "checkpoint" || kindRaw === "final" ? kindRaw : expected) as StayExamKind | null;
  const entry = entryFor(save, day);
  if (!kind || kind !== expected) {
    return NextResponse.json({ error: "This exam is not open." }, { status: 403 });
  }
  if (!entry.grammarDoneAt || !entry.villageDoneAt || !entry.vocabDoneAt) {
    return NextResponse.json({ error: "Finish the day's lesson, outing, and cards first." }, { status: 403 });
  }
  const items = pack.exam.filter((item) => item.kind === kind);
  return NextResponse.json({ kind, week: kind === "checkpoint" ? 1 : 1, day, items });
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
  const kind = body.kind === "checkpoint" || body.kind === "final" ? body.kind : expected;
  if (!kind || kind !== expected) {
    return NextResponse.json({ error: "This exam is not open." }, { status: 403 });
  }
  const items = pack.exam.filter((item) => item.kind === kind);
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
  const next = markExamDone(save, pack, day, todayIsoInTz(timezone));
  await persistStaySave(track, next, `${track}_exam`, { day, kind, scorePercent, passed }, userId);
  return NextResponse.json({
    ok: true,
    attempt: { kind, day, scorePercent, passed, at: new Date().toISOString() },
    save: next,
    next: nextHref(pack, next),
  });
}
