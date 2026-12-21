import assert from "node:assert/strict";
import { test } from "node:test";
import type { UserLearningBundle, UserRecord } from "@/lib/db";
import { emptyStaySave } from "@/lib/stay/save";
import { buildReportFromData } from "./summarize";

function user(id: string, name: string, lastSeenAt: string): UserRecord {
  return {
    id,
    email: `${id}@testers.local`,
    name,
    role: "student",
    timezone: "Europe/Paris",
    createdAt: "2026-12-01T00:00:00.000Z",
    lastSeenAt,
  };
}

test("summarize marks usage, pace, retention, engagement, and transcripts per tester", () => {
  const now = "2026-12-21T12:00:00.000Z";
  const anaSave = {
    ...emptyStaySave("espanol", "cafe"),
    day: 6,
    streak: 3,
    bestStreak: 3,
    memories: {
      carmen: [
        { who: "them", text: "Buenos días, ¿café?" },
        { who: "you", text: "Sí, un café con leche por favor." },
      ],
    },
    assessments: [{ scene: "cafe", day: 2, ratings: { intro: 3, food: 2, smalltalk: 2 } }],
    visits: { cafe: 3 },
    exams: [{ kind: "w1" as const, day: 7, scorePercent: 82, passed: true, at: "2026-12-20T10:00:00.000Z" }],
  };
  const bundles: Record<string, UserLearningBundle> = {
    ana: {
      saves: { espanol: { save: anaSave, updatedAt: "2026-12-21T10:00:00.000Z" } },
      course: {
        userId: "ana",
        startDate: "2026-12-18",
        timezone: "Europe/Paris",
        placementScore: null,
        placementStatus: "pending",
        skippedWeeks: 0,
        currentDay: 1,
        supportBand: "medium",
        streak: 0,
        bestStreak: 0,
        lastCompletedDate: null,
        unlockedPlaces: ["boulangerie"],
        unlockedEvents: [],
        lessonsCompleted: [],
        dayPlans: {},
        queuedDayVocabIds: [],
      },
      vocab: {},
      errors: [],
      teacherNotes: [],
      learnerFacts: {},
      exams: [],
      interactions: [],
      probeLog: [],
      analytics: [
        { id: "1", at: "2026-12-18T09:00:00.000Z", kind: "session_start", track: "espanol", sessionId: "s1" },
        { id: "2", at: "2026-12-18T09:10:00.000Z", kind: "session_heartbeat", track: "espanol", sessionId: "s1", seconds: 600 },
        { id: "3", at: "2026-12-19T09:00:00.000Z", kind: "session_start", track: "espanol", sessionId: "s2" },
        { id: "4", at: "2026-12-21T09:00:00.000Z", kind: "session_start", track: "espanol", sessionId: "s3" },
        { id: "5", at: "2026-12-21T09:05:00.000Z", kind: "help", track: "espanol" },
        { id: "6", at: "2026-12-21T09:06:00.000Z", kind: "talk", track: "espanol" },
        { id: "7", at: "2026-12-21T09:07:00.000Z", kind: "translate", track: "espanol" },
      ],
    } as UserLearningBundle,
    ben: {
      saves: {},
      course: {
        userId: "ben",
        startDate: "2026-12-21",
        timezone: "Europe/Paris",
        placementScore: null,
        placementStatus: "pending",
        skippedWeeks: 0,
        currentDay: 1,
        supportBand: "medium",
        streak: 0,
        bestStreak: 0,
        lastCompletedDate: null,
        unlockedPlaces: ["boulangerie"],
        unlockedEvents: [],
        lessonsCompleted: [],
        dayPlans: {},
        queuedDayVocabIds: [],
      },
      vocab: {},
      errors: [],
      teacherNotes: [],
      learnerFacts: {},
      exams: [],
      interactions: [],
      probeLog: [],
      analytics: [
        { id: "b1", at: "2026-12-21T11:00:00.000Z", kind: "session_start", track: "sejour", sessionId: "b" },
        { id: "b2", at: "2026-12-21T11:02:00.000Z", kind: "session_heartbeat", track: "sejour", sessionId: "b", seconds: 120 },
      ],
    } as UserLearningBundle,
  };

  const report = buildReportFromData(
    [user("ana", "Ana", "2026-12-21T10:00:00.000Z"), user("ben", "Ben", "2026-12-21T11:00:00.000Z")],
    bundles,
    now,
  );

  const ana = report.testers.find((row) => row.user.id === "ana")!;
  const spanish = ana.tracks.find((row) => row.track === "espanol")!;
  assert.equal(spanish.used, true);
  assert.equal(spanish.sessions, 3);
  assert.ok(spanish.minutes >= 10);
  assert.equal(spanish.daysCompleted, 6);
  assert.equal(spanish.pace, "above");
  assert.equal(spanish.help, 1);
  assert.equal(spanish.translate, 1);
  assert.equal(spanish.talks, 1);
  assert.equal(spanish.exams[0]?.score, 82);
  assert.ok(spanish.conversations.some((clip) => clip.turns.some((turn) => turn.text.includes("café con leche"))));
  assert.equal(ana.returning, true);

  const ben = report.testers.find((row) => row.user.id === "ben")!;
  const french = ben.tracks.find((row) => row.track === "sejour")!;
  assert.equal(french.used, true);
  assert.equal(french.pace, "on");

  const esRollup = report.overview.tracks.find((row) => row.track === "espanol")!;
  assert.equal(esRollup.testers, 1);
  assert.equal(esRollup.pace.above, 1);
  assert.match(report.paceRule, /one course day per calendar day/);
});
