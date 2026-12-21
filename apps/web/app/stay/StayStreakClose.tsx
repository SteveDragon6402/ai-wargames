"use client";

import { useEffect, useState } from "react";
import type { StayExamKind, StayPack } from "@/lib/stay/types";

export function StayStreakClose({
  pack,
  streak,
  previousStreak,
  examKind,
  onKeepPlaying,
}: {
  pack: StayPack;
  streak: number;
  previousStreak: number;
  examKind: StayExamKind | null;
  onKeepPlaying?: () => void;
}) {
  const [shown, setShown] = useState(previousStreak);
  const host = pack.id === "espanol" ? "Doña Carmen" : "Frau Keller";
  const examName = pack.id === "espanol" ? "DELE A1" : "Goethe A1";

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
          {examKind
            ? `Your weekly ${examName} checkpoint exam is ready on the hub.`
            : `${host} will have breakfast tomorrow. Your session is saved on this browser.`}
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <a
            href={examKind ? `${pack.examHref}?kind=${examKind}` : pack.vocabHref}
            className="w-full rounded-xl bg-[#f4e7cf] px-6 py-4 text-lg font-bold text-[#231b12] hover:bg-white"
          >
            {examKind ? "Continue to the week exam →" : "Continue to evening cards →"}
          </a>
          {onKeepPlaying ? (
            <button
              type="button"
              onClick={onKeepPlaying}
              className="w-full rounded-xl border border-[#f4e7cf]/35 px-6 py-3 text-sm font-semibold text-[#f4e7cf] hover:bg-white/10"
            >
              Stay in {pack.town}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
