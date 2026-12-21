import { parseDeutschSave } from "@/app/deutsch/lib/save";
import { parseGeorgiaSave } from "@/app/georgia/lib/save";
import { parseSave as parseSejourSave } from "@/app/sejour/lib/save";
import { skillProfile } from "@/app/sejour/world/gates";
import { SKILL_INFO } from "@/app/sejour/world/skills";
import type { UserLearningBundle, UserRecord } from "@/lib/db";
import { parseStaySave, playDay as stayPlayDay } from "@/lib/stay/save";
import { stayPack } from "@/lib/stay/packs";
import { staySkillProfile, STAY_SKILL_INFO } from "@/lib/stay/world";
import { TRACK_META, TRACKS, type TrackId } from "@/lib/tracks";
import {
  bestConsecutiveStreak,
  consecutiveStreak,
  daysBetween,
  expectedCourseDay,
  expectedMastery,
  masteryPace,
  mean,
  PACE_RULE,
  progressPace,
  utcDay,
} from "./pace";
import type {
  AnalyticsEvent,
  AnalyticsOverview,
  AnalyticsReport,
  AnalyticsTrackId,
  ConversationClip,
  ConversationTurn,
  DayActivity,
  ExamScore,
  PaceLabel,
  SkillRow,
  TesterReport,
  TesterTrackReport,
  TrackRollup,
} from "./types";

const SEJOUR_NPC: Record<string, string> = {
  rousseau: "Madame Rousseau",
  martine: "Martine",
  elodie: "Élodie",
  camille: "Camille",
  pharmacien: "Le pharmacien",
};

function asTurns(raw: unknown): ConversationTurn[] {
  if (!Array.isArray(raw)) return [];
  const turns: ConversationTurn[] = [];
  for (const row of raw) {
    if (!row || typeof row !== "object") continue;
    const item = row as { who?: unknown; role?: unknown; text?: unknown };
    const who = typeof item.who === "string" ? item.who : typeof item.role === "string" ? item.role : "";
    const text = typeof item.text === "string" ? item.text.trim() : "";
    if (!who || !text) continue;
    turns.push({ who, text: text.slice(0, 500) });
  }
  return turns;
}

function stayNpcName(track: "espanol" | "aufenthalt", id: string): string {
  const person = stayPack(track).people.find((row) => row.id === id);
  return person?.name ?? id;
}

function addClip(
  clips: ConversationClip[],
  clip: Omit<ConversationClip, "id"> & { id?: string },
) {
  if (clip.turns.length < 2) return;
  clips.push({
    ...clip,
    id: clip.id ?? `${clip.track}-${clip.npc}-${clips.length}`,
    turns: clip.turns.slice(-30),
  });
}

function eventsFor(track: AnalyticsTrackId, events: AnalyticsEvent[]): AnalyticsEvent[] {
  return events.filter((event) => event.track === track);
}

function sessionMinutes(events: AnalyticsEvent[]): { sessions: number; minutes: number; days: string[] } {
  const starts = events.filter((event) => event.kind === "session_start");
  const heartbeats = events.filter((event) => event.kind === "session_heartbeat" || event.kind === "session_end");
  const seconds = heartbeats.reduce((sum, event) => sum + (typeof event.seconds === "number" ? event.seconds : 45), 0);
  const sessionIds = new Set(
    events
      .filter((event) => event.kind === "session_start" || event.kind === "session_heartbeat" || event.kind === "session_end")
      .map((event) => event.sessionId)
      .filter((id): id is string => Boolean(id)),
  );
  const sessions = Math.max(starts.length, sessionIds.size);
  const days = events.map((event) => utcDay(event.at)).filter(Boolean);
  if (sessions > 0) {
    return { sessions, minutes: Math.max(1, Math.round(seconds / 60) || sessions), days };
  }
  const saveDays = [...new Set(events.filter((event) => event.kind === "save" || event.kind === "talk").map((event) => utcDay(event.at)))];
  return { sessions: saveDays.length, minutes: saveDays.length ? saveDays.length * 3 : 0, days };
}

