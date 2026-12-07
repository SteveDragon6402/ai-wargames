"use client";

import { useState } from "react";
import type { GeorgiaReviewLine } from "./Review";

interface CoachTurn {
  who: "you" | "them";
  text: string;
}

/** Follow-up Q&A on quoted lines after review (French Coach port). */
export function Coach({
  lines,
  scene,
  quotes,
  canContinue,
  onContinue,
  continueLabel,
  continueDescribedBy,
}: {
  lines: GeorgiaReviewLine[];
  scene?: string;
  quotes: string[];
  canContinue: boolean;
  onContinue: () => void;
  continueLabel: string;
  continueDescribedBy?: string;
}) {
  const [question, setQuestion] = useState("");
  const [chat, setChat] = useState<CoachTurn[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function ask(text: string) {
    const asked = text.trim();
    if (!asked || busy) return;
    setBusy(true);
    setError("");
    setQuestion("");
    const history = chat;
    setChat((current) => [...current, { who: "you", text: asked }]);
    try {
      const response = await fetch("/api/georgia/coach", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lines, scene, quotes, question: asked, history }),
      });
      const body = (await response.json()) as { say?: string; error?: string };
      if (!response.ok || !body.say) {
        setError(body.error ?? "The coach didn't answer.");
        return;
      }
      setChat((current) => [...current, { who: "them", text: body.say ?? "" }]);
    } catch {
      setError("No connection.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-6 border-t border-[#1c2a24]/15 pt-4">
      <h3 className="font-serif text-[22px] font-bold text-[#1c2a24]">Ask about what you said</h3>
      {quotes.length ? (
        <ul className="mt-2 space-y-1">
          {quotes.map((quote) => (
            <li key={quote} className="text-[15px] italic text-[#31443b]">
              “{quote}”
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-[15px] text-[#5a7368]">Choose a line above, then ask.</p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-xl border border-[#1c2a24]/20 bg-white px-3 py-2 text-[13px] font-semibold disabled:opacity-50"
          disabled={!quotes.length || busy}
          onClick={() => void ask("How would I say what I meant?")}
        >
          How would I say what I meant?
        </button>
        <button
          type="button"
          className="rounded-xl border border-[#1c2a24]/20 bg-white px-3 py-2 text-[13px] font-semibold disabled:opacity-50"
          disabled={!quotes.length || busy}
          onClick={() => void ask("Why was this wrong?")}
        >
          Why was this wrong?
        </button>
        <button
          type="button"
          className="rounded-xl border border-[#1c2a24]/20 bg-white px-3 py-2 text-[13px] font-semibold disabled:opacity-50"
          disabled={quotes.length < 2 || busy}
          onClick={() => void ask("What's the difference between these?")}
        >
          What&apos;s the difference between these?
        </button>
      </div>
      <ul className="mt-3 space-y-2">
        {chat.map((turn, index) => (
          <li key={`${index}-${turn.who}`} className="text-[15px] leading-relaxed text-[#1c2a24]">
            <span className="font-semibold">{turn.who === "you" ? "You" : "Coach"}: </span>
            {turn.text}
          </li>
        ))}
      </ul>
      {busy ? <p className="mt-2 text-[14px] text-[#5a7368]">The coach is reading the scene…</p> : null}
      {error ? <p className="mt-2 text-[14px] text-amber-950">{error}</p> : null}
      <form
        className="mt-3 flex flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void ask(question);
        }}
      >
        <textarea
          className="min-h-[72px] w-full resize-none rounded-xl border border-[#1c2a24]/25 bg-white px-3 py-2 text-[16px]"
          value={question}
          placeholder="Ask about a line"
          aria-label="Ask the coach"
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            className="rounded-xl bg-[#1c2a24] px-4 py-2.5 text-[15px] font-bold text-white disabled:opacity-50"
            disabled={busy || !question.trim()}
          >
            Ask
          </button>
          <button
            type="button"
            className="rounded-xl bg-[#1c2a24] px-4 py-2.5 text-[15px] font-bold text-white disabled:opacity-50"
            disabled={!canContinue}
            aria-describedby={continueDescribedBy}
            onClick={onContinue}
          >
            {continueLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
