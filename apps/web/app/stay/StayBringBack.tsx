"use client";

import { hearStay } from "@/lib/stay/hear";
import type { StayBringBackPhrase } from "@/lib/stay/repetition";
import type { StayPack } from "@/lib/stay/types";

export function StayBringBack({
  pack,
  phrases,
  onContinue,
}: {
  pack: StayPack;
  phrases: StayBringBackPhrase[];
  onContinue: () => void;
}) {
  if (!phrases.length) return null;
  return (
    <section className="sj-sheet rounded-2xl">
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8b5e34]">Today bring back…</p>
      <h2 className="mt-2 font-serif text-3xl font-bold">Use these again</h2>
      <p className="mt-2 text-[#6e563a]">Two to four earlier lines. Hear them, then take them into the conversation.</p>
      <ul className="mt-5 space-y-3">
        {phrases.map((phrase) => (
          <li key={`${phrase.fromDay}-${phrase.native}`} className="rounded-2xl border border-[#3c2d1e]/15 bg-[#fbf7ee] p-4">
            <p className="text-[12px] font-semibold uppercase tracking-wider text-[#8b5e34]">
              Day {phrase.fromDay} · {phrase.topic}
            </p>
            <p className="mt-1 font-serif text-2xl font-bold">{phrase.native}</p>
            <p className="mt-1 text-[15px] text-[#6e563a]">{phrase.en}</p>
            <button
              type="button"
              className="mt-3 min-h-12 rounded-xl border border-[#3c2d1e]/25 bg-white px-4 font-bold"
              onClick={() => void hearStay(pack.id, pack.hostId, phrase.native, pack.stems, pack.chrome.notLanguage)}
            >
              {pack.chrome.hear}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="mt-6 min-h-14 w-full rounded-2xl bg-[#231b12] text-lg font-bold text-[#fbf7ee]" onClick={onContinue}>
        Start talking
      </button>
    </section>
  );
}
