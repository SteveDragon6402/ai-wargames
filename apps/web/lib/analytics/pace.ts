import { TRACK_META, type TrackId } from "@/lib/tracks";
import type { PaceLabel } from "./types";

/** One course day per calendar day after first use, capped at the track length. */
export const PACE_RULE = `Expected pace (from the course design): one course day per calendar day after a tester’s first session on that track, capped at the track length — 28 days for Le Séjour, La Estancia, and Der Aufenthalt; 18 for Tourist Mode — Georgia; 7 for Die Querschrift. Above = 2 or more course days ahead of that calendar pace. On pace = within 1 day. Below = 2 or more days behind.

Mastery (French, Spanish, Rhine German): coach ratings on a 0–4 scale, where 2 is “broken but it works.” Expected average: 1.5 in week 1, 2.0 in week 2, 2.5 in week 3, 3.0 from week 4. Above = 0.4 or more above expected. On pace = within 0.4. Below = more than 0.4 below. Georgian and Die Querschrift have no 0–4 skill rubric, so we compare lessons or days completed to the same calendar pace.`;

export function utcDay(iso: string): string {
  if (!iso) return "";
  const stamp = Date.parse(iso);
  if (!Number.isFinite(stamp)) return iso.slice(0, 10);
  return new Date(stamp).toISOString().slice(0, 10);
}

export function daysBetween(fromDay: string, toDay: string): number {
  const a = Date.parse(`${fromDay}T00:00:00.000Z`);
  const b = Date.parse(`${toDay}T00:00:00.000Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.round((b - a) / 86_400_000);
}

export function expectedCourseDay(firstSeen: string | null, nowIso: string, track: TrackId): number {
  const max = TRACK_META[track]?.days ?? 28;
  if (!firstSeen) return 1;
  const elapsed = daysBetween(utcDay(firstSeen), utcDay(nowIso));
  return Math.max(1, Math.min(max, elapsed + 1));
}

export function progressPace(actualDay: number, expectedDay: number): PaceLabel {
  if (actualDay >= expectedDay + 2) return "above";
  if (actualDay >= expectedDay - 1) return "on";
  return "below";
}

/** Expected 0–4 skill average from calendar week of the course. */
export function expectedMastery(calendarDay: number): number {
  if (calendarDay <= 7) return 1.5;
  if (calendarDay <= 14) return 2.0;
  if (calendarDay <= 21) return 2.5;
  return 3.0;
}

export function masteryPace(actual: number, expected: number): PaceLabel {
  if (actual >= expected + 0.4) return "above";
  if (actual >= expected - 0.4) return "on";
  return "below";
}

export function mean(values: number[]): number | null {
  if (!values.length) return null;
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
}

export function consecutiveStreak(days: string[], today: string): number {
  const unique = [...new Set(days.map(utcDay).filter(Boolean))].sort();
  if (!unique.length) return 0;
  let streak = 0;
  let cursor = today;
  for (let i = unique.length - 1; i >= 0; i -= 1) {
    const day = unique[i];
    if (day === cursor) {
      streak += 1;
      cursor = utcDay(new Date(Date.parse(`${cursor}T00:00:00.000Z`) - 86_400_000).toISOString());
      continue;
    }
    if (day < cursor) break;
  }
  return streak;
}

export function bestConsecutiveStreak(days: string[]): number {
  const unique = [...new Set(days.map(utcDay).filter(Boolean))].sort();
  if (!unique.length) return 0;
  let best = 1;
  let run = 1;
  for (let i = 1; i < unique.length; i += 1) {
    if (daysBetween(unique[i - 1], unique[i]) === 1) {
      run += 1;
      if (run > best) best = run;
    } else {
      run = 1;
    }
  }
  return best;
}

export function paceLabelText(label: PaceLabel | null): string {
  if (label === "above") return "Above expectations";
  if (label === "below") return "Below expectations";
  if (label === "on") return "On pace";
  return "Not enough data";
}
