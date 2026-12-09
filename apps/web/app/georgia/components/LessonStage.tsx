"use client";

import { useMemo, useState } from "react";
import type { GeorgiaLesson } from "../content/lessons";
import { georgiaAnswerIsAlmost, georgiaAnswersMatch } from "../lib/answers";
import { hear } from "../lib/voice";

/**
 * Short lesson: vocab on separate lines by usage, Listen on every item,
 * then brief “what would you say?” drills with soft hints (not full answers).
 */
export function LessonStage({
  lesson,
  sceneAim,
  onDone,
}: {
  lesson: GeorgiaLesson;
  /** One-line bridge into the day's conversation. */
  sceneAim?: string;
  onDone: () => void;
}) {
  const [phase, setPhase] = useState<"words" | "drills">("words");
  const [drillIndex, setDrillIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [verdict, setVerdict] = useState<null | "yes" | "almost" | "retry" | "no">(null);
  const [showSoftHint, setShowSoftHint] = useState(false);
  const [misses, setMisses] = useState(0);

  const groups = useMemo(() => {
    const map = new Map<string, typeof lesson.examples>();
    for (const ex of lesson.examples) {
      const list = map.get(ex.usage) ?? [];
      list.push(ex);
      map.set(ex.usage, list);
    }
    return [...map.entries()];
  }, [lesson.examples]);

  const drill = lesson.drills[drillIndex];
  /** Lock only after a correct answer or a second miss that reveals the line. */
  const locked = verdict === "yes" || verdict === "no";

  function checkDrill() {
    if (!drill || !typed.trim() || locked) return;
    const ok = georgiaAnswersMatch(typed, {
      latin: drill.expectLatin,
      ka: drill.expectKa,
      acceptLatin: drill.acceptLatin,
    });
    if (ok) {
      setVerdict("yes");
      return;
    }
    const next = misses + 1;
    setMisses(next);
    if (georgiaAnswerIsAlmost(typed, { latin: drill.expectLatin, acceptLatin: drill.acceptLatin })) {
      setVerdict("almost");
      return;
    }
    // First miss: restate meaning, keep the box open so they can retry.
    if (next < 2) {
      setVerdict("retry");
      return;
    }
    setVerdict("no");
  }

  function nextDrill() {
    if (drillIndex >= lesson.drills.length - 1) {
      onDone();
      return;
    }
    setDrillIndex((n) => n + 1);
    setTyped("");
    setVerdict(null);
    setShowSoftHint(false);
    setMisses(0);
  }

  if (phase === "words") {
    return (
      <section className="rounded-2xl border border-[#1c2a24]/15 bg-white/85 p-5 shadow-sm" aria-label="Today's lesson">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#3d6b5a]">Lesson</p>
        <h2 className="mt-2 font-serif text-3xl font-bold text-[#1c2a24]">{lesson.title}</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[#31443b]">{lesson.teach}</p>
        {lesson.whyTip ? (
          <p className="mt-3 rounded-lg border border-[#3d6b5a]/25 bg-[rgba(217,235,224,.45)] px-3 py-2 text-[13px] leading-snug text-[#31443b]">
            <span className="font-semibold text-[#3d6b5a]">Why · </span>
            {lesson.whyTip}
          </p>
        ) : null}

        <div className="mt-5 space-y-5">
          {groups.map(([usage, items]) => (
            <div key={usage}>
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#5a7368]">{usage}</p>
              <ul className="mt-2 space-y-2">
                {items.map((ex) => (
                  <li
                    key={`${usage}-${ex.latin}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#1c2a24]/10 bg-[#f4faf6] px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-[22px] font-semibold leading-tight text-[#1c2a24]">{ex.ka}</p>
                      <p className="font-mono text-[14px] text-[#3d6b5a]">{ex.latin}</p>
                      <p className="text-[13px] text-[#5a7368]">{ex.en}</p>
                    </div>
                    <button
                      type="button"
                      className="shrink-0 rounded-lg border border-[#1c2a24]/20 bg-white px-3 py-2 text-[13px] font-semibold text-[#31443b]"
                      onClick={() => void hear("tutor", ex.ka, ex.latin)}
                    >
                      Listen
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="mt-4 text-[13px] text-[#5a7368]">Type latin in the conversation. Mkhedruli is for recognition and Listen.</p>
        {sceneAim ? (
          <p className="mt-3 rounded-xl bg-[#e8efe9] px-3 py-2 text-[14px] text-[#31443b]">
            In the conversation, try to… {sceneAim}
          </p>
        ) : null}
        <button
          type="button"
          className="mt-6 w-full rounded-xl bg-[#1c2a24] px-5 py-3.5 text-[16px] font-bold text-[#eef6f1]"
          onClick={() => {
            if (!lesson.drills.length) onDone();
            else setPhase("drills");
          }}
        >
          {lesson.drills.length ? "Quick drills →" : "Start conversation →"}
        </button>
      </section>
    );
  }

  if (!drill) {
    return (
      <section className="rounded-2xl border border-[#1c2a24]/15 bg-white/85 p-5">
        <button type="button" className="w-full rounded-xl bg-[#1c2a24] px-5 py-3.5 font-bold text-white" onClick={onDone}>
          Start conversation →
        </button>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-[#1c2a24]/15 bg-white/85 p-5 shadow-sm" aria-label="Lesson drills">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#3d6b5a]">
        What would you say? · {drillIndex + 1}/{lesson.drills.length}
      </p>
      <h2 className="mt-3 font-serif text-[26px] leading-snug text-[#1c2a24]">{drill.promptEn}</h2>
      <form
        className="mt-5 space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          checkDrill();
        }}
      >
        <textarea
          className="min-h-[72px] w-full resize-none rounded-xl border border-[#1c2a24]/25 bg-white px-3.5 py-3 text-[16px]"
          value={typed}
          disabled={locked}
          placeholder="Type latin"
          aria-label="Type your line"
          onChange={(event) => {
            setTyped(event.target.value);
            if (verdict === "almost" || verdict === "retry") setVerdict(null);
          }}
        />
        <div className="flex flex-wrap gap-2">
          {!locked ? (
            <button type="submit" className="rounded-xl bg-[#1c2a24] px-4 py-2.5 text-[15px] font-bold text-white">
              Check
            </button>
          ) : null}
          <button
            type="button"
            className="rounded-xl border border-[#1c2a24]/20 bg-white px-4 py-2.5 text-[14px] font-semibold"
            onClick={() => setShowSoftHint((v) => !v)}
          >
            {showSoftHint ? "Hide hint" : "Soft hint"}
          </button>
        </div>
      </form>

      {showSoftHint ? <p className="mt-3 text-[14px] text-[#3d6b5a]">{drill.softHint}</p> : null}

      {verdict === "yes" ? (
        <p className="mt-4 text-[16px] text-emerald-900">
          Yes — <span className="font-mono">{drill.expectLatin}</span>
          {drill.expectKa ? <span> · {drill.expectKa}</span> : null}
        </p>
      ) : null}
      {verdict === "almost" ? <p className="mt-4 text-[16px] text-amber-900">Almost — one letter is off. Try again.</p> : null}
      {verdict === "retry" ? (
        <p className="mt-4 text-[16px] text-amber-950">
          {drill.meaningEn} Soft hint if you need it — try again without the full answer.
        </p>
      ) : null}
      {verdict === "no" ? (
        <p className="mt-4 text-[16px] text-[#1c2a24]">
          {drill.meaningEn} The line is <strong className="font-mono">{drill.expectLatin}</strong>
          {drill.expectKa ? <span> · {drill.expectKa}</span> : null}.
        </p>
      ) : null}

      {locked ? (
        <button type="button" className="mt-6 w-full rounded-xl bg-[#1c2a24] px-5 py-3.5 font-bold text-white" onClick={nextDrill}>
          {drillIndex >= lesson.drills.length - 1 ? "Start conversation →" : "Next drill →"}
        </button>
      ) : null}
    </section>
  );
}
