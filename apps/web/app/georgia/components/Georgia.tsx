"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getGeorgiaDayFlow } from "../content/flow";
import { isRecallDay, planSceneIds } from "../content/plan";
import { lessonById } from "../content/lessons";
import { readingById } from "../content/readings";
import { scenesForDay } from "../content/scenes";
import { vocabForDay } from "../content/vocab";
import { useGeorgia } from "../hooks/useGeorgia";
import {
  afterReviewForSceneEnd,
  continueLabelForAfterReview,
  mergeReviewPhrases,
  type GeorgiaAfterReview,
} from "../lib/after-review";
import { isCheckpointDay } from "../lib/checkpoints";
import {
  GEORGIA_MAX_DAY,
  type GeorgiaInProgress,
  type GeorgiaResumePhase,
  type GeorgiaSavedMiss,
  type GeorgiaSavedReviewLine,
  type GeorgiaSavedTurn,
} from "../lib/save";
import { canSkipDay1 } from "../lib/skip-day1";
import {
  canSkipDay1Lesson,
  isDay1SkippableStep,
  type Day1SkippableStep,
} from "../lib/skip-day1-lesson";
import { taughtLatinForDay } from "../lib/spoken";
import type { GeorgiaTalkTurn } from "../lib/voice";
import { requiredGoals } from "../lib/goals";
import { Checkpoint } from "./Checkpoint";
import { DayClose } from "./DayClose";
import { GeorgiaPractice } from "./GeorgiaPractice";
import { LessonStage } from "./LessonStage";
import { ReadingPanel } from "./ReadingPanel";
import { Review, type GeorgiaReviewLine } from "./Review";
import { Phrasebook } from "./Phrasebook";
import { Roleplay, type RoleplayMiss } from "./Roleplay";
import { ScriptSignsStage } from "./ScriptSignsStage";
import { SelectionMenu } from "./SelectionMenu";
import { Day1Menu, SkipDay1Button, SkipDay1LessonButton } from "./SkipDay1Controls";
import { TransitionScreen } from "./TransitionScreen";
import { Tutorial } from "./Tutorial";
import { VocabIntro } from "./VocabIntro";

type Phase = "hub" | GeorgiaResumePhase;

function toTalkTurns(history: GeorgiaSavedTurn[]): GeorgiaTalkTurn[] {
  return history.map((turn) => ({
    who: turn.who,
    text: turn.text,
    pointed: turn.pointed,
    gesture: turn.gesture,
  }));
}

function toSavedTurns(history: GeorgiaTalkTurn[]): GeorgiaSavedTurn[] {
  return history.map((turn) => ({
    who: turn.who,
    text: turn.text,
    pointed: turn.pointed,
    gesture: turn.gesture,
  }));
}

