"use client";

import { useState } from "react";
import { hearStay } from "@/lib/stay/hear";
import type { StayPack, StayPerson, StayRecipe, StayTurn } from "@/lib/stay/types";
import { recipeDishIcon } from "@/lib/stay/world";
import { StayArt } from "./StayArt";
import { StayConversation, type StayTalkShopEvent } from "./StayConversation";

const ES_MEAL_WORDS = [
  { native: "Buen provecho.", en: "Enjoy your meal." },
  { native: "Qué rico.", en: "How good." },
  { native: "Gracias por la cena.", en: "Thank you for dinner." },
  { native: "Se cena tarde.", en: "Dinner is late." },
];

const DE_MEAL_WORDS = [
  { native: "Guten Appetit.", en: "Enjoy your meal." },
  { native: "Das schmeckt.", en: "That tastes good." },
  { native: "Danke fürs Abendessen.", en: "Thank you for dinner." },
  { native: "Wir essen Abendbrot.", en: "We eat a cold supper." },
];

export function StayHomeMeal({
  pack,
  day,
  dish,
  people,
  memory,
  teacher,
  hideText,
  history,
  onHistory,
  onShop,
  onHelpOverrides,
  onRestart,
  onDone,
}: {
  pack: StayPack;
  day: number;
  dish: StayRecipe;
  people: StayPerson[];
  memory: string;
  teacher?: string;
  hideText?: boolean;
  history: StayTurn[];
  onHistory: (next: StayTurn[]) => void;
  onShop?: (event: StayTalkShopEvent) => void;
  onHelpOverrides?: (overrides: { unlockExit?: boolean }) => void;
  onRestart?: (archivedTurns: StayTurn[]) => void;
  onDone: () => void;
}) {
  const totalBites = 2;
  const minTurnsRequired = 3;
  const [bitesLeft, setBitesLeft] = useState(totalBites);
  const [exitUnlocked, setExitUnlocked] = useState(false);
  const es = pack.id === "espanol";
  const host = people[0];
  const icon = recipeDishIcon(dish);
  const dinnerWords = [...(es ? ES_MEAL_WORDS : DE_MEAL_WORDS), ...(dish.mealWords ?? [])];
  const words = dinnerWords
    .filter((word, index, list) => list.findIndex((row) => row.native === word.native) === index)
    .slice(0, 4);
  const playerTurns = history.filter((turn) => turn.who === "you").length;
  const finishedPlate = bitesLeft === 0;
  const canLeaveTable = exitUnlocked || (finishedPlate && playerTurns >= minTurnsRequired);

  function takeBite() {
    if (bitesLeft <= 0) return;
    setBitesLeft((prev) => Math.max(0, prev - 1));
  }

  const title = es ? "A la mesa · Cena" : "Zu Tisch · Abendessen";
  const eating = es ? `Comiendo juntos: ${dish.native}` : `Gemeinsam essen: ${dish.native}`;
  const plateHint = finishedPlate
    ? es
      ? "Quédate en la mesa hasta que Doña Carmen dé por terminada la cena."
      : "Bleiben Sie am Tisch, bis Frau Keller das Abendessen für beendet erklärt."
    : es
      ? "Toca el plato para dar un bocado mientras habláis de la cena."
      : "Tippen Sie den Teller an, während Sie über das Abendessen sprechen.";

  return (
    <section aria-label="Eating together">
      <StayArt pack={pack} sceneKind="homemeal" label={dish.native} />
      <div className="sj-sheet">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[12px] uppercase tracking-widest text-[#8b5e34]">{title}</p>
            <h2 className="ep-display text-[28px]">Eating together: {dish.native}</h2>
            <p className="mt-1 text-sm text-[#8b5e34]">{eating}</p>
          </div>
          <span className="rounded-full border border-amber-900/25 bg-amber-50 px-3 py-1 text-[12px] font-semibold text-amber-950">
            🍽️ {totalBites - bitesLeft}/{totalBites} bites · 💬 {Math.min(playerTurns, minTurnsRequired)}/{minTurnsRequired} turns
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-900/20 bg-white/80 p-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={takeBite}
              disabled={finishedPlate}
              aria-label={finishedPlate ? "Plate is empty" : `Eat a bite of ${dish.name}`}
              className={`flex h-24 w-24 flex-col items-center justify-center rounded-full border-4 transition ${
                finishedPlate
                  ? "border-stone-300 bg-stone-100 opacity-70"
                  : "border-amber-700/40 bg-amber-50 shadow-md hover:scale-105 active:scale-95"
              }`}
            >
              <span className="text-4xl">{finishedPlate ? "🍽️" : icon}</span>
              <span className="mt-1 text-[11px] font-semibold uppercase tracking-wider">
                {finishedPlate ? (es ? "¡Fini!" : "Leer!") : `${bitesLeft} left`}
              </span>
            </button>
            <div>
              <p className="text-[17px] font-semibold">
                {finishedPlate
                  ? es
                    ? "¡Has terminado el plato!"
                    : "Der Teller ist leer!"
                  : `On your plate: ${dish.native} (${dish.name})`}
              </p>
              <p className="mt-0.5 text-[14px] text-[#8b5e34]">{plateHint}</p>
              {!finishedPlate ? (
                <button type="button" className="ep-button mt-2" onClick={takeBite}>
                  🍴 Take a bite ({totalBites - bitesLeft + 1}/{totalBites})
                </button>
              ) : null}
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[#8b5e34]">Table vocabulary (click to hear)</p>
            <ul className="mt-1 space-y-1 text-[13px]">
              {words.map((word) => (
                <li key={word.native}>
                  <button
                    type="button"
                    className="text-left hover:underline"
                    onClick={() => void hearStay(pack.id, host.character, word.native, pack.stems, pack.chrome.notLanguage)}
                  >
                    <strong>{word.native}</strong> — <span className="text-[#8b5e34]">{word.en}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-4">
          <StayConversation
            pack={pack}
            people={people}
            placeId="host"
            day={day}
            hostNote={
              es
                ? `Cena in Carmona is late. Tonight: ${dish.native}. Talk about: ${words.map((w) => w.native).join(", ")}.`
                : `Abendessen in Bacharach is Abendbrot. Heute: ${dish.native}. Sprechen Sie über: ${words.map((w) => w.native).join(", ")}.`
            }
            memory={memory}
            teacher={teacher}
            role={people.length > 1 ? "family" : "host"}
            context={`MEAL. Day ${day}. Evening ${es ? "cena" : "Abendessen"} at the table, eating ${dish.native} (${dish.name}). Plate status: ${
              finishedPlate ? "empty (finished eating)" : `${bitesLeft} bite(s) left`
            }. Words around the table: ${words.map((w) => w.native).join(", ")}.${
              finishedPlate && playerTurns >= 2
                ? es
                  ? " They have finished eating — wish them buenas noches when ready."
                  : " They have finished eating — wish them gute Nacht when ready."
                : ""
            }`}
            history={history}
            onHistory={onHistory}
            onShop={onShop}
            speakFirst
            hideText={hideText}
            shopHelp={{ walletCents: 0, scene: "homemeal", npcName: host.name }}
            onHelpOverrides={(overrides) => {
              if (overrides.unlockExit) setExitUnlocked(true);
              onHelpOverrides?.(overrides);
            }}
            onRestart={onRestart}
            blockedEndReason={
              !finishedPlate
                ? `Tap your plate above to finish dinner (${totalBites - bitesLeft}/${totalBites} bites eaten) while chatting!`
                : `Chat a little more at the table (${playerTurns}/${minTurnsRequired} turns) before heading upstairs.`
            }
            actionPrompt={
              canLeaveTable
                ? es
                  ? "✅ Has terminado la cena. Sube a dormir cuando quieras:"
                  : "✅ Das Abendessen ist vorbei. Gehen Sie nach oben, wenn Sie bereit sind:"
                : undefined
            }
            actions={
              canLeaveTable
                ? [
                    {
                      id: "sleep",
                      label: "🌙 Finish dinner & head upstairs →",
                      primary: true,
                      onClick: onDone,
                    },
                  ]
                : []
            }
          />
        </div>
      </div>
    </section>
  );
}
