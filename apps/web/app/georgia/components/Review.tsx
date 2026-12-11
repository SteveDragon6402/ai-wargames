"use client";

import { useEffect, useRef, useState } from "react";
import { georgiaAnswersMatch } from "../lib/answers";
import {
  acceptLatinForTouristLine,
  canonicalizeTouristLatin,
  forcePureTouristLatin,
  isPureTouristLatin,
} from "../lib/review-canon";
import { hear } from "../lib/voice";
import { Coach } from "./Coach";
import { bindReviewAsk } from "./SelectionMenu";

export interface GeorgiaReviewLine {
  role: "you" | "them";
  text: string;
  pointed?: string;
}

interface ReviewData {
  glosses: { index: number; en: string }[];
  yours: { index: number; said: string; note: string; en?: string }[];
  analysis: string;
  phrases: { latin: string; en: string; ka?: string }[];
  tip: string;
  error?: string;
  practice?: { topic: string; said: string; correct: string }[];
  englishFixes?: { latin: string; en: string; ka?: string }[];
}

function sameLatin(typed: string, target: string): boolean {
  const correct = canonicalizeTouristLatin(target);
  return georgiaAnswersMatch(typed, {
    latin: correct,
    acceptLatin: acceptLatinForTouristLine(correct),
  });
}

function PracticeCards({
  items,
  voice,
}: {
  items: { topic: string; said: string; correct: string }[];
  voice: string;
}) {
  const cleanItems = items
    .map((item) => {
      const correct = canonicalizeTouristLatin(item.correct) || forcePureTouristLatin(item.correct);
      if (!correct || !isPureTouristLatin(correct)) return null;
      return { ...item, correct, said: forcePureTouristLatin(item.said) };
    })
    .filter((item): item is { topic: string; said: string; correct: string } => Boolean(item));

  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [missed, setMissed] = useState(false);
  const [ok, setOk] = useState(false);
  const [finished, setFinished] = useState(false);
  const card = cleanItems[index];

  if (finished || !card || cleanItems.length === 0) {
    return <p className="mt-2 text-[15px] text-[#31443b]">You have the line.</p>;
  }

  function advance() {
    if (index + 1 >= cleanItems.length) setFinished(true);
    else {
      setIndex((n) => n + 1);
      setTyped("");
      setMissed(false);
      setOk(false);
    }
  }

  return (
    <div className="mt-3 rounded-xl border border-[#1c2a24]/15 bg-white/80 p-4">
      <p className="text-[12px] font-semibold uppercase tracking-wider text-[#5a7368]">
        Practice {index + 1} of {cleanItems.length}
        {card.topic ? ` · ${card.topic}` : ""}
      </p>
      <p className="mt-2 text-[15px]">You said: {card.said}</p>
      <p className="mt-2 text-[16px]">
        Type this (latin): <strong className="font-mono">{card.correct}</strong>
        <button
          type="button"
          className="ml-2 rounded border border-[#1c2a24]/20 bg-white px-2 py-0.5 text-[12px] font-semibold"
          onClick={() => void hear(voice, card.correct)}
        >
          Hear it
        </button>
      </p>
      <p className="mt-1 text-[15px]">Latin letters only — no Mkhedruli in the box.</p>
      {ok ? <p className="mt-3 text-[16px] text-emerald-950">Yes. That&apos;s the line.</p> : null}
      {missed && !ok ? <p className="mt-2 text-[15px] text-amber-950">Look at the line and type it again.</p> : null}
      {ok ? (
        <button type="button" className="mt-3 rounded-xl bg-[#1c2a24] px-4 py-2 text-[14px] font-bold text-white" onClick={advance}>
          Next
        </button>
      ) : (
        <form
          className="mt-3 flex flex-wrap gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (sameLatin(typed, card.correct)) setOk(true);
            else setMissed(true);
          }}
        >
          <input
            className="min-w-0 flex-1 rounded-xl border border-[#1c2a24]/25 bg-white px-3 py-2 text-[16px]"
            value={typed}
            aria-label="Type the Georgian"
            onChange={(event) => setTyped(event.target.value)}
          />
          <button type="submit" className="min-h-11 rounded-xl bg-[#1c2a24] px-4 py-2 text-[14px] font-bold text-white">
            Check
          </button>
        </form>
      )}
    </div>
  );
}

