"use client";

import { useMemo, useState } from "react";
import { getGeorgiaDayPlan } from "../content/plan";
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

type Phase =
  | "hub"
  | "transition_flight"
  | "lesson"
  | "vocab"
  | "scenario_flight"
  | "transition_arrival"
  | "scenario_taxi"
  | "transition_hotel"
  | "scenario_hotel"
  | "reinforce"
  | "reading"
  | "close";

export function Georgia() {
  const stay = useGeorgia();
  const plan = getGeorgiaDayPlan(1);
  const lesson = lessonById(plan.lessonId);
  const reading = readingById(plan.readingId);
  const flight = scenarioById("flight_tutorial");
  const taxi = scenarioById("taxi_to_hotel");
  const hotel = scenarioById("hotel_checkin");
  const dayVocab = useMemo(() => vocabForDay(1).filter((v) => v.core).slice(0, 8), []);

  const [phase, setPhase] = useState<Phase>("hub");
  const [misses, setMisses] = useState<ScenarioMiss[]>([]);
  const [failedEnglish, setFailedEnglish] = useState(false);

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
        day={1}
        streak={stay.streak}
        onAgain={() => {
          setMisses([]);
          setFailedEnglish(false);
          setPhase("transition_flight");
        }}
      />
    );
  }

  if (phase === "transition_flight") {
    return (
      <TransitionScreen
        eyebrow="Day 1 · Outbound"
        title="The flight to Georgia"
        body="You and your partner are flying in for a ski week. Practice a few words before the wheels touch down — typing only, latin is fine."
        cta="Open the lesson →"
        onContinue={() => setPhase("lesson")}
      />
    );
  }

  if (phase === "transition_arrival") {
    return (
      <TransitionScreen
        eyebrow="Arrivals"
        title="Tbilisi airport"
        body="Bags claimed. Outside, drivers wait by the doors. English may not get you far — try Georgian."
        cta="Find a taxi →"
        onContinue={() => setPhase("scenario_taxi")}
      />
    );
  }

  if (phase === "transition_hotel") {
    return (
      <TransitionScreen
        eyebrow="Mountain town"
        title="Hotel check-in"
        body="The taxi drops you at the desk. You are two. You have a reservation. Keys are on the other side of a few Georgian lines."
        cta="Walk to the desk →"
        onContinue={() => setPhase("scenario_hotel")}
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
          <p className="text-sm tabular-nums text-[#5a7368]">Day 1 / 14</p>
        </header>

        {phase === "hub" ? (
          <section className="rounded-2xl border border-[#1c2a24]/15 bg-white/80 p-5 shadow-sm">
            <p className="text-[15px] leading-relaxed text-[#31443b]">
              {plan.focusNote} About thirty minutes: lesson, words, flight tutorial, taxi, hotel desk, reinforce, then a short reading.
            </p>
            {stay.save.day >= 1 ? (
              <p className="mt-3 rounded-lg bg-[#e8f3ec] px-3 py-2 text-[13px] text-[#31443b]">
                Day 1 already completed on this account. You can replay it anytime.
              </p>
            ) : null}
            {failedEnglish ? (
              <p className="mt-3 text-[13px] text-amber-900">Tip from last run: English failed at the taxi/desk — latin Georgian worked.</p>
            ) : null}
            <button
              type="button"
              className="mt-6 w-full rounded-xl bg-[#1c2a24] px-5 py-4 text-lg font-bold text-[#eef6f1]"
              onClick={() => {
                setMisses([]);
                setFailedEnglish(false);
                setPhase("transition_flight");
              }}
            >
              Start Day 1 →
            </button>
            <a href="/" className="mt-4 inline-block text-[14px] font-semibold text-[#3d6b5a] underline">
              Back to mode select
            </a>
          </section>
        ) : null}

        {phase === "lesson" && lesson ? (
          <LessonBrief lesson={lesson} onDone={() => setPhase("vocab")} />
        ) : null}

        {phase === "vocab" ? (
          <VocabIntro items={dayVocab} onDone={() => setPhase("scenario_flight")} />
        ) : null}

        {phase === "scenario_flight" && flight ? (
          <ScenarioPlay
            scenario={flight}
            onDone={(result) => {
              setMisses((prev) => [...prev, ...result.misses]);
              if (result.failedEnglish) setFailedEnglish(true);
              setPhase("transition_arrival");
            }}
          />
        ) : null}

        {phase === "scenario_taxi" && taxi ? (
          <ScenarioPlay
            scenario={taxi}
            onDone={(result) => {
              setMisses((prev) => [...prev, ...result.misses]);
              if (result.failedEnglish) setFailedEnglish(true);
              setPhase("transition_hotel");
            }}
          />
        ) : null}

        {phase === "scenario_hotel" && hotel ? (
          <ScenarioPlay
            scenario={hotel}
            onDone={(result) => {
              setMisses((prev) => [...prev, ...result.misses]);
              if (result.failedEnglish) setFailedEnglish(true);
              setPhase("reinforce");
            }}
          />
        ) : null}

        {phase === "reinforce" ? (
          <GeorgiaPractice
            day={1}
            extra={misses.map((m) => ({ id: m.id, ka: m.ka, latin: m.latin, en: m.en }))}
            onDone={() => setPhase("reading")}
          />
        ) : null}

        {phase === "reading" && reading ? (
          <ReadingPanel
            reading={reading}
            onDone={() => {
              void stay
                .completeDay1({
                  scenariosDone: ["flight_tutorial", "taxi_to_hotel", "hotel_checkin"],
                  lessonsDone: [plan.lessonId],
                  readingsDone: [plan.readingId],
                  gaps: misses.map((m) => ({ id: m.id, note: m.note })),
                  drill: misses.map((m) => ({ ka: m.ka, latin: m.latin, en: m.en })),
                })
                .then(() => setPhase("close"));
            }}
          />
        ) : null}
      </div>
    </main>
  );
}
