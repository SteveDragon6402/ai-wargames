"use client";

import { useEffect, useRef, useState } from "react";
import { hearStay } from "@/lib/stay/hear";
import type { StayBringBackPhrase } from "@/lib/stay/repetition";
import { scoreBringBack } from "@/lib/stay/repetition";
import type { StayPack, StaySkill, StayTurn } from "@/lib/stay/types";
import { liveRatings, STAY_SKILL_INFO } from "@/lib/stay/world";
import { bindStayReviewAsk } from "./StaySelectionMenu";

interface ReviewData {
  glosses: { index: number; en: string }[];
  yours: { index: number; said: string; note: string; en?: string }[];
  analysis: string;
  phrases: { native: string; en: string }[];
  tip: string;
  ratings?: Partial<Record<StaySkill, number>>;
  practice?: { topic: string; said: string; correct: string }[];
  englishFixes?: { native: string; en: string }[];
  error?: string;
}

function sameLine(typed: string, target: string): boolean {
  const norm = (value: string) =>
    value
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[’']/g, "'")
      .replace(/[^a-z0-9' ]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  return norm(typed) === norm(target);
}

function PracticeCards({
  pack,
  items,
}: {
  pack: StayPack;
  items: { topic: string; said: string; correct: string }[];
}) {
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [missed, setMissed] = useState(false);
  const [ok, setOk] = useState(false);
  const [finished, setFinished] = useState(false);
  const card = items[index];
  const lang = pack.language;

  if (finished || !card) {
    return <p className="mt-2 text-[15px]">You have the line.</p>;
  }

  function advance() {
    if (index + 1 >= items.length) setFinished(true);
    else {
      setIndex((n) => n + 1);
      setTyped("");
      setMissed(false);
      setOk(false);
    }
  }

  return (
    <div className="mt-3 rounded-xl border border-[rgb(43_29_20/0.2)] bg-white/80 p-4">
      <p className="text-[12px] font-semibold uppercase tracking-wider text-[#8b5e34]">
        Practice {index + 1} of {items.length}
        {card.topic ? ` · ${card.topic}` : ""}
      </p>
      <p className="mt-2 text-[15px]">You said: {card.said}</p>
      <p className="mt-2 text-[16px]">
        In {lang}: <strong>{card.correct}</strong>
        <button
          type="button"
          className="ml-2 rounded border border-black/15 bg-white px-2 py-0.5 text-[12px]"
          onClick={() => void hearStay(pack.id, pack.hostId, card.correct, pack.stems, pack.chrome.notLanguage)}
        >
          Hear it
        </button>
      </p>
      <p className="mt-1 text-[15px]">Type that line.</p>
      {ok ? <p className="mt-3 text-[16px] text-emerald-950">Yes. That&apos;s the line.</p> : null}
      {missed && !ok ? <p className="mt-2 text-[15px] text-amber-950">Look at the line and type it again.</p> : null}
      {ok ? (
        <button type="button" className="ep-button ep-primary mt-3" onClick={advance}>
          Next
        </button>
      ) : (
        <form
          className="mt-3 flex flex-wrap gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (sameLine(typed, card.correct)) setOk(true);
            else setMissed(true);
          }}
        >
          <input
            className="min-w-0 flex-1 rounded-md border border-[rgb(43_29_20/0.28)] bg-white px-3 py-2 text-[16px]"
            value={typed}
            aria-label={`Type the ${lang}`}
            onChange={(event) => setTyped(event.target.value)}
          />
          <button type="submit" className="ep-button ep-primary">
            Check
          </button>
        </form>
      )}
    </div>
  );
}

function InlineCoach({
  pack,
  lines,
  scene,
  quotes,
}: {
  pack: StayPack;
  lines: StayTurn[];
  scene: string;
  quotes: string[];
}) {
  const [question, setQuestion] = useState("");
  const [chat, setChat] = useState<{ who: "you" | "them"; text: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function ask(text: string) {
    const asked = text.trim();
    if (!asked || busy) return;
    setBusy(true);
    setError("");
    setQuestion("");
    setChat((current) => [...current, { who: "you", text: asked }]);
    try {
      const response = await fetch(`/api/stay/${pack.id}/coach`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lines: lines.map((line) => ({ role: line.who, text: line.text })),
          scene,
          quotes,
          question: asked,
        }),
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
    <div className="mt-6 border-t border-[rgb(43_29_20/0.15)] pt-4">
      <h3 className="ep-display text-[22px]">Ask about what you said</h3>
      {quotes.length ? (
        <ul className="mt-2 space-y-1">
          {quotes.map((quote) => (
            <li key={quote} className="text-[15px] italic">
              “{quote}”
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-[15px]">Choose a line above, then ask.</p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="ep-button" disabled={!quotes.length || busy} onClick={() => void ask("How would I say what I meant?")}>
          How would I say what I meant?
        </button>
        <button type="button" className="ep-button" disabled={!quotes.length || busy} onClick={() => void ask("Why was this wrong?")}>
          Why was this wrong?
        </button>
        <button
          type="button"
          className="ep-button"
          disabled={quotes.length < 2 || busy}
          onClick={() => void ask("What's the difference between these?")}
        >
          What&apos;s the difference between these?
        </button>
      </div>
      <ul className="mt-3 space-y-2">
        {chat.map((turn, index) => (
          <li key={`${index}-${turn.who}`} className="text-[15px] leading-relaxed">
            <span className="font-semibold">{turn.who === "you" ? "You" : "Coach"}: </span>
            {turn.text}
          </li>
        ))}
      </ul>
      {busy ? <p className="mt-2 text-sm text-[#8b5e34]">The coach is reading the scene.</p> : null}
      {error ? <p className="sj-error">{error}</p> : null}
      <form
        className="mt-3 flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void ask(question);
        }}
      >
        <input
          className="min-w-0 flex-1 rounded-md border border-[rgb(43_29_20/0.28)] bg-white px-3 py-2 text-[16px]"
          value={question}
          placeholder="Ask the coach…"
          onChange={(event) => setQuestion(event.target.value)}
        />
        <button type="submit" className="ep-button ep-primary" disabled={busy || !question.trim()}>
          Ask
        </button>
      </form>
    </div>
  );
}

export function StaySceneReview({
  pack,
  lines,
  scene,
  newUnlocks = [],
  readingAssist = false,
  continueLabel = "Continue",
  onContinue,
  onStudy,
  bringBack = [],
  onBringBack,
}: {
  pack: StayPack;
  lines: StayTurn[];
  scene: string;
  newUnlocks?: string[];
  readingAssist?: boolean;
  continueLabel?: string;
  onContinue: () => void;
  onStudy?: (payload: { ratings: Partial<Record<StaySkill, number>>; practice: { topic: string; said: string; correct: string }[]; phrases: { native: string; en: string }[] }) => void;
  bringBack?: StayBringBackPhrase[];
  onBringBack?: (result: { used: StayBringBackPhrase[]; missed: StayBringBackPhrase[] }) => void;
}) {
  const [data, setData] = useState<ReviewData | null>(null);
  const [pending, setPending] = useState(true);
  const [quotes, setQuotes] = useState<string[]>([]);
  const [sawBottom, setSawBottom] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const exam = pack.id === "espanol" ? "DELE A1" : "Goethe A1";
  const nextLang = pack.id === "espanol" ? "Spanish" : "German";
  const playerTexts = lines.filter((line) => line.who === "you").map((line) => line.text);
  const recall = bringBack.length ? scoreBringBack(bringBack, playerTexts) : { used: [], missed: [] };

  useEffect(() => {
    bindStayReviewAsk((text) => setQuotes((current) => (current.includes(text) ? current : [...current, text].slice(-2))));
    return () => bindStayReviewAsk(null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const baseline = liveRatings(scene, playerTexts, { readingAssist });
    setData({ glosses: [], yours: [], analysis: "", phrases: [], tip: "", ratings: baseline });
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 25000);
    void (async () => {
      try {
        const response = await fetch(`/api/stay/${pack.id}/review`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            lines: lines.map((line) => ({ role: line.who, text: line.text })),
            scene,
            readingAssist,
          }),
          signal: controller.signal,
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
                  ratings: body.ratings ?? baseline,
                  error: body.error ?? "The review didn't come back.",
                },
          );
          setPending(false);
          onStudy?.({
            ratings: body.ratings ?? baseline,
            practice: body.practice ?? [],
            phrases: body.phrases ?? [],
          });
          if (bringBack.length) onBringBack?.(recall);
        }
      } catch {
        if (!cancelled) {
          setData({
            glosses: [],
            yours: [],
            analysis: "The review didn't come back. The scores above are a first pass.",
            phrases: [],
            tip: pack.id === "espanol" ? "Keep one short Spanish line ready." : "Keep one short German line ready.",
            ratings: baseline,
            practice: [],
            error: "The review didn't come back.",
          });
          setPending(false);
          onStudy?.({ ratings: baseline, practice: [], phrases: [] });
          if (bringBack.length) onBringBack?.(recall);
        }
      }
    })();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controller.abort();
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
      const scroller = document.querySelector("[data-stay-review-scroll]");
      if (scroller instanceof HTMLElement) {
        if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 48) setSawBottom(true);
        return;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48) setSawBottom(true);
    };
    checkViewport();
    const node = endRef.current;
    const scroller = document.querySelector("[data-stay-review-scroll]");
    const observer = node
      ? new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) setSawBottom(true);
          },
          { threshold: 0, root: scroller instanceof Element ? scroller : null },
        )
      : null;
    if (node && observer) observer.observe(node);
    const scrollTarget = scroller instanceof HTMLElement ? scroller : window;
    scrollTarget.addEventListener("scroll", checkViewport, { passive: true });
    window.addEventListener("resize", checkViewport, { passive: true });
    return () => {
      observer?.disconnect();
      scrollTarget.removeEventListener("scroll", checkViewport);
      window.removeEventListener("resize", checkViewport);
    };
  }, [data]);

  const canContinue = data !== null && !pending && sawBottom;
  const glossBy = new Map((data?.glosses ?? []).map((gloss) => [gloss.index, gloss.en]));
  const noteBy = new Map((data?.yours ?? []).map((item) => [item.index, item]));
  const ratingEntries = Object.entries(data?.ratings ?? {}) as [StaySkill, number][];

  return (
    <section className="sj-sheet rounded-xl" aria-label="Review">
      <div className="flex items-center justify-between gap-3">
        <h2 className="ep-display text-[28px]">After the conversation</h2>
        <div className="flex flex-wrap items-center justify-end gap-3">
          {data && !sawBottom ? (
            <p id="stay-review-scroll-hint" className="text-sm text-[#8b5e34]">
              Scroll to the bottom.
            </p>
          ) : null}
          <button
            type="button"
            className="ep-button ep-primary"
            disabled={!canContinue}
            aria-describedby={data && !sawBottom ? "stay-review-scroll-hint" : undefined}
            onClick={onContinue}
          >
            {continueLabel}
          </button>
        </div>
      </div>
      {pending ? <p className="mt-3 text-[#8b5e34]">Reading what you said.</p> : null}
      {data?.error ? <p className="sj-error mt-2">{data.error}</p> : null}

      {bringBack.length > 0 ? (
        <div className="mt-3 rounded-xl border border-[#3c2d1e]/20 bg-[#fbf7ee] p-3.5">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-[#8b5e34]">Bring-back</p>
          {recall.used.length ? (
            <p className="mt-1 text-[15px]">You used: {recall.used.map((row) => row.native).join(" · ")}</p>
          ) : (
            <p className="mt-1 text-[15px]">You did not reuse the earlier lines this time.</p>
          )}
          {recall.missed.length ? (
            <p className="mt-1 text-[15px] text-amber-950">
              Missed, so they go into tonight&apos;s cards: {recall.missed.map((row) => row.native).join(" · ")}
            </p>
          ) : (
            <p className="mt-1 text-[15px] text-emerald-950">You hit every earlier line we asked for.</p>
          )}
        </div>
      ) : null}

      {newUnlocks.length > 0 ? (
        <div className="mt-3 rounded-xl border border-emerald-800/30 bg-emerald-50/90 p-3.5 text-emerald-950">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-emerald-800">✨ Progress in {pack.town}</p>
          <p className="mt-0.5 text-[15px] font-medium">{newUnlocks.join(" · ")}</p>
        </div>
      ) : null}

      {ratingEntries.length > 0 ? (
        <div className="mt-3 rounded-lg bg-white/75 p-3">
          <p className="text-[13px] font-semibold uppercase tracking-wide">A1 {exam} Skill Check</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {ratingEntries.map(([skill, score]) => {
              const info = STAY_SKILL_INFO[skill];
              if (!info) return null;
              const clamped = Math.max(0, Math.min(4, Math.round(score)));
              return (
                <div key={skill} className="rounded border border-black/10 bg-white p-2 text-[14px]">
                  <div className="flex items-center justify-between font-medium">
                    <span>{info.label}</span>
                    <span>{clamped} / 4</span>
                  </div>
                  <div className="mt-1 flex gap-1">
                    {[1, 2, 3, 4].map((bar) => (
                      <span key={bar} className={`h-2 flex-1 rounded-sm ${bar <= clamped ? "bg-[#231b12]" : "bg-black/15"}`} />
                    ))}
                  </div>
                  <p className="mt-1 text-[12px] text-[#8b5e34]">{info.levels?.[clamped]}</p>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {data?.analysis ? <p className="mt-3 text-[16px] leading-relaxed">{data.analysis}</p> : null}
      {data?.englishFixes?.length ? (
        <div className="mt-3 rounded-lg bg-white/70 p-3">
          <p className="text-[13px] font-semibold uppercase tracking-wide">Say this in {nextLang} next time</p>
          <ul className="mt-2 space-y-2 text-[15px]">
            {data.englishFixes.map((fix) => (
              <li key={`${fix.native}-${fix.en}`}>
                <span>You said “{fix.en}”.</span>{" "}
                <button
                  type="button"
                  className="font-semibold hover:underline"
                  onClick={() => void hearStay(pack.id, pack.hostId, fix.native, pack.stems, pack.chrome.notLanguage)}
                >
                  {fix.native}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {data?.tip ? <p className="mt-2 text-[15px] italic">{data.tip}</p> : null}
      {data?.practice?.length ? <PracticeCards pack={pack} items={data.practice} /> : null}

      {data?.phrases?.length ? (
        <div className="mt-3 rounded-lg bg-white/60 p-3">
          <p className="text-[13px] font-semibold uppercase tracking-wide">Useful phrases from this scene</p>
          <ul className="mt-1.5 space-y-1.5 text-[15px]">
            {data.phrases.map((phrase, i) => (
              <li key={i} className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void hearStay(pack.id, pack.hostId, phrase.native, pack.stems, pack.chrome.notLanguage)}
                  className="rounded border border-black/15 bg-white px-2 py-0.5 text-[12px] hover:bg-amber-50"
                >
                  Hear
                </button>
                <span className="font-semibold">{phrase.native}</span> — <span className="text-[#8b5e34]">{phrase.en}</span>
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
            <li key={index} className="rounded-lg bg-white/70 p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="text-[16px]">
                  <span className="font-semibold">{line.who === "you" ? "You" : "Them"}: </span>
                  {line.text}
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void hearStay(pack.id, pack.hostId, line.text, pack.stems, pack.chrome.notLanguage)}
                    className="rounded border border-black/15 bg-white/90 px-2 py-0.5 text-[12px] hover:bg-amber-50"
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
                    className={`rounded border px-2 py-0.5 text-[12px] ${
                      isQuoted ? "border-amber-800 bg-amber-200 font-semibold text-amber-950" : "border-black/15 bg-white/90 hover:bg-amber-50"
                    }`}
                  >
                    {isQuoted ? "✓ Quoted for coach" : "Ask coach"}
                  </button>
                </div>
              </div>
              {gloss ? <p className="mt-1 text-[14px] text-[#8b5e34]">{gloss}</p> : null}
              {mine?.en ? <p className="mt-1 text-[14px] text-[#8b5e34]">{mine.en}</p> : null}
              {mine ? (
                <p className="mt-1 text-[14px]">
                  <span className="font-semibold">{mine.said}. </span>
                  {mine.note}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
      <InlineCoach pack={pack} lines={lines} scene={scene} quotes={quotes} />
      <div className="mt-4">
        <button type="button" className="ep-button ep-primary w-full" disabled={!canContinue} onClick={onContinue}>
          {continueLabel}
        </button>
      </div>
      <div ref={endRef} className="h-px w-full" aria-hidden="true" />
    </section>
  );
}
