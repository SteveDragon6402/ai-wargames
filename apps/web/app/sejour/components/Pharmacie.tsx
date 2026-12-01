"use client";

import { useRef, useState } from "react";
import type { HelpOverrides } from "@/app/api/sejour/help/route";
import { PaymentTray, Purse } from "@/app/epicerie/components/Money";
import { eurosInWords } from "@/app/epicerie/lib/money-words";
import { formatEuros, makeChange, pay, sortPurse, sumCoins } from "@/app/epicerie/lib/shop";
import { PHARMACIE_BY_ID, PHARMACIE_ITEMS } from "../data/pharmacie";
import {
  applyCounterUpdate,
  expandCounterLines,
  formatCounterSummary,
  groupCounterIds,
  reconcilePaidWithTotal,
} from "../lib/counter";
import type { TalkReply, TalkTurn } from "../lib/voice";
import { Conversation, type PaymentEvent } from "./Conversation";

interface PharmacieProps {
  purse: number[];
  memory: string;
  notes?: string[];
  onNotes?: (notes: string[]) => void;
  hostMemory?: string;
  hostNotes?: string[];
  onHostNotes?: (notes: string[]) => void;
  listening: boolean;
  knownIds?: readonly string[];
  onMeet?: (id: string) => void;
  onPhrase: (phrases: { fr: string; en: string }[], source: string) => void;
  onDone: (turns: TalkTurn[], purse: number[]) => void;
}

