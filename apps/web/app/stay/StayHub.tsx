"use client";

import { useEffect, useState } from "react";
import { StaySkills } from "@/app/stay/StaySkills";
import type { StayChrome, StayDayEntry, StaySave, StayTrackId } from "@/lib/stay/types";

interface TodayPayload {
  pack: { id: StayTrackId; label: string; town: string; language: string };
  day: number;
  maxDay?: number;
  entry: StayDayEntry;
  next: { href: string; cta: string; detail: string };
  chrome: StayChrome;
  save: StaySave;
  placed?: boolean;
}

export function StayHub({ track }: { track: StayTrackId }) {
  const [data, setData] = useState<TodayPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ track }),
    }).catch(() => {});
    try {
      localStorage.setItem("sejour_active_track", track);
    } catch {
      /* ignore */
    }
    fetch(`/api/stay/${track}/today`)
      .then(async (res) => {
        if (res.status === 401) {
          window.location.href = "/";
          return null;
        }
        if (!res.ok) throw new Error("The day could not be loaded.");
        return res.json();
      })
      .then((payload) => {
        if (payload) setData(payload as TodayPayload);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "The day could not be loaded."))
      .finally(() => setLoading(false));
  }, [track]);

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#f5efe2] text-[#231b12]">
        <p className="font-serif text-2xl">Loading…</p>
      </main>
    );
  }
  if (error || !data) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#f5efe2] p-6 text-[#231b12]">
        <div className="max-w-sm text-center">
          <h1 className="font-serif text-3xl">{error || "The day could not be loaded."}</h1>
          <a href="/home" className="mt-6 inline-block font-semibold underline">
            Games
          </a>
        </div>
      </main>
    );
  }

  const streak = data.save?.streak ?? 0;
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#f5efe2] px-4 text-[#231b12] sm:px-6">
      <div className="w-full max-w-md text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#8b5e34]">
          {data.pack.language} · Day {data.day} of {data.maxDay ?? 28}
        </p>
        <h1 className="mt-4 text-balance font-serif text-3xl font-bold leading-tight sm:text-5xl">{data.next.detail}</h1>
        {streak > 0 ? (
          <p className="mt-4 text-[15px] tabular-nums text-[#6e563a]">
            {streak} {streak === 1 ? "day" : "days"} in a row
          </p>
        ) : (
          <p className="mt-4 text-[15px] text-[#6e563a]">New words, breakfast with the host, grammar, then the town outing, then cards. Dinner at home is extra.</p>
        )}
        {data.save ? <div className="mt-5 text-left"><StaySkills save={data.save} /></div> : null}
        <button
          type="button"
          onClick={() => {
            window.location.href = data.next.href;
          }}
          className="mt-12 min-h-12 w-full rounded-xl bg-[#231b12] px-6 py-4 text-lg font-bold text-[#fbf7ee]"
        >
          {data.next.cta}
        </button>
        <div className="mt-5 flex flex-wrap justify-center gap-4 text-[14px] font-semibold text-[#6e563a]">
          <a href={`/${data.pack.id}/village`} className="underline">
            Town
          </a>
          <a href={`/${data.pack.id}/coach`} className="underline">
            {data.chrome.coach}
          </a>
          <a href={`/${data.pack.id}/review`} className="underline">
            {data.chrome.review}
          </a>
          <a href={`/${data.pack.id}/translate`} className="underline">
            {data.chrome.translate}
          </a>
          <a href="/home" className="underline">
            All games
          </a>
        </div>
      </div>
    </main>
  );
}
