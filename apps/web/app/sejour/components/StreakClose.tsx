"use client";

import { useEffect, useState } from "react";

export function StreakClose({
  streak,
  previousStreak,
  examReady,
  onKeepPlaying,
}: {
  streak: number;
  previousStreak: number;
  examReady: boolean;
  onKeepPlaying?: () => void;
}) {
  const [shown, setShown] = useState(previousStreak);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(streak);
      return;
    }
    const id = window.setTimeout(() => setShown(streak), 420);
    return () => window.clearTimeout(id);
  }, [previousStreak, streak]);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#231b12] px-4 text-[#fbf7ee] sm:px-6"
      role="dialog"
      aria-label="Day complete"
    >
      <div className="w-full max-w-md text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-amber-200">Day complete</p>
        <p
          className="mt-4 font-serif text-[5rem] leading-none tabular-nums transition-transform duration-500 sm:text-[7.5rem]"
          style={{ transform: shown === streak ? "scale(1)" : "scale(0.82)" }}
        >
          {shown}
        </p>
        <h1 className="mt-3 font-serif text-2xl sm:text-3xl">{streak === 1 ? "day in a row" : "days in a row"}</h1>
        <p className="mt-3 text-[15px] text-[#e7d7c0]">
          {examReady
            ? "Your weekly DELF A1 checkpoint exam is ready on the Course Hub!"
            : "Madame will have the coffee on tomorrow. Your session is saved on this browser."}
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <a
            href={examReady ? "/course" : "/course/vocab"}
            className="w-full rounded-xl bg-[#f4e7cf] px-6 py-4 text-lg font-bold text-[#231b12] hover:bg-white transition"
          >
            {examReady ? "Continue to Course Hub & Weekly Exam →" : "Continue to Post-Day Vocab / Course Hub →"}
          </a>
          {onKeepPlaying ? (
            <button
              type="button"
              onClick={onKeepPlaying}
              className="w-full rounded-xl border border-[#f4e7cf]/35 px-6 py-3 text-sm font-semibold text-[#f4e7cf] hover:bg-white/10 transition"
            >
              Stay in Saint-Aubin (Next Morning)
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
