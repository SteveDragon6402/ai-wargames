"use client";

import { useState } from "react";
import type { GeorgiaReading } from "../content/readings";
import { englishGlossMatch, normalizeLatin } from "../lib/answers";
import {
  evaluateFlashcardCheck,
  type FlashcardCheckVerdict,
} from "../lib/flashcard-check";

/** Hide English gloss until after the attempt (signs stay in Georgian/latin first). */
export function ReadingPanel({ reading, onDone }: { reading: GeorgiaReading; onDone: () => void }) {
  const [typed, setTyped] = useState("");
  const [verdict, setVerdict] = useState<FlashcardCheckVerdict | null>(null);
  const [feedback, setFeedback] = useState("");
  const [misses, setMisses] = useState(0);
  const [blankMisses, setBlankMisses] = useState(0);
  const locked = verdict === "yes" || verdict === "no";
  const softVerdict =
    verdict === "almost" || verdict === "retry" || verdict === "retry2" || verdict === "blank";

  function check() {
    if (locked) return;
    if (reading.ask === "latin") {
      const result = evaluateFlashcardCheck({
        typed,
        card: {
          direction: "to",
          latin: reading.expectLatin ?? "",
          ka: "",
          en: reading.glossEn,
          acceptLatin: reading.acceptLatin,
        },
        misses,
        blankMisses,
      });
      setMisses(result.misses);
      setBlankMisses(result.blankMisses);
      setVerdict(result.verdict);
      setFeedback(result.feedback);
      return;
    }
    if (!typed.trim()) {
      const nextBlank = blankMisses + 1;
      setBlankMisses(nextBlank);
      if (nextBlank < 2) {
        setVerdict("blank");
        setFeedback("Your answer is blank — try again.");
        return;
      }
      setVerdict("no");
      setFeedback("");
      return;
    }
    const expect = reading.expectEn ?? "";
    const ok =
      englishGlossMatch(typed, expect) ||
      (reading.acceptLatin ?? []).some((form) => normalizeLatin(typed) === normalizeLatin(form));
    if (ok) {
      setVerdict("yes");
      setFeedback("");
      return;
    }
    const nextMisses = misses + 1;
    setMisses(nextMisses);
    if (nextMisses >= 3) {
      setVerdict("no");
      setFeedback("");
      return;
    }
    setVerdict(nextMisses === 1 ? "retry" : "retry2");
    setFeedback(nextMisses === 1 ? "Not quite — try again." : "Still not it — try one more time.");
  }

  return (
    <section className="rounded-2xl border border-[#1c2a24]/15 bg-white/85 p-5 shadow-sm" aria-label="Reading">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#3d6b5a]">Sign / reading</p>
      <h2 className="mt-2 font-serif text-3xl font-bold text-[#1c2a24]">{reading.title}</h2>
      <p className="mt-2 text-[14px] text-[#5a7368]">
        Read the Mkhedruli first. Latin and English stay hidden until you try.
      </p>

      <div className="mt-5 rounded-xl border border-[#1c2a24]/10 bg-[#14241c] px-4 py-5 text-[#eef6f1]">
        <p className="text-[26px] leading-relaxed tracking-wide">{reading.bodyKa}</p>
        {locked ? <p className="mt-3 font-mono text-[14px] text-[#8fbfa8]">{reading.bodyLatin}</p> : null}
        {locked ? <p className="mt-2 text-[14px] text-[#c5d8cc]">{reading.glossEn}</p> : null}
      </div>

      <p className="mt-5 text-[15px] font-semibold text-[#31443b]">{reading.promptEn}</p>
      <form
        className="mt-3 flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          check();
        }}
      >
        <input
          className="min-w-[14rem] flex-1 rounded-xl border border-[#1c2a24]/25 bg-white px-3 py-2.5 text-[16px]"
          value={typed}
          disabled={locked}
          aria-label="Reading answer"
          placeholder={reading.ask === "latin" ? "Type latin" : "Type answer"}
          onChange={(event) => {
            setTyped(event.target.value);
            if (softVerdict) {
              setVerdict(null);
              setFeedback("");
            }
          }}
        />
        {!locked ? (
          <button type="submit" className="rounded-xl bg-[#1c2a24] px-4 py-2.5 font-bold text-white">
            Check
          </button>
        ) : null}
      </form>

      {verdict === "yes" ? <p className="mt-3 text-[16px] text-emerald-900">Got it.</p> : null}
      {softVerdict ? <p className="mt-3 text-[16px] text-amber-950">{feedback}</p> : null}
      {verdict === "no" ? (
        <p className="mt-3 text-[16px]">
          Meaning: <strong>{reading.glossEn}</strong>. Answer:{" "}
          <strong className="font-mono">
            {reading.ask === "latin" ? reading.expectLatin : reading.expectEn}
          </strong>
        </p>
      ) : null}

      {locked ? (
        <button
          type="button"
          className="mt-6 w-full rounded-xl bg-[#1c2a24] px-5 py-3.5 font-bold text-white"
          onClick={onDone}
        >
          Finish day →
        </button>
      ) : null}
    </section>
  );
}