function activityByDay(events: AnalyticsEvent[]): DayActivity[] {
  const map = new Map<string, DayActivity>();
  for (const event of events) {
    const date = utcDay(event.at);
    if (!date) continue;
    const row = map.get(date) ?? { date, sessions: 0, minutes: 0 };
    if (event.kind === "session_start") row.sessions += 1;
    if (event.kind === "session_heartbeat" || event.kind === "session_end") {
      row.minutes += Math.round((typeof event.seconds === "number" ? event.seconds : 45) / 60);
    }
    map.set(date, row);
  }
  return [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function countKind(events: AnalyticsEvent[], kind: AnalyticsEvent["kind"]): number {
  return events.filter((event) => event.kind === kind).length;
}

function dropOffNote(args: {
  lastSeen: string | null;
  now: string;
  daysCompleted: number;
  trackLength: number;
  used: boolean;
}): string | null {
  if (!args.used) return "Never opened this track";
  if (args.daysCompleted >= args.trackLength) return "Finished the course";
  if (!args.lastSeen) return "Started, last seen unknown";
  const gap = daysBetween(utcDay(args.lastSeen), utcDay(args.now));
  if (gap <= 1) return "Active";
  if (gap <= 3) return `Quiet for ${gap} days · last completed day ${args.daysCompleted}`;
  return `Dropped after day ${Math.max(1, args.daysCompleted)} · last seen ${utcDay(args.lastSeen)}`;
}

function overallPace(tracks: TesterTrackReport[]): PaceLabel | null {
  const labels = tracks.map((row) => row.pace).filter((row): row is PaceLabel => Boolean(row));
  if (!labels.length) return null;
  if (labels.includes("below") && !labels.includes("above")) return "below";
  if (labels.includes("above") && !labels.includes("below")) return "above";
  if (labels.every((row) => row === "on")) return "on";
  if (labels.filter((row) => row === "above").length > labels.filter((row) => row === "below").length) return "above";
  if (labels.filter((row) => row === "below").length > labels.filter((row) => row === "above").length) return "below";
  return "on";
}

function conversationsFromEvents(track: AnalyticsTrackId, events: AnalyticsEvent[]): ConversationClip[] {
  const clips: ConversationClip[] = [];
  for (const event of events) {
    if (event.kind !== "conversation") continue;
    const turns = asTurns(event.details?.turns);
    addClip(clips, {
      id: event.id,
      track,
      scene: event.scene || "scene",
      npc: event.npc || event.scene || "character",
      at: event.at,
      turns,
      source: "snapshot",
    });
  }
  return clips;
}

function sejourTrack(
  bundle: UserLearningBundle,
  events: AnalyticsEvent[],
  now: string,
): TesterTrackReport {
  const save = parseSejourSave(bundle.saves.sejour?.save);
  const course = bundle.course;
  const daysCompleted = save?.day ?? Math.max(0, (course?.currentDay ?? 1) - 1);
  const currentDay = Math.min(28, Math.max(course?.currentDay ?? 1, daysCompleted + 1));
  const trackEvents = eventsFor("sejour", events);
  const usage = sessionMinutes(trackEvents);
  const firstSeen = trackEvents[0]?.at ?? bundle.saves.sejour?.updatedAt ?? (daysCompleted > 0 ? course?.startDate : null) ?? null;
  const lastSeen = [...trackEvents].reverse()[0]?.at ?? bundle.saves.sejour?.updatedAt ?? null;
  const used = Boolean(save || trackEvents.length || (course && (course.currentDay > 1 || daysCompleted > 0)));
  const expectedDay = expectedCourseDay(firstSeen, now, "sejour");
  const pace = used ? progressPace(currentDay, expectedDay) : null;
  const profile = save ? skillProfile(save, 10) : {};
  const skillRows: SkillRow[] = Object.entries(profile).map(([id, score]) => ({
    id,
    label: SKILL_INFO[id as keyof typeof SKILL_INFO]?.label ?? id,
    score: Math.round((score as number) * 10) / 10,
  }));
  const skillAvg = mean(skillRows.map((row) => row.score));
  const masteryExpected = used ? expectedMastery(expectedDay) : null;
  const mastery = skillAvg != null && masteryExpected != null ? masteryPace(skillAvg, masteryExpected) : null;
  const vocabEntries = Object.values(bundle.vocab ?? {});
  const vocabMastered = vocabEntries.filter((row) => row.box >= 2 || row.usedInConvo).length;
  const exams: ExamScore[] = (bundle.exams ?? []).map((exam) => ({
    kind: exam.kind,
    score: exam.scores?.overall ?? null,
    passed: exam.kind === "placement" ? course?.placementStatus === "passed" : (exam.scores?.overall ?? 0) >= 60,
    at: exam.finishedAt ?? exam.startedAt,
    label: exam.kind === "placement" ? "Placement" : `Week ${exam.kind.slice(1)} exam`,
  }));
  const clips: ConversationClip[] = conversationsFromEvents("sejour", trackEvents);
  if (save?.memories) {
    for (const [npc, turns] of Object.entries(save.memories)) {
      addClip(clips, {
        track: "sejour",
        scene: npc,
        npc: SEJOUR_NPC[npc] ?? npc,
        at: lastSeen,
        turns: asTurns(turns),
        source: "memory",
      });
    }
  }
  for (const interaction of bundle.interactions ?? []) {
    if (!interaction.transcript?.length) continue;
    addClip(clips, {
      track: "sejour",
      scene: String(interaction.scene ?? "scene"),
      npc: String(interaction.scene ?? "scene"),
      at: interaction.createdAt ?? null,
      turns: asTurns(interaction.transcript),
      source: "interaction",
    });
  }
  const visits = Object.values(save?.visits ?? {}).reduce((sum, n) => sum + (typeof n === "number" && n > 1 ? n - 1 : 0), 0);
  const avgTurns = clips.length ? Math.round(clips.reduce((sum, clip) => sum + clip.turns.length, 0) / clips.length) : 0;
  const avgChars = clips.length
    ? Math.round(clips.reduce((sum, clip) => sum + clip.turns.reduce((n, turn) => n + turn.text.length, 0), 0) / clips.length)
    : 0;
  const activeDays = usage.days.length ? usage.days : firstSeen ? [utcDay(firstSeen)] : [];
  return {
    track: "sejour",
    label: TRACK_META.sejour.label,
    language: TRACK_META.sejour.language,
    used,
    firstSeen,
    lastSeen,
    sessions: usage.sessions,
    minutes: usage.minutes,
    calendarDaysActive: new Set(activeDays).size,
    daysCompleted,
    currentDay,
    expectedDay,
    trackLength: 28,
    pace,
    paceDetail: used
      ? `Day ${currentDay} of 28 vs expected day ${expectedDay} (${pace} expectations)`
      : "No French play yet",
    streak: course?.streak ?? consecutiveStreak(activeDays, utcDay(now)),
    bestStreak: course?.bestStreak ?? bestConsecutiveStreak(activeDays),
    dropOff: dropOffNote({ lastSeen, now, daysCompleted, trackLength: 28, used }),
    vocabMastered,
    vocabKnown: vocabEntries.length,
    skillAvg,
    expectedMastery: masteryExpected,
    masteryPace: mastery,
    masteryDetail:
      skillAvg == null
        ? "No coach ratings yet"
        : `Skill average ${skillAvg.toFixed(1)} / 4 vs expected ${masteryExpected?.toFixed(1)}`,
    skills: skillRows,
    exams,
    help: countKind(trackEvents, "help"),
    coach: countKind(trackEvents, "coach"),
    translate: countKind(trackEvents, "translate"),
    talks: countKind(trackEvents, "talk"),
    revisits: visits,
    conversationsCount: clips.length,
    avgTurns,
    avgConversationChars: avgChars,
    activity: activityByDay(trackEvents),
    conversations: clips.slice(-16).reverse(),
  };
}

function stayTrack(
  track: "espanol" | "aufenthalt",
  bundle: UserLearningBundle,
  events: AnalyticsEvent[],
  now: string,
): TesterTrackReport {
  const save = parseStaySave(bundle.saves[track]?.save, track);
  const trackEvents = eventsFor(track, events);
  const usage = sessionMinutes(trackEvents);
  const daysCompleted = save?.day ?? 0;
  const currentDay = save ? stayPlayDay(save) : 1;
  const firstSeen = trackEvents[0]?.at ?? bundle.saves[track]?.updatedAt ?? null;
  const lastSeen = [...trackEvents].reverse()[0]?.at ?? bundle.saves[track]?.updatedAt ?? null;
  const used = Boolean(save || trackEvents.length);
  const expectedDay = expectedCourseDay(firstSeen, now, track);
  const pace = used ? progressPace(currentDay, expectedDay) : null;
  const profile = save ? staySkillProfile(save, 10) : {};
  const skillRows: SkillRow[] = Object.entries(profile).map(([id, score]) => ({
    id,
    label: STAY_SKILL_INFO[id as keyof typeof STAY_SKILL_INFO]?.label ?? id,
    score: score as number,
  }));
  const skillAvg = mean(skillRows.map((row) => row.score));
  const masteryExpected = used ? expectedMastery(expectedDay) : null;
  const mastery = skillAvg != null && masteryExpected != null ? masteryPace(skillAvg, masteryExpected) : null;
  const vocabEntries = Object.values(save?.vocab ?? {});
  const exams: ExamScore[] = (save?.exams ?? []).map((exam) => ({
    kind: exam.kind,
    score: exam.scorePercent,
    passed: exam.passed,
    at: exam.at,
    label: `Week ${exam.kind.slice(1)} exam`,
  }));
  for (const event of trackEvents) {
    if (typeof event.details?.scorePercent === "number" && typeof event.details?.kind === "string") {
      if (exams.some((row) => row.kind === event.details?.kind)) continue;
      exams.push({
        kind: String(event.details.kind),
        score: event.details.scorePercent as number,
        passed: Boolean(event.details.passed),
        at: event.at,
        label: `Week ${String(event.details.kind).replace(/^w/, "")} exam`,
      });
    }
  }
  const clips: ConversationClip[] = conversationsFromEvents(track, trackEvents);
  if (save?.memories) {
    for (const [npc, turns] of Object.entries(save.memories)) {
      addClip(clips, {
        track,
        scene: npc,
        npc: stayNpcName(track, npc),
        at: lastSeen,
        turns: asTurns(turns),
        source: "memory",
      });
    }
  }
  if (save?.inProgress?.history?.length) {
    addClip(clips, {
      track,
      scene: save.inProgress.placeId ?? save.inProgress.phase,
      npc: save.inProgress.placeId ?? "in progress",
      at: save.inProgress.updatedAt,
      turns: asTurns(save.inProgress.history),
      source: "in_progress",
    });
  }
  const visits = Object.values(save?.visits ?? {}).reduce((sum, n) => sum + (typeof n === "number" && n > 1 ? n - 1 : 0), 0);
  const avgTurns = clips.length ? Math.round(clips.reduce((sum, clip) => sum + clip.turns.length, 0) / clips.length) : 0;
  const avgChars = clips.length
    ? Math.round(clips.reduce((sum, clip) => sum + clip.turns.reduce((n, turn) => n + turn.text.length, 0), 0) / clips.length)
    : 0;
  const activeDays = usage.days.length ? usage.days : firstSeen ? [utcDay(firstSeen)] : [];
  return {
    track,
    label: TRACK_META[track].label,
    language: TRACK_META[track].language,
    used,
    firstSeen,
    lastSeen,
    sessions: usage.sessions,
    minutes: usage.minutes,
    calendarDaysActive: new Set(activeDays).size,
    daysCompleted,
    currentDay,
    expectedDay,
    trackLength: 28,
    pace,
    paceDetail: used
      ? `Day ${currentDay} of 28 vs expected day ${expectedDay} (${pace} expectations)`
      : `No ${TRACK_META[track].language} stay play yet`,
    streak: save?.streak ?? consecutiveStreak(activeDays, utcDay(now)),
    bestStreak: save?.bestStreak ?? bestConsecutiveStreak(activeDays),
    dropOff: dropOffNote({ lastSeen, now, daysCompleted, trackLength: 28, used }),
    vocabMastered: vocabEntries.filter((row) => row.box >= 1).length,
    vocabKnown: vocabEntries.length,
    skillAvg,
    expectedMastery: masteryExpected,
    masteryPace: mastery,
    masteryDetail:
      skillAvg == null
        ? "No coach ratings yet"
        : `Skill average ${skillAvg.toFixed(1)} / 4 vs expected ${masteryExpected?.toFixed(1)}`,
    skills: skillRows,
    exams,
    help: countKind(trackEvents, "help"),
    coach: countKind(trackEvents, "coach"),
    translate: countKind(trackEvents, "translate"),
    talks: countKind(trackEvents, "talk"),
    revisits: visits,
    conversationsCount: clips.length,
    avgTurns,
    avgConversationChars: avgChars,
    activity: activityByDay(trackEvents),
    conversations: clips.slice(-16).reverse(),
  };
}

function georgiaTrack(bundle: UserLearningBundle, events: AnalyticsEvent[], now: string): TesterTrackReport {
  const save = parseGeorgiaSave(bundle.saves.georgia?.save);
  const course = bundle.georgiaCourse;
  const trackEvents = eventsFor("georgia", events);
  const usage = sessionMinutes(trackEvents);
  const daysCompleted = save?.day ?? Math.max(0, (course?.currentDay ?? 1) - 1);
  const currentDay = course?.currentDay ?? Math.min(18, daysCompleted + 1);
  const firstSeen = trackEvents[0]?.at ?? bundle.saves.georgia?.updatedAt ?? (daysCompleted > 0 ? course?.startDate : null) ?? null;
  const lastSeen = [...trackEvents].reverse()[0]?.at ?? bundle.saves.georgia?.updatedAt ?? null;
  const used = Boolean(save || trackEvents.length || (course && course.currentDay > 1));
  const expectedDay = expectedCourseDay(firstSeen, now, "georgia");
  const pace = used ? progressPace(currentDay, expectedDay) : null;
  const lessons = save?.lessonsDone?.length ?? course?.lessonsCompleted?.length ?? 0;
  const checkpoints = save?.checkpointsDone ?? [];
  const exams: ExamScore[] = checkpoints.map((day) => ({
    kind: `d${day}`,
    score: null,
    passed: true,
    at: null,
    label: `Checkpoint day ${day}`,
  }));
  if (save?.inProgress?.checkpointScore) {
    exams.push({
      kind: "checkpoint",
      score: Number.parseInt(save.inProgress.checkpointScore, 10) || null,
      passed: true,
      at: save.inProgress.updatedAt,
      label: `In-progress checkpoint ${save.inProgress.checkpointScore}`,
    });
  }
  const clips: ConversationClip[] = conversationsFromEvents("georgia", trackEvents);
  if (save?.inProgress?.history?.length) {
    addClip(clips, {
      track: "georgia",
      scene: `day-${save.inProgress.day}`,
      npc: save.inProgress.phase,
      at: save.inProgress.updatedAt,
      turns: asTurns(save.inProgress.history),
      source: "in_progress",
    });
  }
  if (save?.inProgress?.reviewLines?.length) {
    addClip(clips, {
      track: "georgia",
      scene: `review-day-${save.inProgress.day}`,
      npc: "review",
      at: save.inProgress.updatedAt,
      turns: asTurns(save.inProgress.reviewLines),
      source: "in_progress",
    });
  }
  const vocabEntries = Object.values(bundle.georgiaVocab ?? {});
  const vocabMastered = vocabEntries.filter((row) => row.box >= 2).length || (save?.mastered?.length ?? 0);
  const avgTurns = clips.length ? Math.round(clips.reduce((sum, clip) => sum + clip.turns.length, 0) / clips.length) : 0;
  const avgChars = clips.length
    ? Math.round(clips.reduce((sum, clip) => sum + clip.turns.reduce((n, turn) => n + turn.text.length, 0), 0) / clips.length)
    : 0;
  const activeDays = usage.days.length ? usage.days : firstSeen ? [utcDay(firstSeen)] : [];
  const visits = Object.values(save?.visits ?? {}).reduce((sum, n) => sum + (typeof n === "number" && n > 1 ? n - 1 : 0), 0);
  return {
    track: "georgia",
    label: TRACK_META.georgia.label,
    language: TRACK_META.georgia.language,
    used,
    firstSeen,
    lastSeen,
    sessions: usage.sessions,
    minutes: usage.minutes,
    calendarDaysActive: new Set(activeDays).size,
    daysCompleted,
    currentDay,
    expectedDay,
    trackLength: 18,
    pace,
    paceDetail: used
      ? `Day ${currentDay} of 18 vs expected day ${expectedDay} (${pace} expectations)`
      : "No Georgian play yet",
    streak: course?.streak ?? consecutiveStreak(activeDays, utcDay(now)),
    bestStreak: course?.bestStreak ?? bestConsecutiveStreak(activeDays),
    dropOff: dropOffNote({ lastSeen, now, daysCompleted, trackLength: 18, used }),
    vocabMastered,
    vocabKnown: vocabEntries.length || (save?.phrases?.length ?? 0),
    skillAvg: null,
    expectedMastery: null,
    masteryPace: used ? progressPace(Math.max(lessons, daysCompleted), expectedDay) : null,
    masteryDetail: used
      ? `${lessons} lessons · ${checkpoints.length} checkpoints vs expected day ${expectedDay} (no 0–4 skill rubric)`
      : "No Georgian play yet",
    skills: [],
    exams,
    help: countKind(trackEvents, "help"),
    coach: countKind(trackEvents, "coach"),
    translate: countKind(trackEvents, "translate"),
    talks: countKind(trackEvents, "talk"),
    revisits: visits,
    conversationsCount: clips.length,
    avgTurns,
    avgConversationChars: avgChars,
    activity: activityByDay(trackEvents),
    conversations: clips.slice(-16).reverse(),
  };
}

function deutschTrack(bundle: UserLearningBundle, events: AnalyticsEvent[], now: string): TesterTrackReport {
  const save = parseDeutschSave(bundle.saves.deutsch?.save);
  const trackEvents = eventsFor("deutsch", events);
  const usage = sessionMinutes(trackEvents);
  const daysCompleted = save?.day ?? 0;
  const currentDay = Math.min(7, Math.max(1, daysCompleted + 1));
  const firstSeen = trackEvents[0]?.at ?? bundle.saves.deutsch?.updatedAt ?? null;
  const lastSeen = [...trackEvents].reverse()[0]?.at ?? bundle.saves.deutsch?.updatedAt ?? null;
  const used = Boolean(save || trackEvents.length);
  const expectedDay = expectedCourseDay(firstSeen, now, "deutsch");
  const pace = used ? progressPace(currentDay, expectedDay) : null;
  const exams: ExamScore[] = (save?.writings ?? []).map((row) => ({
    kind: `writing-${row.day}`,
    score: null,
    passed: row.scoreBand === "publish" || Boolean(row.judgement?.claimsSupported),
    at: null,
    label: `Day ${row.day} ${row.textsorte}${row.scoreBand ? ` · ${row.scoreBand}` : ""}`,
  }));
  const clips: ConversationClip[] = conversationsFromEvents("deutsch", trackEvents);
  if (save?.inProgress?.history?.length) {
    addClip(clips, {
      track: "deutsch",
      scene: save.inProgress.placeId ?? `day-${save.inProgress.day}`,
      npc: save.inProgress.personId ?? save.inProgress.phase,
      at: save.inProgress.updatedAt,
      turns: asTurns(save.inProgress.history),
      source: "in_progress",
    });
  }
  for (const thread of save?.smsThreads ?? []) {
    addClip(clips, {
      track: "deutsch",
      scene: "sms",
      npc: thread.titleDe || thread.personId || "SMS",
      at: lastSeen,
      turns: (thread.messages ?? []).map((msg) => ({
        who: msg.outbound ? "you" : msg.from || "them",
        text: msg.textDe,
      })),
      source: "sms",
    });
  }
  const avgTurns = clips.length ? Math.round(clips.reduce((sum, clip) => sum + clip.turns.length, 0) / clips.length) : 0;
  const avgChars = clips.length
    ? Math.round(clips.reduce((sum, clip) => sum + clip.turns.reduce((n, turn) => n + turn.text.length, 0), 0) / clips.length)
    : 0;
  const activeDays = usage.days.length ? usage.days : firstSeen ? [utcDay(firstSeen)] : [];
  return {
    track: "deutsch",
    label: TRACK_META.deutsch.label,
    language: TRACK_META.deutsch.language,
    used,
    firstSeen,
    lastSeen,
    sessions: usage.sessions,
    minutes: usage.minutes,
    calendarDaysActive: new Set(activeDays).size,
    daysCompleted,
    currentDay,
    expectedDay,
    trackLength: 7,
    pace,
    paceDetail: used
      ? `Day ${currentDay} of 7 vs expected day ${expectedDay} (${pace} expectations)`
      : "No Die Querschrift play yet",
    streak: consecutiveStreak(activeDays, utcDay(now)),
    bestStreak: bestConsecutiveStreak(activeDays),
    dropOff: dropOffNote({ lastSeen, now, daysCompleted, trackLength: 7, used }),
    vocabMastered: save?.phrases?.length ?? 0,
    vocabKnown: save?.phrases?.length ?? 0,
    skillAvg: null,
    expectedMastery: null,
    masteryPace: used ? pace : null,
    masteryDetail: used
      ? `${save?.phrases?.length ?? 0} phrases · ${save?.writings?.length ?? 0} desk pieces (no 0–4 skill rubric)`
      : "No Die Querschrift play yet",
    skills: [],
    exams,
    help: countKind(trackEvents, "help"),
    coach: countKind(trackEvents, "coach"),
    translate: countKind(trackEvents, "translate"),
    talks: countKind(trackEvents, "talk"),
    revisits: save?.tasksCompleted?.length ?? 0,
    conversationsCount: clips.length,
    avgTurns,
    avgConversationChars: avgChars,
    activity: activityByDay(trackEvents),
    conversations: clips.slice(-16).reverse(),
  };
}

export function summarizeTester(
  user: UserRecord,
  bundle: UserLearningBundle,
  now = new Date().toISOString(),
): TesterReport {
  const events = [...(bundle.analytics ?? [])].sort((a, b) => a.at.localeCompare(b.at));
  const tracks = [
    sejourTrack(bundle, events, now),
    stayTrack("espanol", bundle, events, now),
    stayTrack("aufenthalt", bundle, events, now),
    georgiaTrack(bundle, events, now),
    deutschTrack(bundle, events, now),
  ];
  const totalSessions = tracks.reduce((sum, row) => sum + row.sessions, 0);
  const totalMinutes = tracks.reduce((sum, row) => sum + row.minutes, 0);
  const activeDays = new Set(tracks.flatMap((row) => row.activity.map((day) => day.date)));
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      lastSeenAt: user.lastSeenAt,
    },
    tracks,
    totalSessions,
    totalMinutes,
    returning: activeDays.size >= 2,
    overallPace: overallPace(tracks.filter((row) => row.used)),
  };
}

