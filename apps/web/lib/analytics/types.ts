import type { TrackId } from "@/lib/tracks";
import { TRACKS } from "@/lib/tracks";

export const ANALYTICS_KINDS = [
  "session_start",
  "session_heartbeat",
  "session_end",
  "help",
  "coach",
  "translate",
  "talk",
  "save",
  "conversation",
] as const;

export type AnalyticsKind = (typeof ANALYTICS_KINDS)[number];

export const ANALYTICS_TRACKS = TRACKS;
export type AnalyticsTrackId = TrackId;

export const ANALYTICS_EVENT_CAP = 2000;

export interface AnalyticsEvent {
  id: string;
  at: string;
  kind: AnalyticsKind;
  track: AnalyticsTrackId;
  sessionId?: string;
  seconds?: number;
  scene?: string;
  npc?: string;
  details?: Record<string, unknown>;
}

export interface AnalyticsEventInput {
  kind: AnalyticsKind;
  track: AnalyticsTrackId;
  sessionId?: string;
  seconds?: number;
  scene?: string;
  npc?: string;
  details?: Record<string, unknown>;
}

export type PaceLabel = "below" | "on" | "above";

export interface ConversationTurn {
  who: string;
  text: string;
}

export interface ConversationClip {
  id: string;
  track: AnalyticsTrackId;
  scene: string;
  npc: string;
  at: string | null;
  turns: ConversationTurn[];
  source: "memory" | "in_progress" | "interaction" | "sms" | "snapshot";
}

export interface ExamScore {
  kind: string;
  score: number | null;
  passed: boolean | null;
  at: string | null;
  label: string;
}

export interface SkillRow {
  id: string;
  label: string;
  score: number;
}

export interface DayActivity {
  date: string;
  sessions: number;
  minutes: number;
}

export interface TesterTrackReport {
  track: AnalyticsTrackId;
  label: string;
  language: string;
  used: boolean;
  firstSeen: string | null;
  lastSeen: string | null;
  sessions: number;
  minutes: number;
  calendarDaysActive: number;
  daysCompleted: number;
  currentDay: number;
  expectedDay: number;
  trackLength: number;
  pace: PaceLabel | null;
  paceDetail: string;
  streak: number;
  bestStreak: number;
  dropOff: string | null;
  vocabMastered: number;
  vocabKnown: number;
  skillAvg: number | null;
  expectedMastery: number | null;
  masteryPace: PaceLabel | null;
  masteryDetail: string;
  skills: SkillRow[];
  exams: ExamScore[];
  help: number;
  coach: number;
  translate: number;
  talks: number;
  revisits: number;
  conversationsCount: number;
  avgTurns: number;
  avgConversationChars: number;
  activity: DayActivity[];
  conversations: ConversationClip[];
}

export interface TesterReport {
  user: {
    id: string;
    name: string;
    email: string;
    role: "student" | "admin";
    createdAt: string;
    lastSeenAt: string;
  };
  tracks: TesterTrackReport[];
  totalSessions: number;
  totalMinutes: number;
  returning: boolean;
  overallPace: PaceLabel | null;
}

export interface TrackRollup {
  track: AnalyticsTrackId;
  label: string;
  language: string;
  testers: number;
  active7d: number;
  sessions: number;
  minutes: number;
  returning: number;
  pace: { below: number; on: number; above: number };
}

export interface AnalyticsOverview {
  generatedAt: string;
  paceRule: string;
  testers: number;
  active7d: number;
  sessions: number;
  minutes: number;
  returning: number;
  retention: { d1: number; d3: number; d7: number; eligible: number };
  pace: { below: number; on: number; above: number };
  tracks: TrackRollup[];
}

export interface AnalyticsReport {
  overview: AnalyticsOverview;
  testers: TesterReport[];
  paceRule: string;
}

export function isAnalyticsKind(value: unknown): value is AnalyticsKind {
  return typeof value === "string" && (ANALYTICS_KINDS as readonly string[]).includes(value);
}

export function isAnalyticsTrackId(value: unknown): value is AnalyticsTrackId {
  return typeof value === "string" && (ANALYTICS_TRACKS as readonly string[]).includes(value);
}