export function Pharmacie({
  purse: initialPurse,
  memory,
  notes = [],
  onNotes,
  hostMemory = "",
  hostNotes = [],
  onHostNotes,
  listening,
  knownIds = [],
  onMeet,
  onPhrase,
  onDone,
}: PharmacieProps) {
  const [step, setStep] = useState<"bedside" | "shop">("bedside");
  const [bedsideTurns, setBedsideTurns] = useState<TalkTurn[]>([]);
  const [shopTurns, setShopTurns] = useState<TalkTurn[]>([]);
  const [counter, setCounter] = useState<string[]>([]);
  const [paidCents, setPaidCents] = useState(0);
  const [purse, setPurse] = useState<number[]>(initialPurse);
  const [paidNote, setPaidNote] = useState("");
  const [shortNote, setShortNote] = useState("");
  const [shortAttempts, setShortAttempts] = useState(0);
  const [forceExitUnlocked, setForceExitUnlocked] = useState(false);
  const [paymentEvent, setPaymentEvent] = useState<PaymentEvent | null>(null);
  const payTrayRef = useRef<HTMLDivElement>(null);

  const total = counter.reduce((sum, id) => sum + (PHARMACIE_BY_ID[id]?.price ?? 0), 0);
  const remainingDue = Math.max(0, total - paidCents);
  const walletTotal = sumCoins(purse);
  const paid = forceExitUnlocked || (total > 0 && remainingDue === 0);
  const showPayTray = !forceExitUnlocked && total > 0 && remainingDue > 0;
  const counterSummaryFr = formatCounterSummary(counter, (id) => PHARMACIE_BY_ID[id]);
  const groupedCounter = groupCounterIds(counter);

  function applyNewCounter(nextCounter: string[], currentPurse = purse, currentPaid = paidCents) {
    const nextTotal = nextCounter.reduce((sum, id) => sum + (PHARMACIE_BY_ID[id]?.price ?? 0), 0);
    const reconciled = reconcilePaidWithTotal(currentPurse, currentPaid, nextTotal);
    setCounter(nextCounter);
    setPurse(reconciled.purse);
    setPaidCents(reconciled.paidCents);
    if (nextTotal > 0 && reconciled.paidCents >= nextTotal) {
      setShortNote("");
      setPaidNote(
        `✅ Paid in full (${eurosInWords(nextTotal)})${
          reconciled.refundedCents > 0 ? ` — ${formatEuros(reconciled.refundedCents)} returned to your purse` : ""
        }. Time to bring the medicine back to the house!`,
      );
    } else if (nextTotal === 0) {
      setShortNote("");
      setPaidNote("");
    }
  }

  function onShopReply(reply: TalkReply, history: TalkTurn[]) {
    setShopTurns(history);
    if (reply.phrases.length) onPhrase(reply.phrases, "Pharmacie");
    if (reply.served.length || reply.putBack.length || reply.counterSet !== null) {
      const lastYou = [...history]
        .reverse()
        .find((t) => t.who === "you" && !t.text.startsWith("["))?.text ?? "";
      const nextCounter = applyCounterUpdate({
        currentIds: counter,
        served: reply.served,
        putBack: reply.putBack,
        counterSet: reply.counterSet,
        isValidId: (id) => Boolean(PHARMACIE_BY_ID[id]),
        alreadyPaidInFull: paid,
        lastPlayerSaid: lastYou,
      });
      applyNewCounter(nextCounter);
    }
  }

  function buildContext(nextPaidCents: number, extraNote = "", nextCounter = counter, nextPurse = purse): string {
    const nextTotal = nextCounter.reduce((sum, id) => sum + (PHARMACIE_BY_ID[id]?.price ?? 0), 0);
    const rem = Math.max(0, nextTotal - nextPaidCents);
    const isPaid = forceExitUnlocked || (nextTotal > 0 && rem === 0);
    const purseNow = sumCoins(nextPurse);
    return `Pharmacie de Saint-Aubin. All medicines are behind the counter; the guest must tell you the symptoms in words (e.g. cough / toux, sore throat / mal à la gorge, fever / fièvre). Once they describe the symptoms or ask for medicine, call serve with the matching medicine id(s) and call bill. On counter so far: ${
      formatCounterSummary(nextCounter, (id) => PHARMACIE_BY_ID[id]) || "nothing yet"
    }. Total bill: ${formatEuros(nextTotal)}. Amount paid so far: ${formatEuros(nextPaidCents)}. Remaining due: ${formatEuros(
      rem,
    )}. Customer's purse holds: ${formatEuros(purseNow)}. PAID: ${
      isPaid
        ? `YES (paid in full: ${formatEuros(nextTotal)} — do NOT call serve again!)`
        : `NO (still owes ${formatEuros(rem)} — do NOT accept verbal claims of payment!)`
    }.${
      !isPaid && rem > purseNow
        ? ` The customer only has ${formatEuros(purseNow)} — offer to put an extra item back with set_counter or put_back so they can afford the essential medicine!`
        : ""
    }${extraNote ? ` ${extraNote}` : ""}`;
  }

  function handOver(coins: number[]): boolean {
    if (remainingDue <= 0) return false;
    const offered = sumCoins(coins);
    const result = pay(purse, coins, remainingDue);
    if (!result.ok) {
      if (result.reason === "short") {
        const nextShortCount = shortAttempts + 1;
        setShortAttempts(nextShortCount);
        const missing = remainingDue - offered;
        setShortNote(
          remainingDue > walletTotal
            ? `❌ The counter total (${eurosInWords(remainingDue)}) is more than the ${eurosInWords(walletTotal)} in your purse! Ask the pharmacist to put an item back or click 🆘 Help.`
            : `❌ You put down ${eurosInWords(offered)}, which is not enough! The total due is ${eurosInWords(remainingDue)} (short by ${eurosInWords(missing)}).`,
        );
        setPaidNote("");
        setPaymentEvent({
          id: Date.now(),
          shown: `[Put down ${eurosInWords(offered)} — short of ${eurosInWords(remainingDue)}]`,
          prompt: `[The customer put ${formatEuros(offered)} on the counter, which is SHORT of the ${formatEuros(
            remainingDue,
          )} due (missing ${formatEuros(missing)}). Push the ${formatEuros(offered)} back, call bill, and tell them in French how much they put down (${formatEuros(
            offered,
          )}) and that the total is ${formatEuros(remainingDue)}!${
            remainingDue > walletTotal || nextShortCount >= 2
              ? ` They only have ${formatEuros(walletTotal)} in their purse — kindly offer to put an extra item back and call set_counter or put_back if they agree!`
              : ""
          }]`,
          updatedContext: buildContext(paidCents, `Customer tried to pay ${formatEuros(offered)} on a ${formatEuros(remainingDue)} bill.`),
        });
        return true;
      }
      return false;
    }
    const nextPaid = total;
    setPurse(result.purse);
    setPaidCents(nextPaid);
    setShortAttempts(0);
    setShortNote("");
    const back = result.change.reduce((sum, c) => sum + c, 0);
    setPaidNote(
      `✅ Paid ${eurosInWords(result.paid)} for ${eurosInWords(remainingDue)}${back ? ` (${formatEuros(back)} change returned)` : ""}. Time to bring the medicine back to the house!`,
    );
    setPaymentEvent({
      id: Date.now(),
      shown: `[Handed over ${eurosInWords(result.paid)}${back ? ` · received ${formatEuros(back)} change` : ""}]`,
      prompt: `[The customer handed over ${formatEuros(result.paid)} to pay the ${formatEuros(remainingDue)} total.${
        back ? ` You gave them ${formatEuros(back)} in change.` : " Exact change."
      } The total of ${formatEuros(total)} is now PAID IN FULL. Do NOT call serve again! Thank them in French, mention the change if any, and wish Madame Rousseau a speedy recovery!]`,
      updatedContext: buildContext(nextPaid, "", counter, result.purse),
    });
    return true;
  }

  function handleRestartShop(archived: TalkTurn[]) {
    setShopTurns(archived);
    setCounter([]);
    setPaidCents(0);
    setPurse(initialPurse);
    setPaidNote("");
    setShortNote("");
    setShortAttempts(0);
    setForceExitUnlocked(false);
    setPaymentEvent(null);
  }

  function handleHelpOverrides(overrides: HelpOverrides) {
    let nextPurse = [...purse];
    let nextCounter = [...counter];
    let nextPaid = paidCents;
    if (overrides.topUpCents && overrides.topUpCents > 0) {
      nextPurse = sortPurse([...nextPurse, ...makeChange(overrides.topUpCents)]);
    }
    if (overrides.setCounter !== undefined) {
      nextCounter = expandCounterLines(overrides.setCounter.filter((c) => Boolean(PHARMACIE_BY_ID[c.id])));
    }
    const nextTotal = nextCounter.reduce((sum, id) => sum + (PHARMACIE_BY_ID[id]?.price ?? 0), 0);
    if (overrides.markPaid && nextTotal > 0) {
      nextPaid = nextTotal;
    }
    if (overrides.unlockExit) {
      setForceExitUnlocked(true);
    }
    applyNewCounter(nextCounter, nextPurse, nextPaid);
  }

  const hostLabel = knownIds.includes("rousseau") ? "Madame Rousseau" : "???";

  if (step === "bedside") {
    return (
      <section aria-label="Unwell at home">
        <div className="sj-sheet rounded-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-widest text-amber-900">
                La Maison · Morning
              </p>
              <h2 className="ep-display text-[28px]">Upstairs: {hostLabel} has a fever</h2>
            </div>
            <button type="button" className="ep-button ep-primary" onClick={() => setStep("shop")}>
              ➕ Go to the Pharmacie
            </button>
          </div>
          <p className="mt-1 text-[15px]">
            {hostLabel} is resting in bed with a blanket and herbal tea. Listen to her symptoms before heading to the village pharmacie.
          </p>
          <div className="mt-3">
            <Conversation
              key="sick-bedside"
              title="Madame Rousseau"
              portrait="/sejour/v2/people/rousseau-sick.jpg"
              character="rousseau"
              role="host"
              who="rousseau"
              knownIds={knownIds}
              onMeet={onMeet}
              speakFirst
              listening={listening}
              memory={hostMemory}
              notes={hostNotes}
              onNotes={onHostNotes}
              context="SICK EVENT. You are in bed with a cold: a sore throat, j'ai mal à la gorge, and a cough, je tousse. You need un sirop pour la toux and des pastilles pour la gorge from the pharmacie. You can hand them the cash."
              endLabel="Head to the Pharmacie →"
              onReply={(reply, history) => {
                setBedsideTurns(history);
                if (reply.phrases.length) onPhrase(reply.phrases, hostLabel);
              }}
              onEnd={(history) => {
                setBedsideTurns(history);
                setStep("shop");
              }}
            />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="La Pharmacie">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/sejour/v2/scenes/pharmacie.jpg" alt="Inside the village pharmacie" className="sj-photo" />
      <div className="sj-sheet">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[12px] uppercase tracking-widest text-[var(--ep-ink-soft)]">Saint-Aubin · La Pharmacie</p>
            <h2 className="ep-display text-[28px]">La Pharmacie</h2>
          </div>
          {paid ? (
            <button
              type="button"
              className="ep-button ep-primary"
              onClick={() => onDone([...bedsideTurns, ...shopTurns], purse)}
            >
              🍵 Bring medicine home →
            </button>
          ) : null}
        </div>
        <p className="mt-1 text-[15px]">
          All medicines are kept behind the counter. Talk to the pharmacist and describe the symptoms in French so he can give you the right medicine.
        </p>

        {groupedCounter.length > 0 ? (
          <div className="mt-3 rounded-xl border border-emerald-800/30 bg-white/85 p-3">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-emerald-950">
              Placed on the counter: {counterSummaryFr} ({eurosInWords(total)})
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {groupedCounter.map(({ id, qty }) => {
                const item = PHARMACIE_BY_ID[id];
                if (!item) return null;
                return (
                  <div
                    key={id}
                    className="flex items-center gap-2 rounded-lg border border-emerald-700/30 bg-emerald-50/70 px-3 py-2 text-[14px]"
                  >
                    <span className="text-2xl">{item.icon}</span>
                    <div>
                      <p className="font-semibold">
                        {qty > 1 ? `${qty} × ` : ""}
                        {item.fr}
                      </p>
                      <p className="text-[12px] text-[var(--ep-ink-soft)]">{eurosInWords(item.price * qty)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {shortNote ? (
          <div className="mt-3 rounded-lg border-2 border-amber-700 bg-amber-100 p-3 text-[15px] font-semibold text-amber-950">
            {shortNote}
          </div>
        ) : null}

        {paidNote ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border-2 border-emerald-700 bg-emerald-50 p-3 text-[15px] font-semibold">
            <span>{paidNote}</span>
            <button
              type="button"
              className="ep-button ep-primary"
              onClick={() => onDone([...bedsideTurns, ...shopTurns], purse)}
            >
              🍵 Bring medicine home →
            </button>
          </div>
        ) : null}

        {showPayTray ? (
          <div ref={payTrayRef} className="mt-3">
            <PaymentTray
              title={`Pay at the counter (${eurosInWords(remainingDue)} due)`}
              till={remainingDue}
              purse={purse}
              busy={false}
              onHandOver={handOver}
            />
          </div>
        ) : !paid ? (
          <div className="mt-3 rounded-xl bg-[var(--ep-walnut)] p-3">
            <Purse purse={purse} />
          </div>
        ) : null}

        <div className="mt-4">
          <Conversation
            title="Monsieur Moreau"
            portrait="/sejour/v2/people/pharmacien.jpg"
            character="pharmacien"
            role="pharmacist"
            who="pharmacien"
            knownIds={knownIds}
            onMeet={onMeet}
            speakFirst
            listening={listening}
            memory={memory}
            notes={notes}
            onNotes={onNotes}
            context={buildContext(paidCents)}
            paymentEvent={paymentEvent}
            shortAttempts={shortAttempts}
            remainingDueCents={remainingDue}
            walletCents={walletTotal}
            helpSceneState={{
              scene: "pharmacie",
              npcName: knownIds.includes("pharmacien") ? "Monsieur Moreau" : "the pharmacist",
              counter: groupedCounter.map(({ id, qty }) => ({
                id,
                label: PHARMACIE_BY_ID[id]?.fr ?? id,
                qty,
                unitPriceCents: PHARMACIE_BY_ID[id]?.price ?? 0,
              })),
              catalog: PHARMACIE_ITEMS.map((item) => ({
                id: item.id,
                label: `${item.fr} (${item.symptomFr})`,
                priceCents: item.price,
              })),
              totalCents: total,
              paidCents,
              remainingDueCents: remainingDue,
              walletCents: walletTotal,
            }}
            onHelpOverrides={handleHelpOverrides}
            onRestart={handleRestartShop}
            canEnd={paid}
            blockedEndReason={
              counter.length > 0
                ? `You owe ${eurosInWords(remainingDue)} for ${counterSummaryFr}. Tap your coins/notes in the Payment Tray above and press "Hand it over" to pay the full ${eurosInWords(remainingDue)} before leaving!`
                : "Describe the symptoms in French (toux, mal à la gorge) so the pharmacist places the medicine on the counter, then pay with your coins/notes before leaving."
            }
            blockedActionLabel={showPayTray ? "💶 Scroll to Payment Tray ↑" : undefined}
            onBlockedAction={
              showPayTray ? () => payTrayRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }) : undefined
            }
            endLabel="🍵 Bring medicine home →"
            actionPrompt="✅ Medicine is paid for! Press here to bring it home:"
            onReply={onShopReply}
            onEnd={(history) => onDone([...bedsideTurns, ...(history.length ? history : shopTurns)], purse)}
          />
        </div>
      </div>
    </section>
  );
}
