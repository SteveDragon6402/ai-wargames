"use client";

import { useState } from "react";
import type { GeorgiaReading } from "../content/readings";
import { englishGlossMatch, georgiaAnswersMatch, normalizeLatin } from "../lib/answers";

/** Hide English gloss until after the attempt (signs stay in Georgian/latin first). */
export function ReadingPanel({ reading, onDone }: { reading: GeorgiaReading; onDone: () => void }) {
  const [typed, setTyped] = useState("");
  const [verdict, setVerdict] = useState<null | "yes" | "retry" | "no">(null);
  const [misses, setMisses] = useState(0);
  const locked = verdict === "yes" || verdict === "no";

  function check() {
    if (!typed.trim() || locked) return;
    let ok = false;
    if (reading.ask === "latin") {
      ok = georgiaAnswersMatch(typed, {
        latin: reading.expectLatin ?? "",
        acceptLatin: reading.acceptLatin,
      });
    } else {
      const expect = reading.expectEn ?? "";
      ok =
        englishGlossMatch(typed, expect) ||
        (reading.acceptLatin ?? []).some((form) => normalizeLatin(typed) === normalizeLatin(form));
    }
    if (ok) {
      setVerdict("yes");
      return;
    }
    const nextMisses = misses + 1;
    setMisses(nextMisses);
    // First miss: restate without dumping the answer (mirrors LessonStage).
    if (nextMisses < 2) {
      setVerdict("retry");
      return;
    }
    setVerdict("no");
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
            if (verdict === "retry") setVerdict(null);
          }}
        />
        {!locked ? (
          <button type="submit" className="rounded-xl bg-[#1c2a24] px-4 py-2.5 font-bold text-white">
            Check
          </button>
        ) : null}
      </form>

      {verdict === "yes" ? <p className="mt-3 text-[16px] text-emerald-900">Got it.</p> : null}
      {verdict === "retry" ? (
        <p className="mt-3 text-[16px] text-amber-950">
          {reading.ask === "latin"
            ? "Read the sign again — pick the latin that matches. Try once more."
            : "Read the sign again — answer in English terms from what you see. Try once more."}
        </p>
      ) : null}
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
