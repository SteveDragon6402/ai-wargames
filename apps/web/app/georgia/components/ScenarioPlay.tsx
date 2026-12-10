"use client";

import { useMemo, useRef, useState } from "react";
import type { GeorgiaScenario } from "../content/scenarios";
import { looksMostlyEnglish } from "../lib/answers";
import {
  evaluateFlashcardCheck,
  type FlashcardCheckVerdict,
} from "../lib/flashcard-check";

export interface ScenarioMiss {
  id: string;
  ka: string;
  latin: string;
  en: string;
  note: string;
}

export function ScenarioPlay({
  scenario,
  onDone,
}: {
  scenario: GeorgiaScenario;
  onDone: (result: { misses: ScenarioMiss[]; failedEnglish: boolean }) => void;
}) {
  const prompts = scenario.prompts;
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [verdict, setVerdict] = useState<FlashcardCheckVerdict | "english" | null>(null);
  const [feedback, setFeedback] = useState("");
  const [misses, setMisses] = useState(0);
  const [blankMisses, setBlankMisses] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const collectedRef = useRef<ScenarioMiss[]>([]);
  const failedEnglishRef = useRef(false);

  const prompt = prompts[index] ?? null;
  const locked = verdict === "yes" || verdict === "no" || verdict === "english";
  const softVerdict =
    verdict === "almost" || verdict === "retry" || verdict === "retry2" || verdict === "blank";
  const progressLabel = useMemo(() => `${Math.min(index + 1, prompts.length)} / ${prompts.length}`, [index, prompts.length]);

  if (!prompt) {
    return (
      <section className="rounded-2xl border border-[#1c2a24]/15 bg-white/85 p-5">
        <p className="text-[15px]">This scene is empty.</p>
        <button
          type="button"
          className="mt-4 rounded-xl bg-[#1c2a24] px-4 py-2.5 font-bold text-white"
          onClick={() => onDone({ misses: collectedRef.current, failedEnglish: failedEnglishRef.current })}
        >
          Continue →
        </button>
      </section>
    );
  }

  function pushMiss(miss: ScenarioMiss) {
    if (collectedRef.current.some((item) => item.id === miss.id)) return;
    collectedRef.current = [...collectedRef.current, miss];
  }

  function check() {
    if (locked || !prompt) return;
    if (typed.trim() && prompt.failEnglish && looksMostlyEnglish(typed)) {
      setVerdict("english");
      setFeedback("");
      failedEnglishRef.current = true;
      pushMiss({
        id: prompt.id,
        ka: prompt.expect.ka ?? "",
        latin: prompt.expect.latin,
        en: prompt.hintEn,
        note: "English didn’t work here — try Georgian (latin).",
      });
      return;
    }
    const result = evaluateFlashcardCheck({
      typed,
      card: {
        direction: "to",
        latin: prompt.expect.latin,
        ka: prompt.expect.ka ?? "",
        en: prompt.hintEn,
        acceptLatin: prompt.expect.acceptLatin,
      },
      misses,
      blankMisses,
    });
    setMisses(result.misses);
    setBlankMisses(result.blankMisses);
    setVerdict(result.verdict);
    setFeedback(result.feedback);
    if (result.verdict === "no") {
      pushMiss({
        id: prompt.id,
        ka: prompt.expect.ka ?? "",
        latin: prompt.expect.latin,
        en: prompt.hintEn,
        note: "Missed in scenario — reinforce later.",
      });
    }
  }

  function advance() {
    const last = index >= prompts.length - 1;
    if (last) {
      onDone({ misses: collectedRef.current, failedEnglish: failedEnglishRef.current });
      return;
    }
    setIndex((n) => n + 1);
    setTyped("");
    setVerdict(null);
    setFeedback("");
    setMisses(0);
    setBlankMisses(0);
    setShowHint(false);
  }

  return (
    <section className="rounded-2xl border border-[#1c2a24]/15 bg-white/85 p-5 shadow-sm" aria-label={scenario.title}>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#3d6b5a]">
        {scenario.title} · {progressLabel}
      </p>
      <p className="mt-2 text-[14px] text-[#5a7368]">{scenario.framing}</p>

      <div className="mt-5 rounded-xl border border-[#1c2a24]/10 bg-[#f4faf6] p-4">
        <p className="text-[15px] leading-relaxed text-[#31443b]">{prompt.npcEn}</p>
        {prompt.npcKa ? <p className="mt-3 text-[20px] font-semibold text-[#1c2a24]">{prompt.npcKa}</p> : null}
        {prompt.npcLatin ? <p className="font-mono text-[14px] text-[#3d6b5a]">{prompt.npcLatin}</p> : null}
      </div>

      <form
        className="mt-5 space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          check();
        }}
      >
        <label className="block text-[13px] font-semibold text-[#5a7368]" htmlFor={`say-${prompt.id}`}>
          Type your line (latin OK)
        </label>
        <textarea
          id={`say-${prompt.id}`}
          className="min-h-[88px] w-full resize-none rounded-xl border border-[#1c2a24]/25 bg-white px-3.5 py-3 text-[16px] text-[#1c2a24]"
          value={typed}
          disabled={locked}
          placeholder="e.g. gamarjoba"
          onChange={(event) => {
            setTyped(event.target.value);
            if (softVerdict) {
              setVerdict(null);
              setFeedback("");
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <div className="flex flex-wrap gap-2">
          {!locked ? (
            <button type="submit" className="rounded-xl bg-[#1c2a24] px-4 py-2.5 text-[15px] font-bold text-[#eef6f1]">
              Say it
            </button>
          ) : null}
          <button
            type="button"
            className="rounded-xl border border-[#1c2a24]/20 bg-white px-4 py-2.5 text-[14px] font-semibold text-[#31443b]"
            onClick={() => setShowHint((v) => !v)}
          >
            {showHint ? "Hide hint" : "Hint"}
          </button>
        </div>
      </form>

      {showHint ? <p className="mt-3 text-[14px] text-[#3d6b5a]">{prompt.hintEn}</p> : null}

      {verdict === "yes" ? (
        <p className="mt-4 text-[16px] text-emerald-900">
          Yes — {prompt.expect.latin}
          {prompt.expect.ka ? ` · ${prompt.expect.ka}` : ""}
        </p>
      ) : null}
      {softVerdict ? <p className="mt-4 text-[16px] text-amber-900">{feedback}</p> : null}
      {verdict === "english" ? (
        <p className="mt-4 text-[16px] text-amber-950">
          English doesn’t land here. Try Georgian: <strong className="font-mono">{prompt.expect.latin}</strong>
          {prompt.expect.ka ? <span> · {prompt.expect.ka}</span> : null}
        </p>
      ) : null}
      {verdict === "no" ? (
        <p className="mt-4 text-[16px] text-[#1c2a24]">
          The line is <strong className="font-mono">{prompt.expect.latin}</strong>
          {prompt.expect.ka ? <span> · {prompt.expect.ka}</span> : null}. You’ll reinforce it after.
        </p>
      ) : null}

      {locked ? (
        <button
          type="button"
          className="mt-6 w-full rounded-xl bg-[#1c2a24] px-5 py-3.5 text-[16px] font-bold text-[#eef6f1]"
          onClick={advance}
        >
          {index >= prompts.length - 1 ? "Continue →" : "Next line →"}
        </button>
      ) : null}
    </section>
  );
}
