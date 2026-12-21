"use client";

import { useMemo, useState } from "react";
import { latinAnswerIsAlmost, latinAnswersMatch, promptWithoutGiveaway } from "@/lib/stay/answers";
import { hearStay } from "@/lib/stay/hear";
import type { StayPack, StayPhrase, StayVocabItem } from "@/lib/stay/types";

export interface StayPracticeCard {
  native: string;
  en: string;
  exampleNative?: string;
  exampleEn?: string;
  fresh: boolean;
  direction: "from" | "to";
}

function englishMatch(given: string, answer: string): boolean {
  const norm = (value: string) => value.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  const typed = norm(given);
  if (typed.length < 2) return false;
  return answer
    .split("/")
    .map(norm)
    .filter(Boolean)
    .some((part) => typed === part || part.startsWith(typed) || typed.startsWith(part));
}

export function buildStayPracticeDeck(
  items: StayVocabItem[],
  extra: StayPhrase[],
  knownIds: Set<string>,
): StayPracticeCard[] {
  const cards: StayPracticeCard[] = [];
  items.slice(0, 8).forEach((item, index) => {
    cards.push({
      native: item.native,
      en: item.en,
      exampleNative: item.exampleNative,
      exampleEn: item.exampleEn,
      fresh: !knownIds.has(item.id),
      direction: index % 2 === 0 ? "from" : "to",
    });
  });
  for (const phrase of extra.slice(-4)) {
    if (!phrase.native?.trim() || cards.some((card) => card.native === phrase.native)) continue;
    cards.push({
      native: phrase.native,
      en: phrase.en || phrase.native,
      fresh: false,
      direction: "from",
    });
  }
  return cards.slice(0, 10);
}

