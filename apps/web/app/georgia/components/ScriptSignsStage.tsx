"use client";

import { useMemo, useState } from "react";
import {
  scriptLessonById,
  scriptLessonForDay,
  scriptLessonPool,
  type GeorgiaScriptLesson,
  type ScriptSignTarget,
  type ScriptWhyScreen,
} from "../content/script-lessons";
import { ScriptLetterTiles, ScriptWordBreakdown } from "./ScriptLetterTiles";

function shuffle<T>(items: T[]): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j]!, next[i]!];
  }
  return next;
}

type Step =
  | { kind: "why"; screen: ScriptWhyScreen }
  | { kind: "why_recall"; screen: ScriptWhyScreen }
  | { kind: "three_way"; promptEn: string; correct: ScriptSignTarget; options: ScriptSignTarget[] }
  | { kind: "ka_to_en"; target: ScriptSignTarget; choices: ScriptSignTarget[] };

function resolveTarget(pool: ScriptSignTarget[], id: string): ScriptSignTarget | undefined {
  return pool.find((t) => t.id === id);
}

function buildSteps(lesson: GeorgiaScriptLesson): Step[] {
  const pool = scriptLessonPool(lesson);
  const steps: Step[] = [];

  for (const screen of lesson.whyScreens ?? []) {
    steps.push({ kind: "why", screen });
    steps.push({ kind: "why_recall", screen });
  }

  const three = lesson.threeWay ?? {
    promptEn: `Which of these signs means ${lesson.targets[0]?.en ?? "this"}?`,
    correctId: lesson.targets[0]?.id ?? "",
    optionIds: lesson.targets.slice(0, 3).map((t) => t.id),
  };
  const threeCorrect = resolveTarget(pool, three.correctId);
  const threeOptions = three.optionIds
    .map((id) => resolveTarget(pool, id))
    .filter((t): t is ScriptSignTarget => Boolean(t));
  if (threeCorrect && threeOptions.length >= 2) {
    while (threeOptions.length < 3 && pool.length > threeOptions.length) {
      const extra = pool.find((t) => !threeOptions.some((o) => o.id === t.id));
      if (!extra) break;
      threeOptions.push(extra);
    }
    steps.push({
      kind: "three_way",
      promptEn: three.promptEn,
      correct: threeCorrect,
      options: shuffle(threeOptions.slice(0, 3)),
    });
  }

  // Cap Ka→EN drills so why + 3-way stay inside ~2–4 min.
  const matchCap = lesson.whyScreens?.length ? 2 : lesson.light ? 2 : 3;
  const matchTargets = lesson.targets.slice(0, matchCap);
  for (const target of matchTargets) {
    const distractors = shuffle(pool.filter((t) => t.id !== target.id)).slice(0, 2);
    const choices = shuffle([target, ...distractors]);
    if (choices.length < 2) continue;
    steps.push({ kind: "ka_to_en", target, choices });
  }

  return steps;
}

/**
 * Mid-day Mkhedruli sign recognition (Day 2+).
 * Why screens with letter phonetics + micro-recall, 3-way Ka pick, then Ka→EN match.
 */
