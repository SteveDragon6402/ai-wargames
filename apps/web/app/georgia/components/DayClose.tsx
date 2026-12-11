"use client";

export function DayClose({
  day,
  streak,
  note,
  nextHint,
  goalSummary,
  onAgain,
  onContinue,
  onHub,
}: {
  day: number;
  streak: number;
  note?: string;
  nextHint?: string;
  goalSummary?: string;
  onAgain?: () => void;
  onContinue?: () => void;
  onHub?: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14241c] px-4 text-[#eef6f1] sm:px-6"
      role="dialog"
      aria-label="Day complete"
    >
      <div className="w-full max-w-md text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#8fbfa8]">Day {day} complete</p>
        <p className="mt-4 font-serif text-[5rem] leading-none tabular-nums sm:text-[7rem]">{Math.max(1, streak)}</p>
        <h1 className="mt-3 font-serif text-2xl sm:text-3xl">{streak === 1 ? "day in a row" : "days in a row"}</h1>
        <p className="mt-3 text-[15px] text-[#c5d8cc]">{note ?? "Progress saved."}</p>
        {goalSummary ? <p className="mt-2 text-[14px] text-[#a8d4c0]">{goalSummary}</p> : null}
        {nextHint ? <p className="mt-2 text-[14px] text-[#8fbfa8]">{nextHint}</p> : null}
        <div className="mt-8 flex flex-col gap-3">
          {onContinue ? (
            <button
              type="button"
              onClick={onContinue}
              className="w-full rounded-xl bg-[#e8f3ec] px-6 py-4 text-lg font-bold text-[#14241c]"
            >
              Continue to Day {day + 1} →
            </button>
          ) : (
            <button
              type="button"
              onClick={onHub}
              className="w-full rounded-xl bg-[#e8f3ec] px-6 py-4 text-lg font-bold text-[#14241c]"
            >
              Back to Georgia hub
            </button>
          )}
          {onAgain ? (
            <button
              type="button"
              onClick={onAgain}
              className="w-full rounded-xl border border-[#e8f3ec]/35 px-6 py-3 text-sm font-semibold text-[#e8f3ec]"
            >
              Replay Day {day}
            </button>
          ) : null}
          <a href="/" className="text-sm font-semibold text-[#8fbfa8] underline">
            Mode select
          </a>
          <a href="/home" className="text-sm font-semibold text-[#8fbfa8] underline">
            Open Le Séjour instead
          </a>
        </div>
      </div>
    </div>
  );
}
