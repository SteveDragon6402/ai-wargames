"use client";

import { useState } from "react";
import type { GeorgiaVocabItem } from "../content/vocab";
import { showEnglishGloss } from "../lib/aids";

export function VocabIntro({
  items,
  onDone,
  doneLabel = "Try the scenes →",
  day = 1,
}: {
  items: GeorgiaVocabItem[];
  onDone: () => void;
  doneLabel?: string;
  day?: number;
}) {
  const showEn = showEnglishGloss(day);
  const [index, setIndex] = useState(0);
  const item = items[index];
  if (!item) {
    return (
      <section className="rounded-2xl border border-[#1c2a24]/15 bg-white/80 p-5">
        <button type="button" className="w-full rounded-xl bg-[#1c2a24] px-5 py-3.5 font-bold text-white" onClick={onDone}>
          Continue
        </button>
      </section>
    );
  }

  const last = index === items.length - 1;

  return (
    <section className="rounded-2xl border border-[#1c2a24]/15 bg-white/80 p-5 shadow-sm" aria-label="Vocab intro">
      <p className="text-sm tabular-nums text-[#5a7368]">
        Word {index + 1} of {items.length}
      </p>
      <p className="mt-3 text-[15px] text-[#5a7368]">Hold onto this one.</p>
      <h2 className="mt-2 font-serif text-[40px] leading-none text-[#1c2a24]">{item.ka}</h2>
      <p className="mt-3 font-mono text-[20px] text-[#3d6b5a]">{item.latin}</p>
      {showEn ? <p className="mt-1 text-[17px] text-[#31443b]">{item.en}</p> : null}
      {item.exampleLatin ? (
        <p className="mt-4 rounded-lg bg-[#eef6f1] px-3 py-2 text-[14px] text-[#31443b]">
          <span className="font-mono font-semibold">{item.exampleLatin}</span>
          {showEn && item.exampleEn ? <span> — {item.exampleEn}</span> : null}
        </p>
      ) : null}
      <button
        type="button"
        className="mt-6 w-full rounded-xl bg-[#1c2a24] px-5 py-3.5 text-[16px] font-bold text-[#eef6f1]"
        onClick={() => {
          if (last) onDone();
          else setIndex((n) => n + 1);
        }}
      >
        {last ? doneLabel : "Next word"}
      </button>
    </section>
  );
}
