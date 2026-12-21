"use client";

import { useEffect, useState } from "react";
import { stayPack } from "@/lib/stay/packs";
import { persistStayLocal } from "@/lib/stay/save";
import type { StayPlacementQuestion, StayTrackId } from "@/lib/stay/types";

export function StayPlacement({ track }: { track: StayTrackId }) {
  const pack = stayPack(track);
  const [questions, setQuestions] = useState<StayPlacementQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ startDay: number; correct: number; total: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/stay/${track}/placement`)
      .then((res) => {
        if (res.status === 401) {
          window.location.href = "/";
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.questions) setQuestions(data.questions);
        if (data?.placed && data?.placementDay) {
          setResult({ startDay: data.placementDay, correct: 0, total: data.questions?.length ?? 0 });
        }
      })
      .finally(() => setLoading(false));
  }, [track]);

  async function submit(all = answers, startAnyway = false) {
    const res = await fetch(`/api/stay/${track}/placement`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ answers: all, startAnyway }),
    });
    const data = await res.json().catch(() => null);
    if (data?.save) persistStayLocal(track, data.save);
    if (data?.startDay) setResult({ startDay: data.startDay, correct: data.correct, total: data.total });
  }

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#f5efe2]">
        <p className="font-serif text-2xl">{pack.chrome.loading}</p>
      </main>
    );
  }

  if (result) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#f5efe2] p-6 text-center">
        <div>
          <h1 className="font-serif text-4xl font-bold">Start on day {result.startDay}</h1>
          <p className="mt-3 text-[#5c4934]">
            {result.correct ? `${result.correct} / ${result.total} in ${pack.town}.` : `The stay in ${pack.town} is ready.`}
          </p>
          <a href={pack.href} className="mt-8 inline-block min-h-11 rounded-xl bg-[#231b12] px-6 py-3 font-bold text-[#fbf7ee]">
            {pack.chrome.startDay}
          </a>
        </div>
      </main>
    );
  }

  const q = questions[idx];
  if (!q) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#f5efe2] p-6">
        <button type="button" className="underline" onClick={() => void submit({}, true)}>
          Start on day 1
        </button>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh justify-center bg-[#f5efe2] p-6 text-[#231b12]">
      <section className="w-full max-w-md">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#8b5e34]">
          {pack.chrome.placement} · {idx + 1} / {questions.length}
        </p>
        <h1 className="mt-4 font-serif text-3xl font-bold">{q.prompt}</h1>
        <div className="mt-6 flex flex-col gap-2">
          {q.options.map((option) => (
            <button
              key={option}
              type="button"
              className="min-h-12 rounded-xl border border-[#3c2d1e]/20 bg-white px-4 text-left font-semibold"
              onClick={() => {
                const next = { ...answers, [q.id]: option };
                setAnswers(next);
                if (idx + 1 >= questions.length) void submit(next);
                else setIdx(idx + 1);
              }}
            >
              {option}
            </button>
          ))}
        </div>
        <button type="button" className="mt-6 text-sm underline" onClick={() => void submit(answers, true)}>
          Start on day 1 anyway
        </button>
      </section>
    </main>
  );
}
