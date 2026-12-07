"use client";

import { useMemo, useState } from "react";
import { getGeorgiaDayFlow } from "../content/flow";
import { lessonById } from "../content/lessons";
import { readingById } from "../content/readings";
import { scenarioById } from "../content/scenarios";
import { vocabForDay } from "../content/vocab";
import { useGeorgia } from "../hooks/useGeorgia";
import { DayClose } from "./DayClose";
import { GeorgiaPractice } from "./GeorgiaPractice";
import { LessonBrief } from "./LessonBrief";
import { ReadingPanel } from "./ReadingPanel";
import { ScenarioPlay, type ScenarioMiss } from "./ScenarioPlay";
import { TransitionScreen } from "./TransitionScreen";
import { VocabIntro } from "./VocabIntro";

type Phase = "hub" | "open" | "lesson" | "vocab" | "beat" | "reinforce" | "reading" | "close";

export function Georgia() {
  const stay = useGeorgia();
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const day = activeDay ?? stay.currentDay;
  const flow = useMemo(() => getGeorgiaDayFlow(day), [day]);
  const plan = flow.plan;
  const lesson = lessonById(plan.lessonId);
  const reading = readingById(plan.readingId);
  const dayVocab = useMemo(() => vocabForDay(day).filter((v) => v.core).slice(0, 8), [day]);

  const [phase, setPhase] = useState<Phase>("hub");
  const [beatIndex, setBeatIndex] = useState(0);
  const [misses, setMisses] = useState<ScenarioMiss[]>([]);
  const [failedEnglish, setFailedEnglish] = useState(false);

  function startDay(target: number) {
    setActiveDay(target);
    setMisses([]);
    setFailedEnglish(false);
    setBeatIndex(0);
    setPhase("open");
  }

  function advanceAfterBeat() {
    const next = beatIndex + 1;
    if (next >= flow.beats.length) {
      setPhase("reinforce");
      return;
    }
    setBeatIndex(next);
  }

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

  const beat = flow.beats[beatIndex];
  if (phase === "beat" && beat?.type === "transition") {
    return (
      <TransitionScreen
        eyebrow={beat.transition.eyebrow}
        title={beat.transition.title}
        body={beat.transition.body}
        cta={beat.transition.cta}
        onContinue={advanceAfterBeat}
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
              {getGeorgiaDayFlow(stay.currentDay).plan.focusNote} About thirty minutes: lesson, words, scenario(s), reinforce, reading.
            </p>
            <p className="mt-3 text-[13px] text-[#5a7368]">
              Progress: {stay.save.day} / 14 days complete
              {stay.save.day > 0 ? ` · streak ${stay.save.day}` : ""}.
            </p>
            {failedEnglish ? (
              <p className="mt-3 text-[13px] text-amber-900">Tip: English soft-failed last run — latin Georgian worked.</p>
            ) : null}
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
            <a href="/" className="mt-4 inline-block text-[14px] font-semibold text-[#3d6b5a] underline">
              Back to mode select
            </a>
          </section>
        ) : null}

        {phase === "lesson" && lesson ? (
          <LessonBrief lesson={lesson} onDone={() => setPhase("vocab")} />
        ) : null}

        {phase === "lesson" && !lesson ? (
          <section className="rounded-2xl border border-[#1c2a24]/15 bg-white/80 p-5">
            <p>Lesson missing for {plan.lessonId}.</p>
            <button type="button" className="mt-4 rounded-xl bg-[#1c2a24] px-4 py-2 font-bold text-white" onClick={() => setPhase("vocab")}>
              Continue
            </button>
          </section>
        ) : null}

        {phase === "vocab" ? (
          <VocabIntro
            items={dayVocab}
            doneLabel="Start scenes →"
            onDone={() => {
              setBeatIndex(0);
              setPhase("beat");
            }}
          />
        ) : null}

        {phase === "beat" && beat?.type === "scenario" ? (
          (() => {
            const scenario = scenarioById(beat.scenarioId);
            if (!scenario) {
              return (
                <section className="rounded-2xl border border-red-800/30 bg-white p-5">
                  <p>Missing scenario: {beat.scenarioId}</p>
                  <button type="button" className="mt-3 rounded-xl bg-[#1c2a24] px-4 py-2 font-bold text-white" onClick={advanceAfterBeat}>
                    Skip →
                  </button>
                </section>
              );
            }
            return (
              <ScenarioPlay
                key={`${day}-${beat.scenarioId}-${beatIndex}`}
                scenario={scenario}
                onDone={(result) => {
                  setMisses((prev) => [...prev, ...result.misses]);
                  if (result.failedEnglish) setFailedEnglish(true);
                  advanceAfterBeat();
                }}
              />
            );
          })()
        ) : null}

        {phase === "reinforce" ? (
          <GeorgiaPractice
            day={day}
            extra={misses.map((m) => ({ id: m.id, ka: m.ka, latin: m.latin, en: m.en }))}
            gapIds={stay.save.gaps.map((g) => g.id)}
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
                  scenariosDone: plan.scenarioIds,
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
                    scenariosDone: plan.scenarioIds,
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
    </main>
  );
}