export function StayDayPractice({
  pack,
  items,
  extra,
  knownIds,
  onDone,
}: {
  pack: StayPack;
  items: StayVocabItem[];
  extra: StayPhrase[];
  knownIds: Set<string>;
  onDone: () => void;
}) {
  const cards = useMemo(() => buildStayPracticeDeck(items, extra, knownIds), [extra, items, knownIds]);
  const [index, setIndex] = useState(0);
  const [taught, setTaught] = useState(false);
  const [typed, setTyped] = useState("");
  const [verdict, setVerdict] = useState<null | "yes" | "almost" | "no">(null);
  const [sentence, setSentence] = useState(false);
  const [misses, setMisses] = useState(0);
  const card = cards[index];
  const es = pack.id === "espanol";
  const hearCharacter = es ? "lucia" : "lena";

  function resetCard() {
    setTaught(false);
    setTyped("");
    setVerdict(null);
    setSentence(false);
    setMisses(0);
  }

  if (!card) {
    return (
      <section className="sj-sheet rounded-xl" aria-label="Words for today">
        <h2 className="font-serif text-[28px] font-bold">Words for today</h2>
        <p className="mt-2 text-[15px]">Nothing new to hold onto. Continue when you are ready.</p>
        <button type="button" className="mt-6 min-h-11 rounded-xl bg-[#231b12] px-4 font-bold text-[#fbf7ee]" onClick={onDone}>
          {es ? "Seguir →" : "Weiter →"}
        </button>
      </section>
    );
  }

  const last = index === cards.length - 1;
  const nativePrompt = card.direction === "to" ? promptWithoutGiveaway(card.en || "", card.native) : card.native;
  const prompt = card.direction === "from" ? card.native : nativePrompt || card.en || card.native;
  const locked = verdict === "yes" || verdict === "no";

  function check() {
    if (!typed.trim() || locked) return;
    const right =
      card.direction === "from" ? englishMatch(typed, card.en) : latinAnswersMatch(typed, card.native);
    if (right) {
      setVerdict("yes");
      return;
    }
    const nextMisses = misses + 1;
    setMisses(nextMisses);
    if (nextMisses >= 2) {
      setVerdict("no");
      return;
    }
    if (card.direction === "to" && latinAnswerIsAlmost(typed, card.native)) {
      setVerdict("almost");
      return;
    }
    setVerdict("no");
  }

  function next() {
    if (last) onDone();
    else {
      resetCard();
      setIndex((n) => n + 1);
    }
  }

  return (
    <section className="sj-sheet rounded-xl" aria-label="Words for today">
      <h2 className="font-serif text-[28px] font-bold">Words for today</h2>
      <p className="text-sm tabular-nums text-[#6e563a]">
        {index + 1} of {cards.length}
      </p>
      {card.fresh && !taught ? (
        <>
          <p className="mt-3 text-[15px] text-[#6e563a]">A new one.</p>
          <h2 className="mt-2 font-serif text-[32px] leading-tight">{card.native}</h2>
          <p className="mt-2 text-[16px]">{card.en}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="min-h-11 rounded-xl border border-[#3c2d1e]/25 px-4 font-semibold"
              onClick={() => void hearStay(pack.id, hearCharacter, card.native, pack.stems, pack.chrome.notLanguage)}
            >
              Hear it
            </button>
            <button type="button" className="min-h-11 rounded-xl bg-[#231b12] px-4 font-bold text-[#fbf7ee]" onClick={() => setTaught(true)}>
              Try it
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-3 text-[15px] text-[#6e563a]">
            {card.direction === "from"
              ? "What does this mean?"
              : es
                ? "How do you say this in Spanish?"
                : "How do you say this in German?"}
          </p>
          <h2 className="mt-2 font-serif text-[32px] leading-tight">{prompt}</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {card.direction === "from" || locked ? (
              <button
                type="button"
                className="min-h-11 rounded-xl border border-[#3c2d1e]/25 px-4 font-semibold"
                onClick={() => void hearStay(pack.id, hearCharacter, card.native, pack.stems, pack.chrome.notLanguage)}
              >
                {es ? "Hear the Spanish" : "Hear the German"}
              </button>
            ) : null}
            {card.exampleNative && locked ? (
              <button
                type="button"
                className="min-h-11 rounded-xl border border-[#3c2d1e]/25 px-4 font-semibold"
                onClick={() => setSentence((open) => !open)}
              >
                {sentence ? "Hide the sentence" : "Use it in a sentence"}
              </button>
            ) : null}
          </div>
          {sentence && card.exampleNative ? (
            <p className="mt-3 text-[16px]">
              <strong>{card.exampleNative}</strong>
              {card.exampleEn ? <span className="text-[#6e563a]"> — {card.exampleEn}</span> : null}
            </p>
          ) : null}
          <form
            className="mt-5 flex flex-wrap gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              check();
            }}
          >
            <input
              className="min-h-11 min-w-0 flex-1 rounded-md border border-[#3c2d1e]/28 bg-white px-3 py-2 text-[16px]"
              value={typed}
              disabled={locked}
              aria-label={card.direction === "from" ? "Type the English" : es ? "Type the Spanish" : "Type the German"}
              placeholder={card.direction === "from" ? "Type the English" : es ? "Type the Spanish" : "Type the German"}
              onChange={(event) => {
                setTyped(event.target.value);
                if (verdict === "almost") setVerdict(null);
              }}
            />
            {locked ? null : (
              <button type="submit" className="min-h-11 rounded-xl bg-[#231b12] px-4 font-bold text-[#fbf7ee]">
                Check
              </button>
            )}
          </form>
          {verdict === "yes" ? (
            <p className="mt-3 text-[16px] text-emerald-950">Yes. {card.direction === "from" ? card.en : card.native}</p>
          ) : null}
          {verdict === "almost" ? <p className="mt-3 text-[16px] text-amber-950">Almost. One letter is off.</p> : null}
          {verdict === "no" ? (
            <p className="mt-3 text-[16px]">
              The line is <strong>{card.direction === "from" ? card.en : card.native}</strong>.
            </p>
          ) : null}
          {locked ? (
            <button type="button" className="mt-6 min-h-11 rounded-xl bg-[#231b12] px-4 font-bold text-[#fbf7ee]" onClick={next}>
              {last ? (es ? "Seguir →" : "Weiter →") : "Next"}
            </button>
          ) : null}
        </>
      )}
    </section>
  );
}
