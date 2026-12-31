"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { hearStay } from "@/lib/stay/hear";
import { latinAnswerIsAlmost, latinAnswersMatch, promptWithoutGiveaway, shuffleTiles } from "@/lib/stay/answers";
import { postStayLessonSave, withLessonProgress } from "@/lib/stay/lesson-progress";
import { stayPack } from "@/lib/stay/packs";
import { persistStayLocal } from "@/lib/stay/save";
import type { StayGrammarExercise, StayGrammarLesson, StaySave, StayTrackId } from "@/lib/stay/types";

type Verdict = { correct: boolean; almost: boolean; explanation: string };

export function StayGrammar({ track }: { track: StayTrackId }) {
  const pack = stayPack(track);
  const [lesson, setLesson] = useState<StayGrammarLesson | null>(null);
  const [day, setDay] = useState(1);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<"study" | "practice" | "done" | "retry">("study");
  const [exIdx, setExIdx] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [tileWords, setTileWords] = useState<string[]>([]);
  const [used, setUsed] = useState<number[]>([]);
  const [checked, setChecked] = useState<Verdict | null>(null);
  const [result, setResult] = useState<null | { passed: boolean; scorePercent: number }>(null);
  const [nextStep, setNextStep] = useState<{ href: string; cta: string } | null>(null);
  const answersRef = useRef<Record<string, string>>({});
  const saveRef = useRef<StaySave | null>(null);

  useEffect(() => {
    fetch(`/api/stay/${track}/today`)
      .then((res) => {
        if (res.status === 401) {
          window.location.href = "/";
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.lesson) setLesson(data.lesson as StayGrammarLesson);
        if (data?.day) setDay(data.day);
        if (data?.save) {
          saveRef.current = data.save as StaySave;
          const pending = (data.save as StaySave).inProgress;
          const playDay = typeof data.day === "number" ? data.day : pending?.day;
          if (pending?.phase === "grammar" && pending.day === playDay) {
            if (pending.grammarStep === "study" || pending.grammarStep === "practice") setStep(pending.grammarStep);
            if (typeof pending.grammarExIdx === "number") {
              const max = Array.isArray((data.lesson as StayGrammarLesson | undefined)?.exercises)
                ? Math.max(0, (data.lesson as StayGrammarLesson).exercises.length - 1)
                : pending.grammarExIdx;
              setExIdx(Math.min(pending.grammarExIdx, max));
            }
          }
        }
      })
      .finally(() => setLoading(false));
  }, [track]);

  function persistGrammar(patch: { grammarStep?: "study" | "practice"; grammarExIdx?: number }) {
    const base = saveRef.current;
    if (!base) return;
    const next = withLessonProgress(base, { day, phase: "grammar", ...patch });
    saveRef.current = next;
    postStayLessonSave(track, next, `${track}_grammar_progress`);
  }

  const exercise: StayGrammarExercise | undefined = lesson?.exercises[exIdx];
  const tiles = useMemo(() => {
    if (!exercise || exercise.kind !== "tiles" || !exercise.options) return [];
    return shuffleTiles(exercise.options, exercise.id);
  }, [exercise]);

  useEffect(() => {
    setTileWords(tiles);
    setUsed([]);
    setUserInput("");
    setChecked(null);
  }, [tiles, exIdx]);

  if (loading || !lesson) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#f5efe2] text-[#231b12]">
        <p className="font-serif text-2xl">{pack.chrome.loading}</p>
      </main>
    );
  }

  function check(ex: StayGrammarExercise, given: string) {
    const ok = latinAnswersMatch(given, ex.answer, ex.accept ?? []);
    const almost = latinAnswerIsAlmost(given, ex.answer, ex.accept ?? []);
    answersRef.current[ex.id] = given;
    setChecked({ correct: ok, almost, explanation: ex.explanation });
  }

  async function finish() {
    if (!lesson) return;
    const res = await fetch(`/api/stay/${track}/grammar`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ day, lessonId: lesson.id, answers: answersRef.current }),
    });
    const data = await res.json().catch(() => null);
    if (data?.save) persistStayLocal(track, data.save);
    if (data?.next?.href) setNextStep({ href: data.next.href, cta: data.next.cta ?? pack.chrome.villageCta });
    setResult({ passed: Boolean(data?.passed), scorePercent: data?.scorePercent ?? 0 });
    setStep(data?.passed ? "done" : "retry");
  }

  function nextEx() {
    if (!lesson) return;
    if (exIdx + 1 < lesson.exercises.length) {
      const nextIdx = exIdx + 1;
      setExIdx(nextIdx);
      persistGrammar({ grammarStep: "practice", grammarExIdx: nextIdx });
    } else {
      void finish();
    }
  }

  return (
    <main className="min-h-dvh bg-[#f5efe2] px-4 py-8 text-[#231b12]">
      <div className="mx-auto max-w-lg">
        <a href={pack.href} className="text-sm font-semibold underline">
          Hub
        </a>
        <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#8b5e34]">
          Day {day} · {pack.language}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold">{lesson.title}</h1>
        <p className="mt-1 text-[#6e563a]">{lesson.subtitle}</p>

        {step === "study" ? (
          <div className="mt-6 space-y-4">
            {lesson.explanation.map((p) => (
              <p key={p.slice(0, 24)} className="leading-relaxed">
                {p}
              </p>
            ))}
            <ul className="space-y-2 rounded-2xl border border-[#3c2d1e]/15 bg-[#fbf7ee] p-4">
              {lesson.keyPoints.map((row) => (
                <li key={row.native}>
                  <strong>{row.native}</strong>
                  <span className="text-[#6e563a]"> — {row.en}</span>
                </li>
              ))}
            </ul>
            {lesson.examples.map((ex) => (
              <button
                key={ex.native}
                type="button"
                className="block w-full rounded-xl border border-[#3c2d1e]/15 bg-white/60 p-3 text-left"
                onClick={() => void hearStay(track, pack.hostId, ex.native, pack.stems, pack.chrome.notLanguage)}
              >
                {ex.native}
                <span className="mt-1 block text-sm text-[#6e563a]">{ex.en}</span>
              </button>
            ))}
            <p className="text-sm italic text-[#6e563a]">{lesson.useItPrompt}</p>
            <button
              type="button"
              className="min-h-12 w-full rounded-xl bg-[#231b12] font-bold text-[#fbf7ee]"
              onClick={() => {
                setStep("practice");
                persistGrammar({ grammarStep: "practice", grammarExIdx: 0 });
              }}
            >
              Practice
            </button>
          </div>
        ) : null}

        {step === "practice" && exercise ? (
          <div className="mt-6">
            <p className="text-sm tabular-nums text-[#6e563a]">
              {exIdx + 1} / {lesson.exercises.length}
            </p>
            {exercise.review ? (
              <p className="text-sm font-semibold uppercase tracking-wider text-[#8b5e34]">Review from an earlier day</p>
            ) : null}
            <p className="mt-2 text-lg">{promptWithoutGiveaway(exercise.prompt, exercise.answer) || exercise.prompt}</p>
            {exercise.kind === "listen" && exercise.audioNative ? (
              <button
                type="button"
                className="mt-3 rounded-xl border border-[#3c2d1e]/25 px-4 py-2 font-semibold"
                onClick={() => void hearStay(track, pack.hostId, exercise.audioNative!, pack.stems, pack.chrome.notLanguage)}
              >
                {pack.chrome.hear}
              </button>
            ) : null}
            {exercise.kind === "mcq" || exercise.kind === "listen" ? (
              <div className="mt-4 grid gap-2">
                {(exercise.options ?? []).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className="min-h-11 rounded-xl border border-[#3c2d1e]/20 bg-[#fbf7ee] px-4 text-left"
                    onClick={() => check(exercise, opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : exercise.kind === "tiles" ? (
              <div className="mt-4">
                <p className="min-h-11 rounded-xl border border-[#3c2d1e]/15 bg-white/70 p-3">
                  {used.map((i) => tileWords[i]).join(" ")}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {tileWords.map((word, i) => (
                    <button
                      key={`${word}-${i}`}
                      type="button"
                      disabled={used.includes(i)}
                      className="rounded-lg border border-[#3c2d1e]/20 px-3 py-2 disabled:opacity-30"
                      onClick={() => setUsed((u) => [...u, i])}
                    >
                      {word}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="mt-3 min-h-11 rounded-xl bg-[#231b12] px-4 font-bold text-[#fbf7ee]"
                  onClick={() => check(exercise, used.map((i) => tileWords[i]).join(" "))}
                >
                  Check
                </button>
              </div>
            ) : (
              <form
                className="mt-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  check(exercise, userInput);
                }}
              >
                <input
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  className="min-h-12 w-full rounded-xl border border-[#3c2d1e]/20 p-3"
                />
                <button type="submit" className="mt-3 min-h-11 rounded-xl bg-[#231b12] px-4 font-bold text-[#fbf7ee]">
                  Check
                </button>
              </form>
            )}
            {checked ? (
              <div className="mt-4">
                <p className={checked.correct ? "text-[#34503a]" : "text-[#8a2e1b]"}>
                  {checked.correct ? "Right." : checked.almost ? "Almost." : "Not yet."}
                </p>
                <p className="mt-1 text-sm text-[#6e563a]">{checked.explanation}</p>
                <button type="button" className="mt-3 min-h-11 rounded-xl bg-[#231b12] px-4 font-bold text-[#fbf7ee]" onClick={nextEx}>
                  Continue
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {step === "done" && result ? (
          <div className="mt-8 text-center">
            <h2 className="font-serif text-3xl font-bold">Lesson done · {result.scorePercent}%</h2>
            <p className="mt-2 text-[#6e563a]">{lesson.useItPrompt}</p>
            <a href={nextStep?.href ?? pack.villageHref} className="mt-6 inline-block min-h-12 rounded-xl bg-[#231b12] px-6 py-3 font-bold text-[#fbf7ee]">
              {nextStep?.cta ?? pack.chrome.villageCta}
            </a>
          </div>
        ) : null}

        {step === "retry" && result ? (
          <div className="mt-8 text-center">
            <h2 className="font-serif text-3xl font-bold">Under 70% · {result.scorePercent}%</h2>
            <p className="mt-2 text-[#6e563a]">The lesson stays open. Try the practice again.</p>
            <button
              type="button"
              className="mt-6 min-h-12 rounded-xl bg-[#231b12] px-6 font-bold text-[#fbf7ee]"
              onClick={() => {
                setExIdx(0);
                setStep("practice");
                answersRef.current = {};
                setResult(null);
              }}
            >
              Try again
            </button>
          </div>
        ) : null}
      </div>
    </main>
  );
}