export function Review({
  lines,
  scene,
  voice = "tutor",
  onContinue,
  onDrill,
  continueLabel = "Continue to flashcards",
}: {
  lines: GeorgiaReviewLine[];
  scene?: string;
  voice?: string;
  onContinue: () => void;
  onDrill?: (phrases: { latin: string; en: string; ka?: string }[]) => void;
  continueLabel?: string;
}) {
  const [data, setData] = useState<ReviewData | null>(null);
  const [quotes, setQuotes] = useState<string[]>([]);
  const [sawBottom, setSawBottom] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bindReviewAsk((text) => setQuotes((current) => (current.includes(text) ? current : [...current, text].slice(-2))));
    return () => bindReviewAsk(null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const response = await fetch("/api/georgia/review", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ lines, scene }),
        });
        const body = (await response.json()) as ReviewData;
        if (!cancelled) {
          setData(
            response.ok
              ? body
              : {
                  glosses: [],
                  yours: [],
                  analysis: "",
                  phrases: [],
                  tip: "",
                  error: body.error ?? "The review didn't come back.",
                },
          );
          const drill = [...(body.englishFixes ?? []), ...(body.phrases ?? [])];
          if (drill.length) onDrill?.(drill);
        }
      } catch {
        if (!cancelled) setData({ glosses: [], yours: [], analysis: "", phrases: [], tip: "", error: "No connection." });
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!data) return;
    if (data.error) {
      setSawBottom(true);
      return;
    }
    const checkViewport = () => {
      if (
        typeof window !== "undefined" &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48
      ) {
        setSawBottom(true);
      }
    };
    checkViewport();
    const node = endRef.current;
    const observer = node
      ? new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) setSawBottom(true);
          },
          { threshold: 0 },
        )
      : null;
    if (node && observer) observer.observe(node);
    window.addEventListener("scroll", checkViewport, { passive: true });
    window.addEventListener("resize", checkViewport, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", checkViewport);
      window.removeEventListener("resize", checkViewport);
    };
  }, [data]);

  const canContinue = data !== null && sawBottom;
  const glossBy = new Map(data?.glosses.map((gloss) => [gloss.index, gloss.en]));
  const noteBy = new Map(data?.yours.map((item) => [item.index, item]));

  return (
    <section aria-label="Review" className="rounded-2xl border border-[#1c2a24]/15 bg-white/90 p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-[28px] font-bold text-[#1c2a24]">After the conversation</h2>
        <div className="flex flex-wrap items-center justify-end gap-3">
          {data && !sawBottom ? (
            <p id="georgia-review-scroll-hint" className="text-sm text-[#5a7368]">
              Scroll to the bottom.
            </p>
          ) : null}
          <button
            type="button"
            className="rounded-xl bg-[#1c2a24] px-4 py-2.5 text-[15px] font-bold text-white disabled:opacity-50"
            disabled={!canContinue}
            aria-describedby={data && !sawBottom ? "georgia-review-scroll-hint" : undefined}
            onClick={onContinue}
          >
            {continueLabel}
          </button>
        </div>
      </div>
      {!data ? <p className="mt-3 text-[15px] text-[#5a7368]">Reading what you said…</p> : null}
      {data?.error ? <p className="mt-2 text-[14px] text-amber-950">{data.error}</p> : null}

      {data?.analysis ? <p className="mt-3 text-[16px] leading-relaxed text-[#1c2a24]">{data.analysis}</p> : null}
      {data?.englishFixes?.length ? (
        <div className="mt-3 rounded-xl bg-[#f4faf6] p-3">
          <p className="text-[13px] font-semibold uppercase tracking-wide text-[#3d6b5a]">Say this in Georgian next time</p>
          <ul className="mt-2 space-y-2 text-[15px]">
            {data.englishFixes.map((fix) => (
              <li key={`${fix.latin}-${fix.en}`}>
                <span>You said “{fix.en}”.</span>{" "}
                <button
                  type="button"
                  className="font-mono font-semibold text-[#1c2a24] underline"
                  onClick={() => void hear(voice, fix.ka || fix.latin)}
                >
                  {fix.latin}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {data?.tip ? <p className="mt-2 text-[15px] italic text-[#31443b]">{data.tip}</p> : null}
      {data?.practice?.length ? <PracticeCards items={data.practice} voice={voice} /> : null}

      {data?.phrases?.length ? (
        <div className="mt-3 rounded-xl bg-[#f4faf6] p-3">
          <p className="text-[13px] font-semibold uppercase tracking-wide text-[#3d6b5a]">Useful phrases from this scene</p>
          <ul className="mt-1.5 space-y-1.5 text-[15px]">
            {data.phrases.map((p, i) => (
              <li key={i} className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void hear(voice, p.ka || p.latin)}
                  className="rounded border border-[#1c2a24]/15 bg-white px-2 py-0.5 text-[12px] font-semibold"
                >
                  Hear
                </button>
                <span className="font-mono font-semibold">{p.latin}</span>
                {p.ka ? <span className="text-[#5a7368]">{p.ka}</span> : null}
                <span className="text-[#5a7368]">— {p.en}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <ol className="mt-4 space-y-3">
        {lines.map((line, index) => {
          const mine = noteBy.get(index);
          const gloss = glossBy.get(index);
          const isQuoted = quotes.includes(line.text);
          return (
            <li key={index} className="rounded-xl bg-[#f4faf6] p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="text-[16px] text-[#1c2a24]">
                  <span className="font-semibold">{line.role === "you" ? "You" : "Them"}: </span>
                  {line.text}
                  {line.pointed ? <span className="text-[#5a7368]"> (pointing at {line.pointed})</span> : null}
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void hear(voice, line.text)}
                    className="rounded border border-[#1c2a24]/15 bg-white px-2 py-0.5 text-[12px] font-semibold"
                    title="Hear this line"
                  >
                    Hear
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setQuotes((curr) =>
                        curr.includes(line.text) ? curr.filter((q) => q !== line.text) : [...curr, line.text].slice(-2),
                      )
                    }
                    className={`rounded border px-2 py-0.5 text-[12px] font-semibold ${
                      isQuoted
                        ? "border-emerald-800 bg-emerald-100 text-emerald-950"
                        : "border-[#1c2a24]/15 bg-white"
                    }`}
                  >
                    {isQuoted ? "✓ Quoted for coach" : "Ask coach"}
                  </button>
                </div>
              </div>
              {gloss ? <p className="mt-1 text-[14px] text-[#5a7368]">{gloss}</p> : null}
              {mine?.en ? <p className="mt-1 text-[14px] text-[#5a7368]">{mine.en}</p> : null}
              {mine ? (
                <p className="mt-1 text-[14px] text-[#31443b]">
                  <span className="font-semibold">{mine.said}. </span>
                  {mine.note}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
      <Coach
        lines={lines}
        scene={scene ?? "cabin"}
        quotes={quotes}
        canContinue={canContinue}
        onContinue={onContinue}
        continueLabel={continueLabel}
        continueDescribedBy={data && !sawBottom ? "georgia-review-scroll-hint" : undefined}
      />
      <div ref={endRef} className="h-px w-full" aria-hidden="true" />
    </section>
  );
}
