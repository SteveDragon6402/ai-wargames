import type { GeorgiaDayPlan } from "./content/plan";
import type { GeorgiaPlaceId } from "./lib/save";

export interface GeorgiaCourseState {
  userId: string;
  startDate: string;
  timezone: string;
  currentDay: number; // 1..14
  streak: number;
  bestStreak: number;
  lastCompletedDate: string | null;
  unlockedPlaces: GeorgiaPlaceId[];
  lessonsCompleted: string[];
  dayPlans: Record<
    number,
    {
      plan: GeorgiaDayPlan;
      lessonDoneAt: string | null;
      scenarioDoneAt: string | null;
      vocabDoneAt: string | null;
      readingDoneAt: string | null;
      completedAt: string | null;
    }
  >;
  queuedDayVocabIds: string[];
}

export function createInitialGeorgiaCourseState(
  userId: string,
  timezone = "Europe/Tbilisi",
  startDate = new Date().toISOString().slice(0, 10),
): GeorgiaCourseState {
  return {
    userId,
    startDate,
    timezone,
    currentDay: 1,
    streak: 0,
    bestStreak: 0,
    lastCompletedDate: null,
    unlockedPlaces: ["airport"],
    lessonsCompleted: [],
    dayPlans: {},
    queuedDayVocabIds: [],
  };
}
