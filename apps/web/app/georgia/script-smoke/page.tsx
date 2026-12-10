"use client";

/**
 * QA harness: Day 2 script phonetics without walking the full day loop.
 * Not linked from the tourist hub — open /georgia/script-smoke directly.
 */
import { useMemo, useState } from "react";
import { ScriptSignsStage } from "../components/ScriptSignsStage";
import { GEORGIA_SCRIPT_LESSONS } from "../content/script-lessons";

export default function GeorgiaScriptSmokePage() {
  const lessons = useMemo(
    () => [...GEORGIA_SCRIPT_LESSONS].sort((a, b) => a.day - b.day),
    [],
  );
  const [day, setDay] = useState(2);
  const [done, setDone] = useState(false);
  const lesson = lessons.find((l) => l.day === day);

  return (
    <main className="min-h-dvh bg-[#eef3f0] px-4 py-8 text-[#1c2a24]">
      <div className="mx-auto max-w-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3d6b5a]">QA · script phonetics</p>
        <h1 className="mt-2 font-serif text-3xl font-bold">Script letter smoke</h1>
        <p className="mt-2 text-[14px] text-[#5a7368]">
          Jump to a mid-day script lesson to check clickable letters and phoneme breakdowns.
        </p>
        <label className="mt-4 flex items-center gap-2 text-[14px]">
          Day
          <select
            className="rounded-lg border border-[#1c2a24]/20 bg-white px-2 py-1"
            value={day}
            onChange={(e) => {
              setDay(Number(e.target.value));
              setDone(false);
            }}
          >
            {lessons.map((l) => (
              <option key={l.id} value={l.day}>
                {l.day} · {l.title}
              </option>
            ))}
          </select>
        </label>

        {done ? (
          <section className="ga-sheet mt-6 rounded-xl p-5">
            <p className="text-[15px]">Script stage finished for day {day}.</p>
            <button
              type="button"
              className="ga-button ga-button-primary mt-4 px-4 py-2"
              onClick={() => setDone(false)}
            >
              Replay
            </button>
          </section>
        ) : lesson ? (
          <div className="mt-6" key={`${lesson.id}-replay`}>
            <ScriptSignsStage day={day} scriptLessonId={lesson.id} onDone={() => setDone(true)} />
          </div>
        ) : (
          <p className="mt-6 text-[15px] text-[#8b3a3a]">No script lesson for day {day}.</p>
        )}
      </div>
    </main>
  );
}