export function Georgia() {
  const stay = useGeorgia();
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const day = activeDay ?? stay.currentDay;
  const flow = useMemo(() => getGeorgiaDayFlow(day), [day]);
  const plan = flow.plan;
  const lesson = lessonById(plan.lessonId);
  const reading = readingById(plan.readingId);
  const dayScenes = useMemo(() => scenesForDay(day), [day]);
  const dayVocab = useMemo(() => vocabForDay(day), [day]);
  const recall = isRecallDay(day);

  const [phase, setPhase] = useState<Phase>("hub");
  const [sceneIndex, setSceneIndex] = useState(0);
  const [afterReview, setAfterReview] = useState<GeorgiaAfterReview>("flashcards");
  const [misses, setMisses] = useState<RoleplayMiss[]>([]);
  const [goalsDone, setGoalsDone] = useState<string[]>([]);
  const [reviewLines, setReviewLines] = useState<GeorgiaReviewLine[]>([]);
  const [reviewPhrases, setReviewPhrases] = useState<{ latin: string; en: string; ka?: string }[]>([]);
  const [checkpointScore, setCheckpointScore] = useState<string | null>(null);
  const [phrasebookOpen, setPhrasebookOpen] = useState(false);
  const [dayMenuOpen, setDayMenuOpen] = useState(false);
  const [roleplayHistory, setRoleplayHistory] = useState<GeorgiaTalkTurn[]>([]);
  const [roleplayGoalsDone, setRoleplayGoalsDone] = useState<string[]>([]);
  const [roleplayPhrases, setRoleplayPhrases] = useState<{ ka: string; latin: string; en: string }[]>([]);
  const [resumeReady, setResumeReady] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);
  const resumedOnce = useRef(false);
  const offerSkipDay1 = canSkipDay1(stay.save, activeDay);
  const offerSkipLesson = day === 1 && canSkipDay1Lesson(stay.save, activeDay, phase);
  const skipLessonStep: Day1SkippableStep | null =
    offerSkipLesson && isDay1SkippableStep(phase) ? phase : null;

  const scene = dayScenes[Math.min(sceneIndex, dayScenes.length - 1)] ?? dayScenes[0]!;
  const knownLatin = useMemo(() => taughtLatinForDay(day, scene), [day, scene]);
  const dualDay = dayScenes.length > 1;

  // Auto-resume mid-day position from cloud/local save once loaded.
  useEffect(() => {
    if (!stay.loaded || resumedOnce.current) return;
    resumedOnce.current = true;
    const snap = stay.save.inProgress;
    if (snap && snap.phase) {
      setActiveDay(snap.day);
      setSceneIndex(Math.max(0, snap.sceneIndex));
      setAfterReview(snap.afterReview);
      setMisses(snap.misses as RoleplayMiss[]);
      setGoalsDone(snap.goalsDone);
      setReviewLines(snap.reviewLines as GeorgiaReviewLine[]);
      setReviewPhrases(snap.reviewPhrases);
      setCheckpointScore(snap.checkpointScore ?? null);
      setRoleplayHistory(toTalkTurns(snap.history));
      setRoleplayGoalsDone(snap.roleplayGoalsDone);
      setRoleplayPhrases(snap.roleplayPhrases);
      if (typeof snap.tutorialStep === "number") setTutorialStep(snap.tutorialStep);
      setPhase(snap.phase);
    }
    setResumeReady(true);
  }, [stay.loaded, stay.save.inProgress]);

  function addFromSelection(latin: string, en: string, ka?: string) {
    return stay.addOwnPhrase({ latin, en, ka, source: "highlight" });
  }

  function snapshotFor(
    nextPhase: GeorgiaResumePhase,
    overrides: Partial<{
      day: number;
      sceneIndex: number;
      afterReview: GeorgiaAfterReview;
      history: GeorgiaTalkTurn[];
      roleplayGoalsDone: string[];
      roleplayPhrases: { ka: string; latin: string; en: string }[];
      goalsDone: string[];
      misses: RoleplayMiss[];
      reviewLines: GeorgiaReviewLine[];
      reviewPhrases: { latin: string; en: string; ka?: string }[];
      checkpointScore: string | null;
      tutorialStep: number;
    }> = {},
  ): Omit<GeorgiaInProgress, "updatedAt"> {
    return {
      day: overrides.day ?? (activeDay ?? stay.currentDay),
      phase: nextPhase,
      tutorialStep: overrides.tutorialStep ?? tutorialStep,
      sceneIndex: overrides.sceneIndex ?? sceneIndex,
      afterReview: overrides.afterReview ?? afterReview,
      history: toSavedTurns(overrides.history ?? roleplayHistory),
      roleplayGoalsDone: overrides.roleplayGoalsDone ?? roleplayGoalsDone,
      roleplayPhrases: overrides.roleplayPhrases ?? roleplayPhrases,
      goalsDone: overrides.goalsDone ?? goalsDone,
      misses: (overrides.misses ?? misses) as GeorgiaSavedMiss[],
      reviewLines: (overrides.reviewLines ?? reviewLines) as GeorgiaSavedReviewLine[],
      reviewPhrases: overrides.reviewPhrases ?? reviewPhrases,
      checkpointScore: overrides.checkpointScore ?? checkpointScore,
    };
  }

  function persistPhase(
    nextPhase: GeorgiaResumePhase,
    overrides?: Parameters<typeof snapshotFor>[1],
    event?: string,
  ) {
    void stay.saveInProgress(snapshotFor(nextPhase, overrides), event);
  }

  function goPhase(nextPhase: GeorgiaResumePhase, overrides?: Parameters<typeof snapshotFor>[1]) {
    if (overrides?.day != null) setActiveDay(overrides.day);
    if (overrides?.sceneIndex != null) setSceneIndex(overrides.sceneIndex);
    if (overrides?.afterReview != null) setAfterReview(overrides.afterReview);
    if (overrides?.misses != null) setMisses(overrides.misses);
    if (overrides?.goalsDone != null) setGoalsDone(overrides.goalsDone);
    if (overrides?.reviewLines != null) setReviewLines(overrides.reviewLines);
    if (overrides?.reviewPhrases != null) setReviewPhrases(overrides.reviewPhrases);
    if (overrides?.checkpointScore !== undefined) setCheckpointScore(overrides.checkpointScore);
    if (overrides?.history != null) setRoleplayHistory(overrides.history);
    if (overrides?.roleplayGoalsDone != null) setRoleplayGoalsDone(overrides.roleplayGoalsDone);
    if (overrides?.roleplayPhrases != null) setRoleplayPhrases(overrides.roleplayPhrases);
    setPhase(nextPhase);
    persistPhase(nextPhase, overrides);
  }

  function clearRoleplayBuffers() {
    setRoleplayHistory([]);
    setRoleplayGoalsDone([]);
    setRoleplayPhrases([]);
  }

  function startDay(target: number, opts?: { fresh?: boolean }) {
    const fresh = opts?.fresh ?? true;
    setActiveDay(target);
    setSceneIndex(0);
    setAfterReview("flashcards");
    setMisses([]);
    setGoalsDone([]);
    setReviewLines([]);
    setReviewPhrases([]);
    setCheckpointScore(null);
    clearRoleplayBuffers();
    if (!stay.save.tutorialDone && target === 1) {
      goPhase("tutorial", {
        day: target,
        sceneIndex: 0,
        afterReview: "flashcards",
        history: [],
        roleplayGoalsDone: [],
        roleplayPhrases: [],
        goalsDone: [],
        misses: [],
        reviewLines: [],
        reviewPhrases: [],
        checkpointScore: null,
      });
    } else {
      goPhase("open", {
        day: target,
        sceneIndex: 0,
        afterReview: "flashcards",
        history: [],
        roleplayGoalsDone: [],
        roleplayPhrases: [],
        goalsDone: [],
        misses: [],
        reviewLines: [],
        reviewPhrases: [],
        checkpointScore: null,
      });
    }
    if (fresh) {
      // goPhase already persisted
    }
  }

  function returnToHub() {
    setActiveDay(null);
    setSceneIndex(0);
    setAfterReview("flashcards");
    setMisses([]);
    setGoalsDone([]);
    setReviewLines([]);
    setReviewPhrases([]);
    setCheckpointScore(null);
    clearRoleplayBuffers();
    setDayMenuOpen(false);
    setPhase("hub");
    void stay.clearInProgress();
  }

  /** Persist Day 1 as skipped/complete, then open Day 2. */
  async function handleSkipDay1() {
    await stay.skipDay1();
    setDayMenuOpen(false);
    setPhrasebookOpen(false);
    setMisses([]);
    setGoalsDone([]);
    setReviewLines([]);
    setReviewPhrases([]);
    setCheckpointScore(null);
    clearRoleplayBuffers();
    startDay(2);
  }

  /** Skip one Day 1 unit — persist credit + resume point, then advance UI. */
  async function handleSkipDay1Lesson(step: Day1SkippableStep) {
    const result = await stay.skipDay1Lesson(step);
    setDayMenuOpen(false);
    if (result.kind === "complete") {
      setMisses([]);
      setGoalsDone([]);
      setReviewLines([]);
      setReviewPhrases([]);
      setCheckpointScore(null);
      clearRoleplayBuffers();
      setActiveDay(1);
      setPhase("close");
      return;
    }
    const o = result.overrides;
    if (o?.reviewLines) setReviewLines(o.reviewLines as GeorgiaReviewLine[]);
    if (o?.afterReview) setAfterReview(o.afterReview);
    if (o?.history) setRoleplayHistory(toTalkTurns(o.history));
    if (o?.roleplayGoalsDone) setRoleplayGoalsDone(o.roleplayGoalsDone);
    if (o?.roleplayPhrases) setRoleplayPhrases(o.roleplayPhrases);
    // Carry any aims already hit when skipping mid-conversation into day goal summary.
    const snapGoals = result.save.inProgress?.goalsDone;
    if (snapGoals?.length) setGoalsDone(snapGoals);
    if (
      result.nextPhase === "roleplay" ||
      result.nextPhase === "flashcards" ||
      result.nextPhase === "lesson" ||
      result.nextPhase === "open" ||
      result.nextPhase === "reading"
    ) {
      clearRoleplayBuffers();
    }
    setActiveDay(1);
    setPhase(result.nextPhase);
  }

  const skipLessonButton = (className?: string) =>
    skipLessonStep ? (
      <SkipDay1LessonButton
        step={skipLessonStep}
        onSkip={() => handleSkipDay1Lesson(skipLessonStep)}
        className={
          className ?? "ga-button mt-3 w-full text-[14px] font-semibold text-[#3d6b5a]"
        }
      />
    ) : null;

  function reviewContinue() {
    if (afterReview === "script") {
      clearRoleplayBuffers();
      goPhase("script", { history: [], roleplayGoalsDone: [], roleplayPhrases: [] });
      return;
    }
    if (afterReview === "roleplayB") {
      const nextIndex = Math.min(sceneIndex + 1, Math.max(0, dayScenes.length - 1));
      clearRoleplayBuffers();
      goPhase("roleplay", {
        sceneIndex: nextIndex,
        history: [],
        roleplayGoalsDone: [],
        roleplayPhrases: [],
      });
      return;
    }
    clearRoleplayBuffers();
    goPhase("flashcards", { history: [], roleplayGoalsDone: [], roleplayPhrases: [] });
  }

  function afterOpen() {
    goPhase(recall ? "vocab" : "lesson");
  }

  function afterLessonOrVocab() {
    clearRoleplayBuffers();
    goPhase("roleplay", { history: [], roleplayGoalsDone: [], roleplayPhrases: [] });
  }

  function finishReadingAndMaybeCheckpoint() {
    void stay
      .completeDay(day, {
        scenariosDone: planSceneIds(plan),
        lessonsDone: recall ? [] : [plan.lessonId],
        readingsDone: reading ? [plan.readingId] : [],
        gaps: misses.map((m) => ({ id: m.id, note: m.note })),
        drill: misses.map((m) => ({ ka: m.ka, latin: m.latin, en: m.en })),
      })
      .then(() => {
        if (isCheckpointDay(day) && !(stay.save.checkpointsDone ?? []).includes(day)) {
          goPhase("checkpoint", {
            history: [],
            roleplayGoalsDone: [],
            roleplayPhrases: [],
            reviewLines: [],
          });
        } else {
          goPhase("close", {
            history: [],
            roleplayGoalsDone: [],
            roleplayPhrases: [],
            reviewLines: [],
          });
        }
      });
  }

  function turnsToReviewLines(history: GeorgiaTalkTurn[]): GeorgiaReviewLine[] {
    return history.map((turn) => ({
      role: turn.who === "you" ? "you" : "them",
      text: turn.text,
      pointed: turn.pointed,
    }));
  }

  const allRequired = dayScenes.flatMap((s) =>
    requiredGoals(s.goals).map((g) => ({ ...g, id: `${s.id}:${g.id}` })),
  );
  const requiredHit = allRequired.filter((g) => goalsDone.includes(g.id)).length;
  const goalSummary =
    allRequired.length > 0
      ? requiredHit >= allRequired.length
        ? `Hit ${requiredHit}/${allRequired.length} aims — nice work.`
        : `Hit ${requiredHit}/${allRequired.length} aims — flashcards will catch the rest.`
      : undefined;

  const practiceExtra =
    misses.length > 0
      ? misses.map((m) => ({ id: m.id, ka: m.ka, latin: m.latin, en: m.en }))
      : reviewPhrases.length > 0
        ? reviewPhrases.slice(0, 4).map((p, i) => ({
            id: `review-${i}-${p.latin}`,
            ka: p.ka ?? "",
            latin: p.latin,
            en: p.en,
          }))
        : day >= 16
          ? vocabForDay(1)
              .filter((v) => v.core)
              .slice(0, 3)
              .map((v) => ({ id: v.id, ka: v.ka, latin: v.latin, en: v.en }))
          : [];

  const pending = stay.save.inProgress;
  const canContinue = Boolean(pending && pending.phase && pending.phase !== "close");

  if (!stay.loaded || !resumeReady) {
    return (
      <main className="flex min-h-dvh items-center justify-center text-[#1c2a24]">
        <p className="ga-display text-2xl">Landing in Georgia…</p>
      </main>
    );
  }

  if (phase === "close") {
    return (
      <DayClose
        day={day}
        streak={Math.max(1, stay.save.day)}
        note={checkpointScore ? `${flow.closeNote} ${checkpointScore}` : flow.closeNote}
        nextHint={flow.nextDayHint}
        goalSummary={goalSummary}
        onAgain={() => startDay(day)}
        onHub={returnToHub}
        onContinue={day < GEORGIA_MAX_DAY ? () => startDay(day + 1) : undefined}
      />
    );
  }

  if (phase === "tutorial") {
    return (
      <main className="px-3 py-6 text-[#1c2a24] sm:px-4 sm:py-8">
        <div className="mx-auto w-full max-w-xl">
          <div className="mb-4 flex justify-end">
            <button
              type="button"
              className="inline-flex min-h-11 items-center text-[13px] font-semibold text-[#3d6b5a] underline"
              onClick={() => setDayMenuOpen(true)}
            >
              Menu
            </button>
          </div>
          <Tutorial
            initialStep={tutorialStep}
            onStep={(s) => {
              setTutorialStep(s);
              persistPhase("tutorial", { tutorialStep: s }, "georgia_tutorial");
            }}
            onDone={() => {
              void stay.markTutorialDone().then(() => goPhase("open"));
            }}
          />
          {skipLessonButton("ga-button mt-4 w-full text-[14px] font-semibold text-[#3d6b5a]")}
          {offerSkipDay1 ? (
            <SkipDay1Button
              onSkip={handleSkipDay1}
              className="ga-button mt-3 w-full text-[14px] font-semibold text-[#3d6b5a]"
            />
          ) : null}
        </div>
        <SelectionMenu phrases={stay.save.phrases} onAdd={addFromSelection} />
        <Day1Menu
          open={dayMenuOpen}
          onClose={() => setDayMenuOpen(false)}
          phraseCount={stay.save.phrases.length}
          onOpenPhrasebook={() => setPhrasebookOpen(true)}
          onHub={returnToHub}
          onSkip={handleSkipDay1}
          showSkip={offerSkipDay1}
        />
        {phrasebookOpen ? (
          <Phrasebook
            phrases={stay.save.phrases}
            onClose={() => setPhrasebookOpen(false)}
            onAdd={(latin, en, ka) => stay.addOwnPhrase({ latin, en, ka, source: "you" })}
          />
        ) : null}
      </main>
    );
  }

  if (phase === "open") {
    return (
      <>
        <TransitionScreen
          eyebrow={flow.open.eyebrow}
          title={flow.open.title}
          body={flow.open.body}
          cta={flow.open.cta}
          onContinue={afterOpen}
          footer={
            day === 1 ? (
              <div className="flex flex-col gap-3">
                {skipLessonStep ? (
                  <SkipDay1LessonButton
                    step={skipLessonStep}
                    onSkip={() => handleSkipDay1Lesson(skipLessonStep)}
                    className="min-h-11 w-full text-[15px] font-semibold text-[#8fbfa8] underline"
                  />
                ) : null}
                {offerSkipDay1 ? (
                  <SkipDay1Button
                    onSkip={handleSkipDay1}
                    className="min-h-11 w-full text-[15px] font-semibold text-[#8fbfa8] underline"
                  />
                ) : null}
              </div>
            ) : null
          }
        />
        {offerSkipDay1 && day === 1 ? (
          <button
            type="button"
            className="fixed right-3 top-3 z-50 inline-flex min-h-11 items-center rounded-lg bg-[#14241c]/70 px-3 text-[13px] font-semibold text-[#e8f3ec] underline sm:right-6 sm:top-5"
            onClick={() => setDayMenuOpen(true)}
          >
            Menu
          </button>
        ) : null}
        <Day1Menu
          open={dayMenuOpen}
          onClose={() => setDayMenuOpen(false)}
          phraseCount={stay.save.phrases.length}
          onOpenPhrasebook={() => setPhrasebookOpen(true)}
          onHub={returnToHub}
          onSkip={handleSkipDay1}
          showSkip={offerSkipDay1 && day === 1}
        />
        {phrasebookOpen ? (
          <Phrasebook
            phrases={stay.save.phrases}
            onClose={() => setPhrasebookOpen(false)}
            onAdd={(latin, en, ka) => stay.addOwnPhrase({ latin, en, ka, source: "you" })}
          />
        ) : null}
      </>
    );
  }

  if (phase === "bridge" && plan.bridgeBeforeB) {
    return (
      <TransitionScreen
        eyebrow={plan.bridgeBeforeB.eyebrow}
        title={plan.bridgeBeforeB.title}
        body={plan.bridgeBeforeB.body}
        cta={plan.bridgeBeforeB.cta}
        onContinue={() => {
          clearRoleplayBuffers();
          goPhase("roleplay", { history: [], roleplayGoalsDone: [], roleplayPhrases: [] });
        }}
      />
    );
  }

  if (phase === "checkpoint") {
    return (
      <main className="px-3 py-6 text-[#1c2a24] sm:px-4 sm:py-8">
        <div className="mx-auto w-full max-w-xl">
          <Checkpoint
            day={day}
            onDone={(score) => {
              const note = `Checkpoint ${score.correct}/${score.total}.`;
              setCheckpointScore(note);
              void stay.markCheckpointDone(day).then(() =>
                goPhase("close", {
                  checkpointScore: note,
                  history: [],
                  roleplayGoalsDone: [],
                  roleplayPhrases: [],
                }),
              );
            }}
          />
        </div>
        <SelectionMenu phrases={stay.save.phrases} onAdd={addFromSelection} />
        {phrasebookOpen ? (
          <Phrasebook
            phrases={stay.save.phrases}
            onClose={() => setPhrasebookOpen(false)}
            onAdd={(latin, en, ka) => stay.addOwnPhrase({ latin, en, ka, source: "you" })}
          />
        ) : null}
      </main>
    );
  }

  const roleplayActive = phase === "roleplay";

  return (
    <main
      className={
        roleplayActive
          ? "ga-roleplay-shell px-3 pt-3 text-[#1c2a24] sm:px-4 sm:pt-4"
          : "px-3 py-6 text-[#1c2a24] sm:px-4 sm:py-8"
      }
    >
      <div className={roleplayActive ? "ga-roleplay-frame mx-auto w-full max-w-xl" : "mx-auto w-full max-w-xl"}>
        <header
          className={
            roleplayActive
              ? "mb-2 flex shrink-0 flex-wrap items-end justify-between gap-2"
              : "mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-6"
          }
        >
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3d6b5a]">Tourist Mode — Georgia</p>
            <h1 className={`ga-display mt-1 text-[#1c2a24] ${roleplayActive ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl"}`}>
              {plan.title}
            </h1>
          </div>
          <div className="text-right">
            <p className="text-sm tabular-nums text-[#5a7368]">
              Day {day} / {GEORGIA_MAX_DAY}
            </p>
            <div className="mt-1 flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
              {offerSkipDay1 && (phase === "hub" || day === 1) ? (
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center text-[13px] font-semibold text-[#3d6b5a] underline"
                  onClick={() => setDayMenuOpen(true)}
                >
                  Menu
                </button>
              ) : null}
              <button
                type="button"
                className="inline-flex min-h-11 items-center text-[13px] font-semibold text-[#3d6b5a] underline"
                onClick={() => setPhrasebookOpen(true)}
              >
                Phrasebook ({stay.save.phrases.length})
              </button>
            </div>
          </div>
        </header>

        {phase === "hub" ? (
          <section className="ga-sheet rounded-xl p-5">
            <p className="text-[15px] leading-relaxed text-[#31443b]">
              {getGeorgiaDayFlow(stay.currentDay).plan.focusNote} About{" "}
              {stay.currentDay === 1 ? "10–15" : "15–20"} minutes: short lesson →
              {stay.currentDay === 1
                ? " one conversation → review → flashcards"
                : " conversation A → review → signs → conversation B → review → flashcards"}
              {isRecallDay(stay.currentDay) ? " · reinforce remix" : ""}.
            </p>
            <p className="mt-3 text-[13px] text-[#5a7368]">
              Progress: {stay.save.day} / {GEORGIA_MAX_DAY} days complete
              {stay.save.day > 0 ? ` · streak ${stay.save.day}` : ""}
              {(stay.save.checkpointsDone ?? []).length
                ? ` · checkpoints ${(stay.save.checkpointsDone ?? []).join(", ")}`
                : ""}
              .
            </p>
            {canContinue && pending ? (
              <button
                type="button"
                className="ga-button ga-button-primary mt-6 w-full px-5 py-4 text-lg"
                onClick={() => {
                  setActiveDay(pending.day);
                  setSceneIndex(pending.sceneIndex);
                  setAfterReview(pending.afterReview);
                  setMisses(pending.misses as RoleplayMiss[]);
                  setGoalsDone(pending.goalsDone);
                  setReviewLines(pending.reviewLines as GeorgiaReviewLine[]);
                  setReviewPhrases(pending.reviewPhrases);
                  setCheckpointScore(pending.checkpointScore ?? null);
                  setRoleplayHistory(toTalkTurns(pending.history));
                  setRoleplayGoalsDone(pending.roleplayGoalsDone);
                  setRoleplayPhrases(pending.roleplayPhrases);
                  setPhase(pending.phase);
                }}
              >
                Continue Day {pending.day} →
              </button>
            ) : (
              <button
                type="button"
                className="ga-button ga-button-primary mt-6 w-full px-5 py-4 text-lg"
                onClick={() => startDay(stay.currentDay)}
              >
                {stay.save.day >= GEORGIA_MAX_DAY
                  ? `Replay Day ${GEORGIA_MAX_DAY} →`
                  : !stay.save.tutorialDone && stay.currentDay === 1
                    ? "Start tutorial →"
                    : `Start Day ${stay.currentDay} →`}
              </button>
            )}
            {offerSkipDay1 && stay.currentDay === 1 ? (
              <SkipDay1Button
                onSkip={handleSkipDay1}
                className="ga-button mt-3 w-full font-semibold text-[#3d6b5a]"
              />
            ) : null}
            {canContinue && pending ? (
              <button
                type="button"
                className="ga-button mt-3 w-full"
                onClick={() => startDay(pending.day)}
              >
                Restart Day {pending.day} from the beginning
              </button>
            ) : null}
            <button
              type="button"
              className="ga-button mt-3 w-full"
              onClick={() => setPhrasebookOpen(true)}
            >
              Phrasebook ({stay.save.phrases.length})
            </button>
            {stay.save.day >= 1 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {Array.from({ length: Math.min(GEORGIA_MAX_DAY, stay.save.day + 1) }, (_, i) => i + 1).map((d) => (
                  <button
                    key={d}
                    type="button"
                    className="rounded-lg border border-[#1c2a24]/20 bg-white px-2.5 py-1.5 text-[13px] font-semibold text-[#31443b]"
                    onClick={() => startDay(d)}
                  >
                    Day {d}
                    {isCheckpointDay(d) ? " ★" : ""}
                  </button>
                ))}
              </div>
            ) : null}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <a href="/home" className="inline-flex min-h-11 items-center text-[14px] font-semibold text-[#3d6b5a] underline">
                Back to games
              </a>
              {stay.save.day >= 1 || stay.save.inProgress ? (
                <button
                  type="button"
                  className="text-[13px] font-semibold text-[#5a7368] underline"
                  onClick={() => {
                    if (
                      !window.confirm(
                        "Start over from Day 1? This clears Georgia progress on this device (and your cloud save if signed in).",
                      )
                    ) {
                      return;
                    }
                    void stay.resetLocal().then(() => {
                      setActiveDay(null);
                      setSceneIndex(0);
                      setAfterReview("flashcards");
                      setMisses([]);
                      setGoalsDone([]);
                      setReviewLines([]);
                      setReviewPhrases([]);
                      clearRoleplayBuffers();
                      setPhase("hub");
                    });
                  }}
                >
                  Start over
                </button>
              ) : null}
            </div>
          </section>
        ) : null}

        {phase === "vocab" ? (
          <VocabIntro
            day={day}
            items={dayVocab.filter((v) => v.core).slice(0, 6)}
            onDone={afterLessonOrVocab}
            doneLabel={dualDay ? "Enter scene 1 →" : "Enter the scene →"}
          />
        ) : null}

        {phase === "lesson" && lesson ? (
          <>
            <LessonStage lesson={lesson} sceneAim={plan.focusNote} onDone={afterLessonOrVocab} />
            {skipLessonButton()}
          </>
        ) : null}

        {phase === "lesson" && !lesson ? (
          <section className="rounded-2xl border border-[#1c2a24]/15 bg-white/80 p-5">
            <p>Lesson missing for {plan.lessonId}.</p>
            <button type="button" className="mt-4 rounded-xl bg-[#1c2a24] px-4 py-2 font-bold text-white" onClick={afterLessonOrVocab}>
              Continue
            </button>
            {skipLessonButton()}
          </section>
        ) : null}

        {phase === "roleplay" ? (
          <div className="flex min-h-0 flex-1 flex-col">
          {dualDay ? (
            <p className="mb-2 shrink-0 text-xs font-semibold uppercase tracking-[0.18em] text-[#3d6b5a]">
              Conversation {sceneIndex + 1} of {dayScenes.length} · {scene.title}
            </p>
          ) : null}
          <Roleplay
            key={`${day}-${scene.id}-${sceneIndex}-${roleplayHistory.length > 0 ? "resume" : "fresh"}`}
            scene={scene}
            day={day}
            placeVisits={stay.save.visits[scene.place] ?? 0}
            listeningMode={stay.save.listeningMode ?? "auto"}
            knownLatin={knownLatin}
            initialHistory={roleplayHistory}
            initialGoalsDone={roleplayGoalsDone}
            initialPhrases={roleplayPhrases}
            onProgress={(snap) => {
              setRoleplayHistory(snap.history);
              setRoleplayGoalsDone(snap.goalsDone);
              setRoleplayPhrases(snap.phrases);
              persistPhase(
                "roleplay",
                {
                  history: snap.history,
                  roleplayGoalsDone: snap.goalsDone,
                  roleplayPhrases: snap.phrases,
                },
                "georgia_turn",
              );
            }}
            onDone={(result) => {
              const scopedGoals = result.goalsDone.map((id) => `${scene.id}:${id}`);
              // Misses accumulate across A+B; review lines are per-scene only (T2/T3).
              const nextMisses = [...misses, ...result.misses];
              const nextGoals = Array.from(new Set([...goalsDone, ...scopedGoals]));
              const nextReviewLines = turnsToReviewLines(result.history);
              setMisses(nextMisses);
              setGoalsDone(nextGoals);
              setReviewLines(nextReviewLines);
              setRoleplayHistory(result.history);
              setRoleplayGoalsDone(result.goalsDone);
              setRoleplayPhrases(result.phrases);
              if (result.phrases.length) {
                void stay.mergePhrases(result.phrases, "roleplay");
              }
              const nextAfter = afterReviewForSceneEnd({
                sceneIndex,
                sceneCount: dayScenes.length,
                hasScript: Boolean(plan.scriptLessonId),
              });
              setAfterReview(nextAfter);
              // Always Review/Coach after every roleplay — never A → script skip (T1).
              goPhase("review", {
                afterReview: nextAfter,
                misses: nextMisses,
                goalsDone: nextGoals,
                reviewLines: nextReviewLines,
                history: result.history,
                roleplayGoalsDone: result.goalsDone,
                roleplayPhrases: result.phrases,
              });
            }}
          />
          {skipLessonButton("ga-button mt-2 w-full shrink-0 text-[14px] font-semibold text-[#3d6b5a]")}
          </div>
        ) : null}

        {phase === "script" ? (
          <ScriptSignsStage
            day={day}
            scriptLessonId={plan.scriptLessonId}
            onDone={() => {
              setSceneIndex(1);
              const nextPhase = plan.bridgeBeforeB ? "bridge" : "roleplay";
              clearRoleplayBuffers();
              goPhase(nextPhase as GeorgiaResumePhase, {
                sceneIndex: 1,
                history: [],
                roleplayGoalsDone: [],
                roleplayPhrases: [],
              });
            }}
          />
        ) : null}

        {phase === "review" ? (
          <>
            <Review
              key={`review-${day}-${scene.id}-${sceneIndex}`}
              lines={
                reviewLines.length
                  ? reviewLines
                  : [{ role: "them", text: "(No lines recorded — still worth a quick tip.)" }]
              }
              scene={scene.id}
              voice={scene.character}
              continueLabel={continueLabelForAfterReview(afterReview)}
              onDrill={(phrases) => {
                setReviewPhrases((prev) => {
                  const merged = mergeReviewPhrases(prev, phrases);
                  persistPhase("review", { reviewPhrases: merged });
                  return merged;
                });
                if (phrases.length) void stay.mergePhrases(phrases, "review");
              }}
              onContinue={reviewContinue}
            />
            {skipLessonButton()}
          </>
        ) : null}

        {phase === "flashcards" ? (
          <>
            <GeorgiaPractice
              day={day}
              extra={practiceExtra}
              gapIds={[...stay.save.gaps.map((g) => g.id), ...misses.map((m) => m.id)]}
              masteredIds={stay.save.mastered}
              onDone={() => {
                // Mid-day script owns Mkhedruli teaching on Day 2+ — skip duplicate end reading.
                if (day === 1 && reading) goPhase("reading");
                else finishReadingAndMaybeCheckpoint();
              }}
            />
            {skipLessonButton()}
          </>
        ) : null}

        {phase === "reading" && reading ? (
          <>
            <ReadingPanel reading={reading} onDone={finishReadingAndMaybeCheckpoint} />
            {skipLessonButton()}
          </>
        ) : null}

        {phase === "reading" && !reading ? (
          <section className="rounded-2xl border border-[#1c2a24]/15 bg-white p-5">
            <p>Reading missing — finishing day anyway.</p>
            <button type="button" className="mt-4 rounded-xl bg-[#1c2a24] px-4 py-2 font-bold text-white" onClick={finishReadingAndMaybeCheckpoint}>
              Finish day →
            </button>
            {skipLessonButton()}
          </section>
        ) : null}

      </div>
      <SelectionMenu phrases={stay.save.phrases} onAdd={addFromSelection} />
      <Day1Menu
        open={dayMenuOpen}
        onClose={() => setDayMenuOpen(false)}
        phraseCount={stay.save.phrases.length}
        onOpenPhrasebook={() => setPhrasebookOpen(true)}
        onHub={returnToHub}
        onSkip={handleSkipDay1}
        showSkip={offerSkipDay1 && (phase === "hub" || day === 1)}
      />
      {phrasebookOpen ? (
        <Phrasebook
          phrases={stay.save.phrases}
          onClose={() => setPhrasebookOpen(false)}
          onAdd={(latin, en, ka) => stay.addOwnPhrase({ latin, en, ka, source: "you" })}
        />
      ) : null}
    </main>
  );
}
