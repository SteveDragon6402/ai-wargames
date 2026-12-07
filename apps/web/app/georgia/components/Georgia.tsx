"use client";

import { useMemo, useState } from "react";
import { getGeorgiaDayFlow } from "../content/flow";
import { lessonById } from "../content/lessons";
import { readingById } from "../content/readings";
import { sceneForDay } from "../content/scenes";
import { vocabForDay } from "../content/vocab";
import { useGeorgia } from "../hooks/useGeorgia";
import type { GeorgiaTalkTurn } from "../lib/voice";
import { requiredGoals } from "../lib/goals";
import { DayClose } from "./DayClose";
import { GeorgiaPractice } from "./GeorgiaPractice";
import { LessonStage } from "./LessonStage";
import { ReadingPanel } from "./ReadingPanel";
import { Review, type GeorgiaReviewLine } from "./Review";
import { Roleplay, type RoleplayMiss } from "./Roleplay";
import { SelectionMenu } from "./SelectionMenu";
import { TransitionScreen } from "./TransitionScreen";

type Phase = "hub" | "open" | "lesson" | "roleplay" | "review" | "flashcards" | "reading" | "close";

export function Georgia() {
  const stay = useGeorgia();
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const day = activeDay ?? stay.currentDay;
  const flow = useMemo(() => getGeorgiaDayFlow(day), [day]);
  const plan = flow.plan;
  const lesson = lessonById(plan.lessonId);
  const reading = readingById(plan.readingId);
  const scene = sceneForDay(day);
  const dayVocabLatin = useMemo(() => vocabForDay(day).map((v) => v.latin), [day]);

  const [phase, setPhase] = useState<Phase>("hub");
  const [misses, setMisses] = useState<RoleplayMiss[]>([]);
  const [goalsDone, setGoalsDone] = useState<string[]>([]);
  const [reviewLines, setReviewLines] = useState<GeorgiaReviewLine[]>([]);
  const [reviewPhrases, setReviewPhrases] = useState<{ latin: string; en: string; ka?: string }[]>([]);

  function startDay(target: number) {
    setActiveDay(target);
    setMisses([]);
    setGoalsDone([]);
    setReviewLines([]);
    setReviewPhrases([]);
    setPhase("open");
  }

  function turnsToReviewLines(history: GeorgiaTalkTurn[]): GeorgiaReviewLine[] {
    return history.map((turn) => ({
      role: turn.who === "you" ? "you" : "them",
      text: turn.text,
      pointed: turn.pointed,
    }));
  }

  const required = requiredGoals(scene.goals);
  const requiredHit = required.filter((g) => goalsDone.includes(g.id)).length;
  const goalSummary =
    required.length > 0
      ? requiredHit >= required.length
        ? `Hit ${requiredHit}/${required.length} aims — nice work.`
        : `Hit ${requiredHit}/${required.length} aims — flashcards will catch the rest.`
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
        : day >= 14
          ? vocabForDay(1)
              .filter((v) => v.core)
              .slice(0, 3)
              .map((v) => ({ id: v.id, ka: v.ka, latin: v.latin, en: v.en }))
          : [];

  if (!stay.loaded) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#eef3f0] text-[#1c2a24]">
        <p className="font-serif text-2xl">Landing in Georgia…</p>
      </main>
    );
  }

  if (phase === "close") {
    return (
      <DayClose
        day={day}
        streak={Math.max(1, stay.save.day)}
        note={flow.closeNote}
        nextHint={flow.nextDayHint}
        goalSummary={goalSummary}
        onAgain={() => startDay(day)}
        onHub={() => {
          setActiveDay(null);
          setPhase("hub");
        }}
        onContinue={day < 14 ? () => startDay(day + 1) : undefined}
      />
    );
  }

  if (phase === "open") {
    return (
      <TransitionScreen
        eyebrow={flow.open.eyebrow}
        title={flow.open.title}
        body={flow.open.body}
        cta={flow.open.cta}
        onContinue={() => setPhase("lesson")}
      />
    );
  }

  return (
    <main className="min-h-dvh bg-[#eef3f0] px-4 py-8 text-[#1c2a24]">
      <div className="mx-auto w-full max-w-xl">
        <header className="mb-6 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#3d6b5a]">Tourist Mode — Georgia</p>
            <h1 className="mt-1 font-serif text-3xl font-bold">{plan.title}</h1>
          </div>
          <p className="text-sm tabular-nums text-[#5a7368]">Day {day} / 14</p>
        </header>

        {phase === "hub" ? (
          <section className="rounded-2xl border border-[#1c2a24]/15 bg-white/80 p-5 shadow-sm">
            <p className="text-[15px] leading-relaxed text-[#31443b]">
              {getGeorgiaDayFlow(stay.currentDay).plan.focusNote} About thirty minutes: short lesson with Listen → one AI
              conversation → review → flashcards.
            </p>
            <p className="mt-3 text-[13px] text-[#5a7368]">
              Progress: {stay.save.day} / 14 days complete
              {stay.save.day > 0 ? ` · streak ${stay.save.day}` : ""}.
            </p>
            <button
              type="button"
              className="mt-6 w-full rounded-xl bg-[#1c2a24] px-5 py-4 text-lg font-bold text-[#eef6f1]"
              onClick={() => startDay(stay.currentDay)}
            >
              {stay.save.day >= 14 ? "Replay Day 14 →" : `Start Day ${stay.currentDay} →`}
            </button>
            {stay.save.day >= 1 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {Array.from({ length: Math.min(14, stay.save.day + 1) }, (_, i) => i + 1).map((d) => (
                  <button
                    key={d}
                    type="button"
                    className="rounded-lg border border-[#1c2a24]/20 bg-white px-2.5 py-1.5 text-[13px] font-semibold text-[#31443b]"
                    onClick={() => startDay(d)}
                  >
                    Day {d}
                  </button>
                ))}
              </div>
            ) : null}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <a href="/" className="text-[14px] font-semibold text-[#3d6b5a] underline">
                Back to mode select
              </a>
              {stay.save.day >= 1 ? (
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
                      setMisses([]);
                      setGoalsDone([]);
                      setReviewLines([]);
                      setReviewPhrases([]);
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

        {phase === "lesson" && lesson ? (
          <LessonStage lesson={lesson} sceneAim={plan.focusNote} onDone={() => setPhase("roleplay")} />
        ) : null}

        {phase === "lesson" && !lesson ? (
          <section className="rounded-2xl border border-[#1c2a24]/15 bg-white/80 p-5">
            <p>Lesson missing for {plan.lessonId}.</p>
            <button
              type="button"
              className="mt-4 rounded-xl bg-[#1c2a24] px-4 py-2 font-bold text-white"
              onClick={() => setPhase("roleplay")}
            >
              Continue
            </button>
          </section>
        ) : null}

        {phase === "roleplay" ? (
          <Roleplay
            key={`${day}-${scene.id}`}
            scene={scene}
            knownLatin={[...dayVocabLatin, ...scene.allowedLatin]}
            onDone={(result) => {
              setMisses(result.misses);
              setGoalsDone(result.goalsDone);
              setReviewLines(turnsToReviewLines(result.history));
              setPhase("review");
            }}
          />
        ) : null}

        {phase === "review" ? (
          <Review
            key={`review-${day}-${reviewLines.length}`}
            lines={
              reviewLines.length
                ? reviewLines
                : [{ role: "them", text: "(No lines recorded — still worth a quick tip.)" }]
            }
            scene={scene.id}
            voice={scene.character}
            onDrill={(phrases) => setReviewPhrases(phrases)}
            onContinue={() => setPhase("flashcards")}
          />
        ) : null}

        {phase === "flashcards" ? (
          <GeorgiaPractice
            day={day}
            extra={practiceExtra}
            gapIds={[...stay.save.gaps.map((g) => g.id), ...misses.map((m) => m.id)]}
            masteredIds={stay.save.mastered}
            onDone={() => setPhase("reading")}
          />
        ) : null}

        {phase === "reading" && reading ? (
          <ReadingPanel
            reading={reading}
            onDone={() => {
              void stay
                .completeDay(day, {
                  scenariosDone: [plan.sceneId],
                  lessonsDone: [plan.lessonId],
                  readingsDone: [plan.readingId],
                  gaps: misses.map((m) => ({ id: m.id, note: m.note })),
                  drill: misses.map((m) => ({ ka: m.ka, latin: m.latin, en: m.en })),
                })
                .then(() => setPhase("close"));
            }}
          />
        ) : null}

        {phase === "reading" && !reading ? (
          <section className="rounded-2xl border border-[#1c2a24]/15 bg-white p-5">
            <p>Reading missing — finishing day anyway.</p>
            <button
              type="button"
              className="mt-4 rounded-xl bg-[#1c2a24] px-4 py-2 font-bold text-white"
              onClick={() => {
                void stay
                  .completeDay(day, {
                    scenariosDone: [plan.sceneId],
                    lessonsDone: [plan.lessonId],
                    readingsDone: [],
                    gaps: misses.map((m) => ({ id: m.id, note: m.note })),
                    drill: misses.map((m) => ({ ka: m.ka, latin: m.latin, en: m.en })),
                  })
                  .then(() => setPhase("close"));
              }}
            >
              Finish day →
            </button>
          </section>
        ) : null}
      </div>
      <SelectionMenu />
    </main>
  );
}
