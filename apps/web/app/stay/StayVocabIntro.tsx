"use client";

import { useEffect, useRef, useState } from "react";
import { hearStay } from "@/lib/stay/hear";
import { postStayLessonSave, withLessonProgress } from "@/lib/stay/lesson-progress";
import { stayPack } from "@/lib/stay/packs";
import { persistStayLocal } from "@/lib/stay/save";
import type { StaySave, StayTrackId, StayVocabItem } from "@/lib/stay/types";
import { vocabPictureSrc } from "@/lib/stay/vocab-picture";

export function StayVocabIntro({ track }: { track: StayTrackId }) {
  const pack = stayPack(track);
  const [items, setItems] = useState<StayVocabItem[]>([]);
  const [day, setDay] = useState(1);
  const [loading, setLoading] = useState(true);
  const [idx, setIdx] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const [heard, setHeard] = useState(false);
  const saveRef = useRef<StaySave | null>(null);

  useEffect(() => {
    fetch(`/api/stay/${track}/words`)
      .then((res) => {
        if (res.status === 401) {
          window.location.href = "/";
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.items) setItems(data.items as StayVocabItem[]);
        if (data?.day) setDay(data.day);
        if (data?.save) {
          saveRef.current = data.save as StaySave;
          const pending = (data.save as StaySave).inProgress;
          const playDay = typeof data.day === "number" ? data.day : pending?.day;
          if (pending?.phase === "words" && pending.day === playDay && typeof pending.cardIdx === "number") {
            const max = Array.isArray(data.items) ? Math.max(0, data.items.length - 1) : pending.cardIdx;
            setIdx(Math.min(pending.cardIdx, max));
          }
        }
      })
      .finally(() => setLoading(false));
  }, [track]);

  function persistIdx(nextIdx: number) {
    const base = saveRef.current;
    if (!base) return;
    const next = withLessonProgress(base, { day, phase: "words", cardIdx: nextIdx });
    saveRef.current = next;
    postStayLessonSave(track, next, `${track}_words_progress`);
  }

  const item = items[idx];
  const total = items.length || 1;
  const percent = Math.round(((idx + (item ? 0.15 : 1)) / total) * 100);

  async function finish() {
    if (finishing) return;
    setFinishing(true);
    const res = await fetch(`/api/stay/${track}/words`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ day }),
    });
    const data = await res.json().catch(() => null);
    if (data?.save) persistStayLocal(track, data.save);
    window.location.href = data?.next?.href ?? pack.villageHref;
  }

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#f5efe2] text-[#231b12]">
        <p className="font-serif text-2xl">{pack.chrome.loading}</p>
      </main>
    );
  }

  if (!item) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#f5efe2] p-6 text-[#231b12]">
        <div className="w-full max-w-md text-center">
          <h1 className="font-serif text-3xl font-bold">No new words today</h1>
          <button type="button" className="mt-6 min-h-14 w-full rounded-2xl bg-[#231b12] text-lg font-bold text-[#fbf7ee]" onClick={() => void finish()}>
            {pack.chrome.hostCta}
          </button>
        </div>
      </main>
    );
  }

  const picture = vocabPictureSrc(item);

  return (
    <main className="min-h-dvh bg-[#f5efe2] px-4 py-8 text-[#231b12]">
      <div className="mx-auto max-w-md">
        <a href={pack.href} className="text-sm font-semibold underline">
          Hub
        </a>
        <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#8b5e34]">
          Day {day} · new words
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold">Today’s words</h1>
        <p className="mt-1 text-[#6e563a]">Only the new {pack.language} for this morning. Hear it, then tap on.</p>

        <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#3c2d1e]/15" aria-hidden="true">
          <div className="h-full rounded-full bg-[#231b12] transition-all" style={{ width: `${Math.min(100, percent)}%` }} />
        </div>
        <p className="mt-2 text-sm tabular-nums text-[#6e563a]">
          {idx + 1} / {items.length}
        </p>

        <div className="mt-6 rounded-3xl border border-[#3c2d1e]/15 bg-[#fbf7ee] px-5 py-8 text-center shadow-[0_12px_40px_rgb(43_29_20/0.08)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={picture} alt="" className="mx-auto h-44 w-44 rounded-2xl object-cover shadow-[0_8px_24px_rgb(43_29_20/0.12)]" />
          <p className="mt-6 font-serif text-4xl font-bold tracking-tight">{item.native}</p>
          {item.article ? <p className="mt-2 text-lg text-[#6e563a]">{item.article}</p> : null}
          <p className="mt-3 text-xl text-[#6e563a]">{item.en}</p>
          {item.exampleNative ? (
            <p className="mt-4 text-[17px] leading-snug text-[#231b12]">
              {item.exampleNative}
              {item.exampleEn ? <span className="mt-1 block text-[15px] text-[#6e563a]">{item.exampleEn}</span> : null}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          className="mt-5 min-h-14 w-full rounded-2xl border-2 border-[#3c2d1e]/25 bg-white text-lg font-bold"
          onClick={() => {
            setHeard(true);
            void hearStay(track, pack.hostId, item.exampleNative || item.native, pack.stems, pack.chrome.notLanguage);
          }}
        >
          {pack.chrome.hear}
        </button>
        <button
          type="button"
          className="mt-3 min-h-14 w-full rounded-2xl bg-[#231b12] text-lg font-bold text-[#fbf7ee]"
          onClick={() => {
            setHeard(false);
            if (idx + 1 < items.length) {
              const nextIdx = idx + 1;
              setIdx(nextIdx);
              persistIdx(nextIdx);
            } else void finish();
          }}
        >
          {idx + 1 < items.length ? "Next word" : pack.chrome.hostCta}
        </button>
        {!heard ? <p className="mt-3 text-center text-sm text-[#6e563a]">Tap Hear so you get the sound with the picture.</p> : null}
      </div>
    </main>
  );
}
