"use client";

import { useMemo, useState } from "react";
import {
  evaluateFlashcardCheck,
  type FlashcardCheckVerdict,
} from "../lib/flashcard-check";
import type { GeorgiaPhrase } from "../lib/save";
import { hear } from "../lib/voice";

function playYes() {
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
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

export function Phrasebook({
  phrases,
  onClose,
  onAdd,
}: {
  phrases: GeorgiaPhrase[];
  onClose: () => void;
  onAdd: (latin: string, en: string, ka?: string) => void | Promise<unknown>;
}) {
  const [mode, setMode] = useState<"browse" | "practice">("browse");
  const [latin, setLatin] = useState("");
  const [en, setEn] = useState("");
  const [ka, setKa] = useState("");
  const [addNote, setAddNote] = useState<string | null>(null);

  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [verdict, setVerdict] = useState<FlashcardCheckVerdict | null>(null);
  const [feedback, setFeedback] = useState("");
  const [misses, setMisses] = useState(0);
  const [blankMisses, setBlankMisses] = useState(0);

  const deck = useMemo(
    () => [...phrases].filter((p) => p.latin.trim() && p.en.trim()),
    [phrases],
  );
  const card = deck[index];
  const locked = verdict === "yes" || verdict === "no";
  const soft =
    verdict === "almost" || verdict === "retry" || verdict === "retry2" || verdict === "blank";

  function resetPracticeCard() {
    setTyped("");
    setVerdict(null);
    setFeedback("");
    setMisses(0);
    setBlankMisses(0);
  }

  function startPractice() {
    setMode("practice");
    setIndex(0);
    resetPracticeCard();
  }

  function checkPractice() {
    if (!card || locked) return;
    const result = evaluateFlashcardCheck({
      typed,
      card: {
        direction: "to",
        latin: card.latin,
        ka: card.ka,
        en: card.en,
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

  function nextPractice() {
    if (index >= deck.length - 1) {
      setMode("browse");
      resetPracticeCard();
      return;
    }
    resetPracticeCard();
    setIndex((n) => n + 1);
  }

  return (
    <div
      className="fixed inset-0 z-30 flex items-end justify-center bg-[#1c2a24]/55 p-3 sm:items-center sm:p-4"
      role="dialog"
      aria-label="Phrasebook"
    >
      <div className="ga-sheet flex max-h-[min(88dvh,var(--vv-height,88dvh))] w-full max-w-lg flex-col overflow-hidden rounded-xl p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-lg">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="ga-display text-[24px] leading-tight text-[#1c2a24] sm:text-[28px]">Phrasebook</h2>
            <p className="mt-0.5 text-[13px] text-[#5a7368]">{phrases.length} saved</p>
          </div>
          <button type="button" className="inline-flex min-h-11 items-center text-[15px] font-semibold text-[#3d6b5a] underline" onClick={onClose}>
            Close
          </button>
        </div>

        {mode === "browse" ? (
          <>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className="ga-button ga-button-primary"
                disabled={!deck.length}
                onClick={startPractice}
              >
                Practice
              </button>
            </div>

            <ul className="mt-3 min-h-0 flex-1 space-y-2 overflow-auto">
              {phrases.length ? (
                phrases.map((phrase) => (
                  <li key={phrase.id} className="rounded-lg border border-[#1c2a24]/10 bg-white/70 p-3">
                    <p className="font-mono text-[18px] leading-snug text-[#1c2a24]">{phrase.latin}</p>
                    {phrase.ka ? (
                      <p className="mt-0.5 text-[16px] text-[#31443b]" lang="ka">
                        {phrase.ka}
                      </p>
                    ) : null}
                    <p className="mt-1 text-[15px] text-[#31443b]">{phrase.en}</p>
                    <p className="mt-1 text-[12px] text-[#5a7368]">
                      {phrase.source}
                      {phrase.day ? ` · day ${phrase.day}` : ""}
                    </p>
                    <button
                      type="button"
                      className="ga-button mt-2 text-[13px]"
                      onClick={() => void hear("tutor", phrase.ka || phrase.latin, phrase.latin)}
                    >
                      Hear
                    </button>
                  </li>
                ))
              ) : (
                <li className="rounded-lg bg-white/50 p-3 text-[15px] text-[#5a7368]">
                  No phrases yet — curriculum seed loads on first open; you can also highlight a line or finish a
                  day to collect more.
                </li>
              )}
            </ul>

            <form
              className="mt-3 space-y-2 border-t border-[#1c2a24]/10 pt-3"
              onSubmit={(event) => {
                event.preventDefault();
                if (!latin.trim() || !en.trim()) {
                  setAddNote("Need latin and English.");
                  return;
                }
                void Promise.resolve(onAdd(latin.trim(), en.trim(), ka.trim() || undefined)).then((outcome) => {
                  const added =
                    outcome && typeof outcome === "object" && "added" in outcome
                      ? Boolean((outcome as { added?: boolean }).added)
                      : true;
                  if (added) {
                    setLatin("");
                    setEn("");
                    setKa("");
                    setAddNote("Added.");
                  } else {
                    setAddNote("Already in the phrasebook.");
                  }
                });
              }}
            >
              <p className="text-[13px] font-semibold uppercase tracking-wide text-[#5a7368]">Add a phrase</p>
              <input
                className="w-full rounded-md border border-[#1c2a24]/25 bg-white px-3 py-2 text-[15px]"
                value={latin}
                placeholder="latin Georgian"
                aria-label="latin Georgian"
                onChange={(event) => {
                  setLatin(event.target.value);
                  setAddNote(null);
                }}
              />
              <input
                className="w-full rounded-md border border-[#1c2a24]/25 bg-white px-3 py-2 text-[15px]"
                value={en}
                placeholder="English"
                aria-label="English"
                onChange={(event) => {
                  setEn(event.target.value);
                  setAddNote(null);
                }}
              />
              <input
                className="w-full rounded-md border border-[#1c2a24]/25 bg-white px-3 py-2 text-[15px]"
                value={ka}
                placeholder="Mkhedruli (optional)"
                aria-label="Mkhedruli optional"
                onChange={(event) => setKa(event.target.value)}
              />
              <button type="submit" className="ga-button ga-button-primary w-full">
                Save phrase
              </button>
              {addNote ? <p className="text-[13px] text-[#3d6b5a]">{addNote}</p> : null}
            </form>
          </>
        ) : (
          <div className="mt-3 min-h-0 flex-1 overflow-auto">
            {!card ? (
              <p className="text-[15px] text-[#5a7368]">Nothing to drill — add a phrase first.</p>
            ) : (
              <>
                <p className="text-sm tabular-nums text-[#5a7368]">
                  {index + 1} of {deck.length}
                </p>
                <p className="mt-3 text-[15px] text-[#5a7368]">How do you say this? (latin)</p>
                <h3 className="ga-display mt-2 text-[28px] leading-tight">{card.en}</h3>
                <form
                  className="mt-4 flex flex-wrap gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    checkPractice();
                  }}
                >
                  <input
                    className="min-w-0 flex-1 rounded-xl border border-[#1c2a24]/25 bg-white px-3 py-2.5 text-[16px]"
                    value={typed}
                    disabled={locked}
                    aria-label="Type the Georgian (latin)"
                    placeholder="Type latin"
                    onChange={(event) => {
                      setTyped(event.target.value);
                      if (soft) {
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
                {verdict === "yes" ? <p className="mt-3 text-[16px] text-emerald-900">{feedback}</p> : null}
                {soft ? <p className="mt-3 text-[16px] text-amber-950">{feedback}</p> : null}
                {verdict === "no" ? (
                  <p className="mt-3 text-[16px]">
                    Meaning: <strong>{card.en}</strong>. The line is{" "}
                    <strong className="font-mono">{card.latin}</strong>
                    {card.ka ? <span> · {card.ka}</span> : null}.
                  </p>
                ) : null}
                {locked ? (
                  <button
                    type="button"
                    className="mt-5 w-full rounded-xl bg-[#1c2a24] px-5 py-3.5 font-bold text-white"
                    onClick={nextPractice}
                  >
                    {index >= deck.length - 1 ? "Back to list" : "Next"}
                  </button>
                ) : null}
              </>
            )}
            <button
              type="button"
              className="mt-4 text-[14px] font-semibold text-[#3d6b5a] underline"
              onClick={() => {
                setMode("browse");
                resetPracticeCard();
              }}
            >
              Back to phrasebook
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
