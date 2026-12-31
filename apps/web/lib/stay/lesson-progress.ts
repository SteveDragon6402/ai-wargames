import { persistStayLocal } from "./save";
import type { StayInProgress, StaySave, StayTrackId } from "./types";

/** Overlay lesson/shop indexes onto the latest save without dropping history. */
export function withLessonProgress(
  save: StaySave,
  patch: Partial<StayInProgress> & Pick<StayInProgress, "day" | "phase">,
): StaySave {
  const prev = save.inProgress;
  const inProgress: StayInProgress = {
    day: patch.day,
    phase: patch.phase,
    villagePhase: patch.villagePhase ?? prev?.villagePhase,
    placeId: patch.placeId !== undefined ? patch.placeId : (prev?.placeId ?? null),
    history: patch.history ?? prev?.history ?? [],
    updatedAt: new Date().toISOString(),
    cardIdx: patch.cardIdx ?? prev?.cardIdx,
    quizIdx: patch.quizIdx ?? prev?.quizIdx,
    vocabStage: patch.vocabStage ?? prev?.vocabStage,
    grammarStep: patch.grammarStep ?? prev?.grammarStep,
    grammarExIdx: patch.grammarExIdx ?? prev?.grammarExIdx,
    examAnswers: patch.examAnswers ?? prev?.examAnswers,
    examKind: patch.examKind ?? prev?.examKind,
    counter: patch.counter ?? prev?.counter,
    paidCents: patch.paidCents ?? prev?.paidCents,
  };
  return { ...save, inProgress };
}

export function postStayLessonSave(track: StayTrackId, save: StaySave, event: string) {
  persistStayLocal(track, save);
  void fetch("/api/save", {
    method: "POST",
    headers: { "content-type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ game: track, save, event }),
  }).catch(() => {});
}
