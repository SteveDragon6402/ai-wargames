"use client";

import { useMemo, useState } from "react";
import { scriptLessonById, scriptLessonForDay, type ScriptSignTarget } from "../content/script-lessons";

function shuffle<T>(items: T[]): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j]!, next[i]!];
  }
  return next;
}

/**
 * Mid-day Mkhedruli sign recognition (Day 2+).
 * Match/tap whole words — Mkhedruli first, English after attempt.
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

  const targets = lesson?.targets ?? [];
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  const current: ScriptSignTarget | undefined = targets[index];
  const choices = useMemo(() => {
    if (!current || !targets.length) return [];
    const distractors = targets.filter((t) => t.id !== current.id);
    const pool = shuffle(distractors).slice(0, Math.min(2, distractors.length));
    return shuffle([current, ...pool]);
  }, [current?.id, targets]);

  if (!lesson || !current) {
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

  const last = index >= targets.length - 1;
  const correct = picked === current.id;

  function choose(id: string) {
    if (picked) return;
    setPicked(id);
    setRevealed(true);
  }

  function advance() {
    if (!last) {
      setIndex((n) => n + 1);
      setPicked(null);
      setRevealed(false);
      return;
    }
    onDone();
  }

  return (
    <section className="ga-sheet rounded-xl p-5" aria-label={`Day ${day} sign recognition`}>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3d6b5a]">
        Mid-day · signs{lesson.light ? " · light" : ""} · {index + 1}/{targets.length}
      </p>
      <h2 className="ga-display mt-2 text-3xl text-[#1c2a24]">{lesson.title}</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-[#31443b]">{lesson.framing}</p>
      {lesson.featureTip ? (
        <p className="mt-3 rounded-lg border border-[#3d6b5a]/25 bg-[rgba(217,235,224,.4)] px-3 py-2 text-[13px] text-[#31443b]">
          Tip: {lesson.featureTip}
        </p>
      ) : null}

      <div className="mt-6 rounded-xl border border-[#1c2a24]/12 bg-white/80 p-5 text-center">
        <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#5a7368]">What does this say?</p>
        <p className="mt-3 font-serif text-4xl leading-tight text-[#1c2a24]" lang="ka">
          {current.ka}
        </p>
        {revealed ? (
          <p className="mt-3 text-[15px] text-[#31443b]">
            <span className="font-mono font-semibold">{current.latin}</span>
            <span className="text-[#5a7368]"> — {current.en}</span>
          </p>
        ) : (
          <p className="mt-3 text-[13px] text-[#5a7368]">Pick the meaning — English after you try.</p>
        )}
      </div>

      <div className="mt-4 grid gap-2">
        {choices.map((choice) => {
          const selected = picked === choice.id;
          const showCorrect = revealed && choice.id === current.id;
          const showWrong = revealed && selected && choice.id !== current.id;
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

      {picked ? (
        <p className="mt-3 text-[14px] text-[#3d6b5a]">
          {correct ? "Nice — you’ll see that on a board today." : "Close — the match is highlighted."}
        </p>
      ) : null}

      <button
        type="button"
        className="ga-button ga-button-primary mt-6 w-full px-5 py-3 text-base"
        disabled={!picked}
        onClick={advance}
      >
        {last ? "Continue to conversation 2 →" : "Next sign →"}
      </button>
    </section>
  );
}
