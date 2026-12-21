"use client";

import { useEffect, useRef, useState } from "react";
import { hearStay } from "@/lib/stay/hear";
import { scoreStayVocabRecall } from "@/lib/stay/answers";
import { stayPack } from "@/lib/stay/packs";
import { persistStayLocal } from "@/lib/stay/save";
import { examKindForDay } from "@/lib/stay/engine";
import type { StayTrackId, StayVocabItem } from "@/lib/stay/types";
import { vocabPictureSrc } from "@/lib/stay/vocab-picture";

export function StayVocab({ track }: { track: StayTrackId }) {
  const pack = stayPack(track);
  const [items, setItems] = useState<StayVocabItem[]>([]);
  const [day, setDay] = useState(1);
  const [loading, setLoading] = useState(true);
  const [lock, setLock] = useState("");
  const [stage, setStage] = useState<"flashcards" | "recall" | "done">("flashcards");
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [feedback, setFeedback] = useState<null | { correct: boolean; expected: string }>(null);
  const [done, setDone] = useState<{ streak: number; examReady: boolean } | null>(null);
  const answersRef = useRef<{ itemId: string; typed: string }[]>([]);

  useEffect(() => {
    fetch(`/api/stay/${track}/vocab`)
      .then((res) => {
        if (res.status === 401) {
          window.location.href = "/";
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.locked) setLock(data.reason || "Finish grammar and the town outing first.");
        if (data?.items) setItems(data.items);
        if (data?.day) setDay(data.day);
      })
      .finally(() => setLoading(false));
  }, [track]);

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#f5efe2]">
        <p className="font-serif text-2xl">{pack.chrome.loading}</p>
      </main>
    );
  }
  if (lock) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#f5efe2] p-6 text-center">
        <div>
          <h1 className="font-serif text-3xl font-bold">Cards locked</h1>
          <p className="mt-2 text-[#6e563a]">{lock}</p>
          <a href={pack.href} className="mt-6 inline-block font-semibold underline">
            Hub
          </a>
        </div>
      </main>
    );
  }

  const card = items[cardIdx];
  const quiz = items[quizIdx];

  async function finish() {
    const res = await fetch(`/api/stay/${track}/vocab`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ answers: answersRef.current, completeSession: true, day }),
    });
    const data = await res.json().catch(() => null);
    if (data?.save) persistStayLocal(track, data.save);
    setDone({ streak: data?.streak ?? 0, examReady: Boolean(data?.examReady) });
    setStage("done");
  }

  return (
    <main className="min-h-dvh bg-[#f5efe2] px-4 py-8 text-[#231b12]">
      <div className="mx-auto max-w-md">
        <a href={pack.href} className="text-sm font-semibold underline">
          Hub
        </a>
        <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#8b5e34]">Day {day} · vocab</p>
        <h1 className="mt-2 font-serif text-3xl font-bold">Evening cards</h1>

        {stage === "flashcards" && card ? (
          <div className="mt-6">
            <button
              type="button"
              className="min-h-40 w-full rounded-2xl border border-[#3c2d1e]/20 bg-[#fbf7ee] p-6 text-center"
              onClick={() => setFlipped((v) => !v)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={vocabPictureSrc(card)} alt="" className="mx-auto h-32 w-32 rounded-xl object-cover" />
              <p className="mt-4 font-serif text-3xl">{flipped ? card.en : card.native}</p>
              {flipped && card.article ? <p className="mt-2 text-sm text-[#6e563a]">{card.article}</p> : null}
            </button>
            <button
              type="button"
              className="mt-3 rounded-xl border border-[#3c2d1e]/25 px-4 py-2 font-semibold"
              onClick={() => void hearStay(track, pack.hostId, card.native, pack.stems, pack.chrome.notLanguage)}
            >
              {pack.chrome.hear}
            </button>
            <button
              type="button"
              className="mt-4 min-h-12 w-full rounded-xl bg-[#231b12] font-bold text-[#fbf7ee]"
              onClick={() => {
                if (cardIdx + 1 < items.length) {
                  setCardIdx((i) => i + 1);
                  setFlipped(false);
                } else {
                  setStage("recall");
                }
              }}
            >
              {cardIdx + 1 < items.length ? "Next card" : "Recall"}
            </button>
          </div>
        ) : null}

        {stage === "recall" && quiz ? (
          <div className="mt-6">
            <p className="text-[#6e563a]">{quiz.en}</p>
            <form
              className="mt-3"
              onSubmit={(e) => {
                e.preventDefault();
                const ok = scoreStayVocabRecall(quiz, typed);
                answersRef.current.push({ itemId: quiz.id, typed });
                setFeedback({ correct: ok, expected: quiz.native });
              }}
            >
              <input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                className="min-h-12 w-full rounded-xl border border-[#3c2d1e]/20 p-3"
                placeholder={pack.language}
              />
              {!feedback ? (
                <button type="submit" className="mt-3 min-h-11 rounded-xl bg-[#231b12] px-4 font-bold text-[#fbf7ee]">
                  Check
                </button>
              ) : (
                <button
                  type="button"
                  className="mt-3 min-h-11 rounded-xl bg-[#231b12] px-4 font-bold text-[#fbf7ee]"
                  onClick={() => {
                    setFeedback(null);
                    setTyped("");
                    if (quizIdx + 1 < items.length) setQuizIdx((i) => i + 1);
                    else void finish();
                  }}
                >
                  {feedback.correct ? "Right — continue" : `It was ${feedback.expected}`}
                </button>
              )}
            </form>
          </div>
        ) : null}

        {stage === "done" && done ? (
          <div className="mt-8 text-center">
            <h2 className="font-serif text-3xl font-bold">Cards done</h2>
            {done.examReady ? (
              <a href={`${pack.examHref}?kind=${examKindForDay(pack, day) ?? "w1"}`} className="mt-6 inline-block min-h-12 rounded-xl bg-[#231b12] px-6 py-3 font-bold text-[#fbf7ee]">
                {pack.chrome.examCta}
              </a>
            ) : (
              <a href={pack.href} className="mt-6 inline-block min-h-12 rounded-xl bg-[#231b12] px-6 py-3 font-bold text-[#fbf7ee]">
                Hub
              </a>
            )}
          </div>
        ) : null}
      </div>
    </main>
  );
}
