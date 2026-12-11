"use client";

import { useMemo, useState } from "react";
import {
  evaluateFlashcardCheck,
  type FlashcardCheckVerdict,
} from "../lib/flashcard-check";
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
  const [verdict, setVerdict] = useState<FlashcardCheckVerdict | null>(null);
  const [feedback, setFeedback] = useState("");
  const [misses, setMisses] = useState(0);
  const [blankMisses, setBlankMisses] = useState(0);
  const card = cards[index];

  function resetCard() {
    setTaught(false);
    setTyped("");
    setVerdict(null);
    setFeedback("");
    setMisses(0);
    setBlankMisses(0);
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
  /** Lock after correct or reveal (3rd wrong / 2nd blank). */
  const locked = verdict === "yes" || verdict === "no";
  // Script recycle: Mkhedruli only → type latin. Spoken from: ka·latin → English. to: EN → latin.
  const prompt = card.script
    ? card.ka
    : card.direction === "from"
      ? `${card.ka}  ·  ${card.latin}`
      : card.en;

  function check() {
    if (locked) return;
    const result = evaluateFlashcardCheck({
      typed,
      card: {
        direction: card.direction,
        latin: card.latin,
        ka: card.ka,
        en: card.en,
        acceptLatin: card.acceptLatin,
      },
      misses,
      blankMisses,
    });
    setMisses(result.misses);
    setBlankMisses(result.blankMisses);
    setVerdict(result.verdict);
    setFeedback(result.feedback);
    if (result.playYes) playYes();
  }

  function next() {
    if (last) onDone();
    else {
      resetCard();
      setIndex((n) => n + 1);
    }
  }

  const softVerdict =
    verdict === "almost" || verdict === "retry" || verdict === "retry2" || verdict === "blank";

  return (
    <section className="rounded-2xl border border-[#1c2a24]/15 bg-white/85 p-5 shadow-sm" aria-label="Flashcards">
      <p className="text-sm tabular-nums text-[#5a7368]">
        {index + 1} of {cards.length}
        {card.script ? " · sign" : card.srs ? " · review" : ""}
      </p>
      {card.fresh && !taught ? (
        <>
          <p className="mt-3 text-[15px] text-[#5a7368]">A new one — Listen, then type it.</p>
          <h2 className="mt-2 break-words font-serif text-[28px] leading-tight text-[#1c2a24] sm:text-[36px]">{card.ka}</h2>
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
            {card.script
              ? "Sign recognition — type the latin"
              : card.direction === "from"
                ? "What does this mean?"
                : "How do you say this? (latin)"}
          </p>
          <h2
            className="mt-2 break-words font-serif text-[26px] leading-tight text-[#1c2a24] sm:text-[32px]"
            lang={card.script || card.direction === "from" ? "ka" : undefined}
          >
            {prompt}
          </h2>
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
              className="min-w-0 flex-1 rounded-xl border border-[#1c2a24]/25 bg-white px-3 py-2.5 text-[16px]"
              value={typed}
              disabled={locked}
              aria-label={
                card.script ? "Type the latin" : card.direction === "from" ? "Type the English" : "Type the Georgian (latin)"
              }
              placeholder={
                card.script ? "Type latin" : card.direction === "from" ? "Type the English" : "Type latin"
              }
              onChange={(event) => {
                setTyped(event.target.value);
                if (softVerdict) {
                  setVerdict(null);
                  setFeedback("");
                }
              }}
            />
            {locked ? null : (
              <button type="submit" className="rounded-xl bg-[#1c2a24] px-4 py-2.5 font-bold text-white">
                Check
              </button>
            )}
          </form>
          {verdict === "yes" ? (
            <p className="mt-3 text-[16px] text-emerald-900">{feedback}</p>
          ) : null}
          {softVerdict ? (
            <p className="mt-3 text-[16px] text-amber-950">{feedback}</p>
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
              {last ? (day === 1 ? "Reading →" : "Finish flashcards →") : "Next"}
            </button>
          ) : null}
        </>
      )}
    </section>
  );
}