export function ScriptSignsStage({
  day,
  scriptLessonId,
  onDone,
}: {
  day: number;
  scriptLessonId?: string;
  onDone: () => void;
}) {
  const lesson =
    (scriptLessonId ? scriptLessonById(scriptLessonId) : undefined) ?? scriptLessonForDay(day);

  const steps = useMemo(() => (lesson ? buildSteps(lesson) : []), [lesson?.id]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  const step = steps[index];

  if (!lesson || !step) {
    return (
      <section className="ga-sheet rounded-xl p-5" aria-label={`Day ${day} sign recognition`}>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3d6b5a]">Mid-day · signs</p>
        <h2 className="ga-display mt-2 text-3xl text-[#1c2a24]">Spot the script</h2>
        <p className="mt-3 text-[15px] text-[#5a7368]">No sign lesson for this day — continuing.</p>
        <button type="button" className="ga-button ga-button-primary mt-6 w-full px-5 py-3" onClick={onDone}>
          Continue to conversation 2 →
        </button>
      </section>
    );
  }

  const last = index >= steps.length - 1;
  const needsPick = step.kind !== "why";

  function choose(id: string) {
    if (picked || step.kind === "why") return;
    setPicked(id);
    setRevealed(true);
  }

  function advance() {
    if (step.kind === "why") {
      setIndex((n) => n + 1);
      setPicked(null);
      setRevealed(false);
      return;
    }
    if (!picked && needsPick) return;
    if (!last) {
      setIndex((n) => n + 1);
      setPicked(null);
      setRevealed(false);
      return;
    }
    onDone();
  }

  const stepLabel =
    step.kind === "why" || step.kind === "why_recall"
      ? "why"
      : step.kind === "three_way"
        ? "3-way"
        : "match";

  const whyBreakdownKa = step.kind === "why" ? step.screen.breakdownKa ?? step.screen.calloutKa : undefined;

  return (
    <section className="ga-sheet rounded-xl p-5" aria-label={`Day ${day} sign recognition`}>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3d6b5a]">
        Mid-day · signs{lesson.light ? " · light" : ""} · {stepLabel} · {index + 1}/{steps.length}
      </p>
      <h2 className="ga-display mt-2 text-3xl text-[#1c2a24]">{lesson.title}</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-[#31443b]">{lesson.framing}</p>
      {lesson.featureTip && step.kind !== "why" && step.kind !== "why_recall" ? (
        <p className="mt-3 rounded-lg border border-[#3d6b5a]/25 bg-[rgba(217,235,224,.4)] px-3 py-2 text-[13px] text-[#31443b]">
          Tip: {lesson.featureTip}
        </p>
      ) : null}

      {step.kind === "why" ? (
        <div className="mt-6 rounded-xl border border-[#1c2a24]/12 bg-white/80 p-5">
          <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#5a7368]">Quick why</p>
          <p className="mt-3 text-[16px] leading-relaxed text-[#31443b]">{step.screen.body}</p>
          {step.screen.calloutKa && step.screen.calloutKa !== whyBreakdownKa ? (
            <p className="mt-4 text-center font-serif text-3xl text-[#1c2a24]" lang="ka">
              {step.screen.calloutKa}
            </p>
          ) : null}
          {whyBreakdownKa ? (
            <ScriptLetterTiles ka={whyBreakdownKa} size="lg" />
          ) : null}
          {step.screen.calloutNote ? (
            <p className="mt-2 text-center text-[14px] text-[#5a7368]">{step.screen.calloutNote}</p>
          ) : null}
        </div>
      ) : null}

      {step.kind === "why_recall" ? (
        <>
          <div className="mt-6 rounded-xl border border-[#1c2a24]/12 bg-white/80 p-5 text-center">
            <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#5a7368]">Micro-recall</p>
            <p className="mt-3 text-[17px] font-semibold text-[#1c2a24]">{step.screen.recall.promptEn}</p>
          </div>
          <div className="mt-4 grid gap-2">
            {step.screen.recall.options.map((option) => {
              const selected = picked === option.id;
              const showCorrect = revealed && option.id === step.screen.recall.correctId;
              const showWrong = revealed && selected && option.id !== step.screen.recall.correctId;
              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={Boolean(picked)}
                  onClick={() => choose(option.id)}
                  className={`rounded-xl border px-4 py-3 text-left text-[15px] font-semibold transition ${
                    showCorrect
                      ? "border-[#3d6b5a] bg-[rgba(217,235,224,.7)] text-[#1c2a24]"
                      : showWrong
                        ? "border-[#8b3a3a]/40 bg-[#f8eaea] text-[#5a3030]"
                        : "border-[#1c2a24]/15 bg-white text-[#31443b] hover:border-[#3d6b5a]/40"
                  }`}
                  lang={/[\u10a0-\u10ff]/.test(option.label) ? "ka" : undefined}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          {revealed && step.screen.breakdownKa ? (
            <ScriptWordBreakdown
              ka={step.screen.breakdownKa}
              latin={step.screen.breakdownLatin ?? ""}
              en={step.screen.calloutNote}
            />
          ) : null}
        </>
      ) : null}

      {step.kind === "three_way" ? (
        <>
          <div className="mt-6 rounded-xl border border-[#1c2a24]/12 bg-white/80 p-5 text-center">
            <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#5a7368]">3-way pick</p>
            <p className="mt-3 text-[17px] font-semibold text-[#1c2a24]">{step.promptEn}</p>
            {revealed ? (
              <ScriptWordBreakdown ka={step.correct.ka} latin={step.correct.latin} en={step.correct.en} />
            ) : (
              <p className="mt-3 text-[13px] text-[#5a7368]">Tap the Mkhedruli sign — English after you try.</p>
            )}
          </div>
          <div className="mt-4 grid gap-2">
            {step.options.map((choice) => {
              const selected = picked === choice.id;
              const showCorrect = revealed && choice.id === step.correct.id;
              const showWrong = revealed && selected && choice.id !== step.correct.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={Boolean(picked)}
                  onClick={() => choose(choice.id)}
                  className={`rounded-xl border px-4 py-4 text-center font-serif text-2xl transition ${
                    showCorrect
                      ? "border-[#3d6b5a] bg-[rgba(217,235,224,.7)] text-[#1c2a24]"
                      : showWrong
                        ? "border-[#8b3a3a]/40 bg-[#f8eaea] text-[#5a3030]"
                        : "border-[#1c2a24]/15 bg-white text-[#1c2a24] hover:border-[#3d6b5a]/40"
                  }`}
                  lang="ka"
                >
                  {choice.ka}
                </button>
              );
            })}
          </div>
        </>
      ) : null}

      {step.kind === "ka_to_en" ? (
        <>
          <div className="mt-6 rounded-xl border border-[#1c2a24]/12 bg-white/80 p-5 text-center">
            <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#5a7368]">What does this say?</p>
            <p className="mt-3 font-serif text-4xl leading-tight text-[#1c2a24]" lang="ka">
              {step.target.ka}
            </p>
            {revealed ? (
              <ScriptWordBreakdown ka={step.target.ka} latin={step.target.latin} en={step.target.en} />
            ) : (
              <p className="mt-3 text-[13px] text-[#5a7368]">Pick the meaning — spell it out after you try.</p>
            )}
          </div>
          <div className="mt-4 grid gap-2">
            {step.choices.map((choice) => {
              const selected = picked === choice.id;
              const showCorrect = revealed && choice.id === step.target.id;
              const showWrong = revealed && selected && choice.id !== step.target.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={Boolean(picked)}
                  onClick={() => choose(choice.id)}
                  className={`rounded-xl border px-4 py-3 text-left text-[15px] font-semibold transition ${
                    showCorrect
                      ? "border-[#3d6b5a] bg-[rgba(217,235,224,.7)] text-[#1c2a24]"
                      : showWrong
                        ? "border-[#8b3a3a]/40 bg-[#f8eaea] text-[#5a3030]"
                        : "border-[#1c2a24]/15 bg-white text-[#31443b] hover:border-[#3d6b5a]/40"
                  }`}
                >
                  {choice.en}
                </button>
              );
            })}
          </div>
        </>
      ) : null}

      {picked && step.kind !== "why" ? (
        <p className="mt-3 text-[14px] text-[#3d6b5a]">
          {picked ===
          (step.kind === "why_recall"
            ? step.screen.recall.correctId
            : step.kind === "three_way"
              ? step.correct.id
              : step.target.id)
            ? "Nice — you’ll see that on a board today."
            : "Close — the match is highlighted."}
        </p>
      ) : null}

      <button
        type="button"
        className="ga-button ga-button-primary mt-6 w-full px-5 py-3 text-base"
        disabled={needsPick && !picked}
        onClick={advance}
      >
        {step.kind === "why"
          ? "Try a quick recall →"
          : last
            ? "Continue to conversation 2 →"
            : "Next →"}
      </button>
    </section>
  );
}
