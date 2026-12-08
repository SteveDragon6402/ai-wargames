"use client";

import { useMemo, useState } from "react";
import { buildCheckpoint, checkCheckpointAnswer, type CheckpointItem } from "../lib/checkpoints";
import { showEnglishGloss } from "../lib/aids";

export function Checkpoint({
  day,
  onDone,
}: {
  day: number;
  onDone: (score: { correct: number; total: number }) => void;
}) {
  const items = useMemo(() => buildCheckpoint(day), [day]);
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [correct, setCorrect] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const showEn = showEnglishGloss(day);
  const item: CheckpointItem | undefined = items[index];

  function submit() {
    if (!item) return;
    const ok = checkCheckpointAnswer(item, typed);
    const nextCorrect = correct + (ok ? 1 : 0);
    setCorrect(nextCorrect);
    setFeedback(ok ? "Good." : `Aim: ${item.expectLatin}`);
    setTyped("");
    window.setTimeout(() => {
      setFeedback(null);
      if (index + 1 >= items.length) {
        onDone({ correct: nextCorrect, total: items.length });
      } else {
        setIndex((n) => n + 1);
      }
    }, ok ? 450 : 900);
  }

  if (!item) {
    return (
      <section className="ga-sheet rounded-xl p-5">
        <p>No checkpoint items.</p>
        <button type="button" className="ga-button ga-button-primary mt-3" onClick={() => onDone({ correct: 0, total: 0 })}>
          Continue
        </button>
      </section>
    );
  }

  return (
    <section className="ga-sheet rounded-xl p-5" aria-label={`Day ${day} checkpoint`}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#3d6b5a]">
        Checkpoint · Day {day}
      </p>
      <h2 className="ga-display mt-2 text-[1.7rem] text-[#1c2a24]">Quick recall</h2>
      <p className="mt-1 text-[13px] text-[#5a7368]">
        {index + 1} / {items.length}
        {showEn ? "" : " · english glosses off"}
      </p>
      <p className="mt-4 text-[28px] leading-none text-[#1c2a24]" lang="ka">
        {item.ka}
      </p>
      {showEn ? <p className="mt-2 text-[15px] text-[#31443b]">{item.en}</p> : null}
      <p className="mt-3 text-[14px] text-[#5a7368]">{item.promptEn}</p>
      <input
        className="mt-3 w-full rounded-md border border-[#1c2a24]/25 bg-white px-3 py-2.5 text-[16px]"
        value={typed}
        placeholder="Type latin…"
        onChange={(e) => setTyped(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            submit();
          }
        }}
      />
      {feedback ? <p className="mt-2 text-[14px] text-[#3d6b5a]">{feedback}</p> : null}
      <button type="button" className="ga-button ga-button-primary mt-4" onClick={submit} disabled={!typed.trim()}>
        Check
      </button>
    </section>
  );
}
