"use client";

import { useEffect, useState } from "react";
import { stayPack } from "@/lib/stay/packs";
import { addStayPhrase, loadStayLocal, persistStayLocal } from "@/lib/stay/save";
import type { StayTrackId } from "@/lib/stay/types";

export function StayReview({ track }: { track: StayTrackId }) {
  const pack = stayPack(track);
  const fallbackSummary =
    track === "espanol"
      ? "A short outing in Carmona — keep the Spanish lines from Café Central and the host."
      : "A short outing in Bacharach — keep the German lines from the bakery and the host.";
  const [summary, setSummary] = useState("");
  const [gap, setGap] = useState("");
  const [phrases, setPhrases] = useState<{ native: string; en: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const save = loadStayLocal(track);
    const transcript = Object.values(save?.memories ?? {})
      .flat()
      .slice(-16)
      .map((t) => `${t.who}: ${t.text}`)
      .join("\n");
    fetch(`/api/stay/${track}/review`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ transcript }),
      signal: AbortSignal.timeout(25000),
    })
      .then((res) => res.json())
      .then((data) => {
        setSummary(String(data?.summaryEn ?? fallbackSummary));
        setGap(String(data?.gap ?? ""));
        const list = Array.isArray(data?.phrases) ? data.phrases : [];
        setPhrases(list.filter((p: { native?: string }) => p?.native));
        if (save) {
          let next = save;
          for (const phrase of list) {
            if (phrase?.native) next = addStayPhrase(next, String(phrase.native), String(phrase.en ?? ""), "review", save.day + 1);
          }
          const reviewErrors = Array.isArray(data?.errors) ? data.errors : [];
          if (reviewErrors.length) {
            next = {
              ...next,
              errors: [
                ...next.errors,
                ...reviewErrors.map((err: { topic?: string; said?: string; correct?: string }, i: number) => ({
                  id: `rev_${Date.now()}_${i}`,
                  topic: String(err.topic ?? "grammar").slice(0, 48),
                  said: String(err.said ?? "").slice(0, 160),
                  correct: String(err.correct ?? "").slice(0, 160),
                  day: save.day + 1,
                })),
              ].slice(-80),
            };
          }
          if (data?.gapLessonId || data?.gap) {
            next = {
              ...next,
              gaps: [
                ...next.gaps.filter((g) => g.id !== String(data.gapLessonId ?? "review")),
                { id: String(data.gapLessonId ?? "review"), note: String(data.gap ?? "") },
              ].slice(-24),
            };
          }
          persistStayLocal(track, next);
          void fetch("/api/save", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ game: track, save: next, event: `${track}_review` }),
          }).catch(() => {});
        }
      })
      .catch(() => {
        setSummary(fallbackSummary);
      })
      .finally(() => setLoading(false));
  }, [track]);

  return (
    <main className="flex min-h-dvh justify-center bg-[#f5efe2] p-6 text-[#231b12]">
      <section className="w-full max-w-md">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#8b5e34]">{pack.chrome.review}</p>
        <h1 className="mt-3 font-serif text-4xl font-bold">How it went</h1>
        {loading ? <p className="mt-6">{pack.chrome.loading}</p> : (
          <div className="mt-6 space-y-4">
            <p>{summary}</p>
            {gap ? <p className="text-[#8b5e34]">Gap: {gap}</p> : null}
            <ul className="space-y-2">
              {phrases.map((phrase) => (
                <li key={phrase.native} className="rounded-xl bg-white/70 p-3">
                  <span className="font-semibold">{phrase.native}</span>
                  <span className="block text-sm text-[#8b5e34]">{phrase.en}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <a href={pack.villageHref} className="mt-8 inline-block font-semibold underline">
          Back to town
        </a>
      </section>
    </main>
  );
}
