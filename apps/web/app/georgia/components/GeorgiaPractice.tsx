"use client";

import { useMemo, useState } from "react";
import {
  englishGlossMatch,
  georgiaAnswerIsAlmost,
  georgiaAnswersMatch,
} from "../lib/answers";
import { buildGeorgiaPracticeDeck } from "../lib/practice-deck";
import { hear } from "../lib/voice";

function playYes() {
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;
  const ctx = new Ctx();
  const now = ctx.currentTime;
  [523.25, 659.25].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    const start = now + i * 0.06;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.06, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.18);
  });
  window.setTimeout(() => void ctx.close(), 500);
}

export function GeorgiaPractice({
  day,
  extra,
  gapIds,
  masteredIds,
  onDone,
}: {
  day: number;
  extra: { ka: string; latin: string; en: string; id?: string }[];
  gapIds?: string[];
  masteredIds?: string[];
  onDone: () => void;
}) {
  const cards = useMemo(
    () => buildGeorgiaPracticeDeck(day, extra, { gapIds, masteredIds }),
    [day, extra, gapIds, masteredIds],
  );
  const [index, setIndex] = useState(0);
  const [taught, setTaught] = useState(false);
  const [typed, setTyped] = useState("");
  const [verdict, setVerdict] = useState<null | "yes" | "almost" | "retry" | "no">(null);
  const [misses, setMisses] = useState(0);
  const card = cards[index];

  function resetCard() {
    setTaught(false);
    setTyped("");
    setVerdict(null);
    setMisses(0);
  }

  if (!card) {
    return (
      <section className="rounded-2xl border border-[#1c2a24]/15 bg-white/80 p-5">
        <h2 className="font-serif text-3xl font-bold">Flashcards</h2>
        <p className="mt-2 text-[15px] text-[#5a7368]">Nothing left to drill. On to the sign.</p>
        <button type="button" className="mt-6 w-full rounded-xl bg-[#1c2a24] px-5 py-3.5 font-bold text-white" onClick={onDone}>
          Reading →
        </button>
      </section>
    );
  }

  const last = index === cards.length - 1;
  /** Lock only after correct or second miss that reveals the line (mirrors LessonStage). */
  const locked = verdict === "yes" || verdict === "no";
  const prompt = card.direction === "from" ? `${card.ka}  ·  ${card.latin}` : card.en;

  function check() {
    if (!typed.trim() || locked) return;
    const right =
      card.direction === "from"
        ? englishGlossMatch(typed, card.en)
        : georgiaAnswersMatch(typed, { latin: card.latin, ka: card.ka, acceptLatin: card.acceptLatin });
    if (right) {
      setVerdict("yes");
      playYes();
      return;
    }
    const nextMisses = misses + 1;
    setMisses(nextMisses);
    if (card.direction === "to" && georgiaAnswerIsAlmost(typed, { latin: card.latin, acceptLatin: card.acceptLatin })) {
      setVerdict("almost");
      return;
    }
    // First miss: restate meaning, keep the box open (same soft path as lesson drills).
    if (nextMisses < 2) {
      setVerdict("retry");
      return;
    }
    setVerdict("no");
  }

  function next() {
    if (last) onDone();
    else {
      resetCard();
      setIndex((n) => n + 1);
    }
  }

  return (
    <section className="rounded-2xl border border-[#1c2a24]/15 bg-white/85 p-5 shadow-sm" aria-label="Flashcards">
      <p className="text-sm tabular-nums text-[#5a7368]">
        {index + 1} of {cards.length}
        {card.srs ? " · review" : ""}
      </p>
      {card.fresh && !taught ? (
        <>
          <p className="mt-3 text-[15px] text-[#5a7368]">A new one — Listen, then type it.</p>
          <h2 className="mt-2 font-serif text-[36px] leading-tight text-[#1c2a24]">{card.ka}</h2>
          <p className="mt-2 font-mono text-[18px] text-[#3d6b5a]">{card.latin}</p>
          <p className="mt-1 text-[16px]">{card.en}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-xl border border-[#1c2a24]/20 bg-white px-4 py-2.5 font-semibold"
              onClick={() => void hear("tutor", card.ka, card.latin)}
            >
              Listen
            </button>
            <button
              type="button"
              className="rounded-xl bg-[#1c2a24] px-5 py-2.5 font-bold text-white"
              onClick={() => setTaught(true)}
            >
              Try it
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-3 text-[15px] text-[#5a7368]">
            {card.direction === "from" ? "What does this mean?" : "How do you say this? (latin)"}
          </p>
          <h2 className="mt-2 font-serif text-[32px] leading-tight text-[#1c2a24]">{prompt}</h2>
          {card.direction === "from" || locked ? (
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className="rounded-xl border border-[#1c2a24]/20 bg-white px-3 py-2 text-[13px] font-semibold"
                onClick={() => void hear("tutor", card.ka, card.latin)}
              >
                Listen
              </button>
            </div>
          ) : null}
          <form
            className="mt-5 flex flex-wrap gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              check();
            }}
          >
            <input
              className="min-w-[16rem] flex-1 rounded-xl border border-[#1c2a24]/25 bg-white px-3 py-2.5 text-[16px]"
              value={typed}
              disabled={locked}
              aria-label={card.direction === "from" ? "Type the English" : "Type the Georgian (latin)"}
              placeholder={card.direction === "from" ? "Type the English" : "Type latin"}
              onChange={(event) => {
                setTyped(event.target.value);
                if (verdict === "almost" || verdict === "retry") setVerdict(null);
              }}
            />
            {locked ? null : (
              <button type="submit" className="rounded-xl bg-[#1c2a24] px-4 py-2.5 font-bold text-white">
                Check
              </button>
            )}
          </form>
          {verdict === "yes" ? (
            <p className="mt-3 text-[16px] text-emerald-900">
              Yes. {card.direction === "from" ? card.en : `${card.latin} · ${card.ka}`}
            </p>
          ) : null}
          {verdict === "almost" ? <p className="mt-3 text-[16px] text-amber-900">Almost. One letter is off.</p> : null}
          {verdict === "retry" ? (
            <p className="mt-3 text-[16px] text-amber-950">
              {card.direction === "from" ? (
                "Not that gloss — think of the English for this line. Try again."
              ) : (
                <>
                  Meaning: <strong>{card.en}</strong>. Try again without the full answer.
                </>
              )}
            </p>
          ) : null}
          {verdict === "no" ? (
            <p className="mt-3 text-[16px]">
              Meaning: <strong>{card.en}</strong>. The line is{" "}
              <strong className="font-mono">{card.direction === "from" ? card.en : card.latin}</strong>
              {card.direction === "to" ? <span> · {card.ka}</span> : null}.
            </p>
          ) : null}
          {locked ? (
            <button type="button" className="mt-6 w-full rounded-xl bg-[#1c2a24] px-5 py-3.5 font-bold text-white" onClick={next}>
              {last ? "Reading →" : "Next"}
            </button>
          ) : null}
        </>
      )}
    </section>
  );
}
