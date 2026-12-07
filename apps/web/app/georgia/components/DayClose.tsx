"use client";

export function DayClose({
  day,
  streak,
  onAgain,
}: {
  day: number;
  streak: number;
  onAgain?: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14241c] px-6 text-[#eef6f1]"
      role="dialog"
      aria-label="Day complete"
    >
      <div className="w-full max-w-md text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#8fbfa8]">Day {day} complete</p>
        <p className="mt-4 font-serif text-[7rem] leading-none tabular-nums">{streak}</p>
        <h1 className="mt-3 font-serif text-3xl">{streak === 1 ? "day in a row" : "days in a row"}</h1>
        <p className="mt-3 text-[15px] text-[#c5d8cc]">
          Flight, taxi, and hotel desk are saved. Tomorrow: settle into the room and breakfast.
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <a
            href="/"
            className="w-full rounded-xl bg-[#e8f3ec] px-6 py-4 text-lg font-bold text-[#14241c]"
          >
            Back to mode select
          </a>
          {onAgain ? (
            <button
              type="button"
              onClick={onAgain}
              className="w-full rounded-xl border border-[#e8f3ec]/35 px-6 py-3 text-sm font-semibold text-[#e8f3ec]"
            >
              Replay Day 1
            </button>
          ) : null}
          <a href="/home" className="text-sm font-semibold text-[#8fbfa8] underline">
            Open Le Séjour instead
          </a>
        </div>
      </div>
    </div>
  );
}