function retentionShare(testers: TesterReport[], now: string): AnalyticsOverview["retention"] {
  let eligible = 0;
  let d1 = 0;
  let d3 = 0;
  let d7 = 0;
  for (const tester of testers) {
    const days = [
      ...new Set(tester.tracks.flatMap((track) => track.activity.map((row) => row.date).concat(track.firstSeen ? [utcDay(track.firstSeen)] : []))),
    ].sort();
    if (!days.length) continue;
    const first = days[0];
    const age = daysBetween(first, utcDay(now));
    if (age < 1) continue;
    eligible += 1;
    const set = new Set(days);
    if (set.has(utcDay(new Date(Date.parse(`${first}T00:00:00.000Z`) + 86_400_000).toISOString()))) d1 += 1;
    if (age >= 3 && days.some((day) => daysBetween(first, day) >= 3)) d3 += 1;
    if (age >= 7 && days.some((day) => daysBetween(first, day) >= 7)) d7 += 1;
  }
  const pct = (n: number) => (eligible ? Math.round((n / eligible) * 100) : 0);
  return { d1: pct(d1), d3: pct(d3), d7: pct(d7), eligible };
}

function trackRollup(testers: TesterReport[], track: TrackId, now: string): TrackRollup {
  const rows = testers.map((tester) => tester.tracks.find((row) => row.track === track)!).filter(Boolean);
  const used = rows.filter((row) => row.used);
  const weekAgo = Date.parse(now) - 7 * 86_400_000;
  return {
    track,
    label: TRACK_META[track].label,
    language: TRACK_META[track].language,
    testers: used.length,
    active7d: used.filter((row) => row.lastSeen && Date.parse(row.lastSeen) >= weekAgo).length,
    sessions: used.reduce((sum, row) => sum + row.sessions, 0),
    minutes: used.reduce((sum, row) => sum + row.minutes, 0),
    returning: testers.filter((tester) => {
      const row = tester.tracks.find((item) => item.track === track);
      return Boolean(row?.used && row.calendarDaysActive >= 2);
    }).length,
    pace: {
      below: used.filter((row) => row.pace === "below").length,
      on: used.filter((row) => row.pace === "on").length,
      above: used.filter((row) => row.pace === "above").length,
    },
  };
}

export function buildReportFromData(
  users: UserRecord[],
  bundles: Record<string, UserLearningBundle>,
  now = new Date().toISOString(),
): AnalyticsReport {
  const testers = users
    .filter((user) => user.role !== "admin")
    .map((user) => summarizeTester(user, bundles[user.id] ?? ({ analytics: [], saves: {}, vocab: {}, exams: [], interactions: [] } as unknown as UserLearningBundle), now))
    .sort((a, b) => b.user.lastSeenAt.localeCompare(a.user.lastSeenAt));
  const usedTesters = testers.filter((tester) => tester.tracks.some((row) => row.used) || tester.totalSessions > 0);
  const weekAgo = Date.parse(now) - 7 * 86_400_000;
  const pace = { below: 0, on: 0, above: 0 };
  for (const tester of testers) {
    for (const track of tester.tracks) {
      if (track.pace) pace[track.pace] += 1;
    }
  }
  const overview: AnalyticsOverview = {
    generatedAt: now,
    paceRule: PACE_RULE,
    testers: testers.length,
    active7d: testers.filter((tester) => Date.parse(tester.user.lastSeenAt) >= weekAgo).length,
    sessions: testers.reduce((sum, tester) => sum + tester.totalSessions, 0),
    minutes: testers.reduce((sum, tester) => sum + tester.totalMinutes, 0),
    returning: testers.filter((tester) => tester.returning).length,
    retention: retentionShare(usedTesters.length ? usedTesters : testers, now),
    pace,
    tracks: TRACKS.map((track) => trackRollup(testers, track, now)),
  };
  return { overview, testers, paceRule: PACE_RULE };
}

export async function buildAnalyticsReport(now = new Date().toISOString()): Promise<AnalyticsReport> {
  const { getUserBundle, readDatabase } = await import("@/lib/db");
  const db = await readDatabase();
  const users = Object.values(db.users ?? {});
  const bundles: Record<string, UserLearningBundle> = {};
  for (const user of users) {
    bundles[user.id] = await getUserBundle(user.id, user.timezone);
  }
  return buildReportFromData(users, bundles, now);
}
