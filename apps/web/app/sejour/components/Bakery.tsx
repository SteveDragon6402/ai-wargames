"use client";

import { useRef, useState } from "react";
import type { HelpOverrides } from "@/app/api/sejour/help/route";
import { PaymentTray, Purse } from "@/app/epicerie/components/Money";
import { eurosInWords } from "@/app/epicerie/lib/money-words";
import { formatEuros, makeChange, pay, sortPurse, sumCoins } from "@/app/epicerie/lib/shop";
import { BAKERY_BY_ID, BAKERY_ITEMS, type BakeryItem } from "../data/bakery";
import {
  applyCounterUpdate,
  expandCounterLines,
  formatCounterSummary,
  groupCounterIds,
  reconcilePaidWithTotal,
} from "../lib/counter";
import type { TalkReply, TalkTurn } from "../lib/voice";
import { Conversation, type PaymentEvent } from "./Conversation";

interface BakeryProps {
  purse: number[];
  memory: string;
  notes?: string[];
  onNotes?: (notes: string[]) => void;
  listening: boolean;
  knownIds?: readonly string[];
  onMeet?: (id: string) => void;
  onPhrase: (phrases: { fr: string; en: string }[], source: string) => void;
  onDone: (turns: TalkTurn[], bought: BakeryItem[], purse: number[]) => void;
}

export function Bakery({
  purse: initialPurse,
  memory,
  notes = [],
  onNotes,
  listening,
  knownIds = [],
  onMeet,
  onPhrase,
  onDone,
}: BakeryProps) {
  const [pointed, setPointed] = useState<string | null>(null);
  const [counter, setCounter] = useState<string[]>([]);
  const [paidCents, setPaidCents] = useState(0);
  const [purse, setPurse] = useState<number[]>(initialPurse);
  const [turns, setTurns] = useState<TalkTurn[]>([]);
  const [paidNote, setPaidNote] = useState("");
  const [shortNote, setShortNote] = useState("");
  const [shortAttempts, setShortAttempts] = useState(0);
  const [forceExitUnlocked, setForceExitUnlocked] = useState(false);
  const [paymentEvent, setPaymentEvent] = useState<PaymentEvent | null>(null);
  const payTrayRef = useRef<HTMLDivElement>(null);

  const pointedItem = pointed ? BAKERY_BY_ID[pointed] : null;
  const total = counter.reduce((sum, id) => sum + (BAKERY_BY_ID[id]?.price ?? 0), 0);
  const remainingDue = Math.max(0, total - paidCents);
  const walletTotal = sumCoins(purse);
  const paid = forceExitUnlocked || (total > 0 && remainingDue === 0);
  const showPayTray = !forceExitUnlocked && total > 0 && remainingDue > 0;
  const counterSummaryFr = formatCounterSummary(counter, (id) => BAKERY_BY_ID[id]);
  const groupedCounter = groupCounterIds(counter);
  const cannotAffordCounter = remainingDue > walletTotal && remainingDue > 0;

  function applyNewCounter(nextCounter: string[], currentPurse = purse, currentPaid = paidCents) {
    const nextTotal = nextCounter.reduce((sum, id) => sum + (BAKERY_BY_ID[id]?.price ?? 0), 0);
    const reconciled = reconcilePaidWithTotal(currentPurse, currentPaid, nextTotal);
    setCounter(nextCounter);
    setPurse(reconciled.purse);
    setPaidCents(reconciled.paidCents);
    if (nextTotal > 0 && reconciled.paidCents >= nextTotal) {
      setShortNote("");
      setPaidNote(
        `✅ Paid in full (${eurosInWords(nextTotal)})${
          reconciled.refundedCents > 0 ? ` — ${formatEuros(reconciled.refundedCents)} returned to your purse` : ""
        }. The warm bread is in your bag!`,
      );
    } else if (nextTotal === 0) {
      setShortNote("");
      setPaidNote("");
    } else if (nextTotal - reconciled.paidCents <= sumCoins(reconciled.purse)) {
      setShortNote("");
    }
  }

  function onReply(reply: TalkReply, history: TalkTurn[]) {
    setTurns(history);
    if (reply.phrases.length) onPhrase(reply.phrases, "Boulangerie");
    if (reply.served.length || reply.putBack.length || reply.counterSet !== null) {
      const lastYou = [...history]
        .reverse()
        .find((t) => t.who === "you" && !t.text.startsWith("["))?.text ?? "";
      const nextCounter = applyCounterUpdate({
        currentIds: counter,
        served: reply.served,
        putBack: reply.putBack,
        counterSet: reply.counterSet,
        isValidId: (id) => Boolean(BAKERY_BY_ID[id]),
        alreadyPaidInFull: paid,
        lastPlayerSaid: lastYou,
      });
      applyNewCounter(nextCounter);
    }
  }

  function pointAtItem(id: string) {
    setPointed((curr) => (curr === id ? null : id));
  }

  function buildContext(nextPaidCents: number, extraNote = "", nextCounter = counter, nextPurse = purse): string {
    const nextTotal = nextCounter.reduce((sum, id) => sum + (BAKERY_BY_ID[id]?.price ?? 0), 0);
    const rem = Math.max(0, nextTotal - nextPaidCents);
    const isPaid = forceExitUnlocked || (nextTotal > 0 && rem === 0);
    const summary = formatCounterSummary(nextCounter, (id) => BAKERY_BY_ID[id]) || "nothing yet";
    const purseTotalNow = sumCoins(nextPurse);
    const overBudgetHint =
      !isPaid && rem > purseTotalNow
        ? ` IMPORTANT: The customer only has ${formatEuros(purseTotalNow)} in their purse and CANNOT afford the ${formatEuros(rem)} remaining! Warmly offer in French to put some items back (« Voulez-vous que j'en remette de côté ? ») and call set_counter or put_back as soon as they agree!`
        : "";
    return `Boulangerie de Saint-Aubin. ${
      pointedItem ? `Customer is pointing at ${pointedItem.fr} (id: ${pointedItem.id}) in the display case.` : "Customer is not pointing at anything."
    } On the counter so far: ${summary}. Total bill: ${formatEuros(nextTotal)}. Amount paid so far: ${formatEuros(
      nextPaidCents,
    )}. Remaining due: ${formatEuros(rem)}. Customer's purse holds: ${formatEuros(purseTotalNow)}. PAID: ${
      isPaid
        ? `YES (paid in full: ${formatEuros(nextTotal)} — do NOT call serve again; warmly wish them bonne journée!)`
        : `NO (still owes ${formatEuros(rem)} — do NOT accept verbal claims of payment and do NOT let them leave with only a partial payment!)`
    }.${overBudgetHint}${extraNote ? ` ${extraNote}` : ""} Remember: when they order, call serve (or set_counter if adjusting quantity) and call bill. If they ask to put items back, MUST call set_counter or put_back so the counter total updates!`;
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
        const cantAfford = remainingDue > walletTotal;
        setShortNote(
          cantAfford
            ? `❌ You put down ${eurosInWords(offered)}, and the counter total is ${eurosInWords(remainingDue)} — more than the ${eurosInWords(walletTotal)} in your purse! Ask Martine in French to put some items back (« Pouvez-vous en remettre de côté ? ») or click 🆘 Help.`
            : `❌ You put down ${eurosInWords(offered)}, which is not enough! The total due is ${eurosInWords(remainingDue)} (short by ${eurosInWords(missing)}).`,
        );
        setPaidNote("");
        const offerPutBackInstruction =
          cantAfford || nextShortCount >= 2
            ? ` Since the customer has come up short ${nextShortCount > 1 ? `${nextShortCount} times` : "and doesn't have enough cash in their purse"} (purse only holds ${formatEuros(
                walletTotal,
              )}) and has [${counterSummaryFr}] on the counter, warmly offer in French to put some items back on the shelf (« Vous n'avez pas assez ? Voulez-vous que j'en remette de côté ? »), and call set_counter or put_back as soon as they say how many they want!`
            : "";
        setPaymentEvent({
          id: Date.now(),
          shown: `[Put down ${eurosInWords(offered)} — short of ${eurosInWords(remainingDue)}]`,
          prompt: `[The customer put ${formatEuros(offered)} on the counter, which is SHORT of the ${formatEuros(
            remainingDue,
          )} due (missing ${formatEuros(missing)}). Push the ${formatEuros(offered)} back, call bill, and tell them in French how much they put down (${formatEuros(
            offered,
          )}) and that the total is ${formatEuros(remainingDue)} so ${formatEuros(missing)} is still missing!${offerPutBackInstruction}]`,
          updatedContext: buildContext(
            paidCents,
            `Customer just tried to pay only ${formatEuros(offered)} on a ${formatEuros(remainingDue)} bill (short attempt #${nextShortCount}).`,
          ),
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
      `✅ Paid ${eurosInWords(result.paid)} for ${eurosInWords(remainingDue)}${back ? ` (${formatEuros(back)} change returned)` : ""}. The warm bread is in your bag!`,
    );
    setPaymentEvent({
      id: Date.now(),
      shown: `[Handed over ${eurosInWords(result.paid)}${back ? ` · received ${formatEuros(back)} change` : ""}]`,
      prompt: `[The customer handed over ${formatEuros(result.paid)} to pay the ${formatEuros(remainingDue)} bill.${
        back ? ` You gave them ${formatEuros(back)} in change.` : " Exact change."
      } The total of ${formatEuros(total)} is now PAID IN FULL. Do NOT call serve again! Thank them warmly in French, mention the change if any, and wish them bonne journée!]`,
      updatedContext: buildContext(nextPaid, "", counter, result.purse),
    });
    return true;
  }

  function handleRestart(archived: TalkTurn[]) {
    setTurns(archived);
    setPointed(null);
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
      nextCounter = expandCounterLines(
        overrides.setCounter.filter((c) => Boolean(BAKERY_BY_ID[c.id])),
      );
    }
    const nextTotal = nextCounter.reduce((sum, id) => sum + (BAKERY_BY_ID[id]?.price ?? 0), 0);
    if (overrides.markPaid && nextTotal > 0) {
      nextPaid = nextTotal;
    }
    if (overrides.unlockExit) {
      setForceExitUnlocked(true);
    }
    applyNewCounter(nextCounter, nextPurse, nextPaid);
  }

  const boughtItems = counter
    .map((id) => BAKERY_BY_ID[id])
    .filter((item): item is BakeryItem => Boolean(item));

  const countsById = Object.fromEntries(groupedCounter.map((g) => [g.id, g.qty]));

  return (
    <section aria-label="La Boulangerie">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/sejour/v2/scenes/boulangerie.jpg" alt="Inside the village boulangerie" className="sj-photo" />
      <div className="sj-sheet">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[12px] uppercase tracking-widest text-[var(--ep-ink-soft)]">Saint-Aubin · Boulangerie</p>
            <h2 className="ep-display text-[28px]">La Boulangerie</h2>
          </div>
          {paid ? (
            <button
              type="button"
              className="ep-button ep-primary shadow-sm ring-2 ring-emerald-600/40"
              onClick={() => onDone(turns, boughtItems.length ? boughtItems : [BAKERY_ITEMS[0]!], purse)}
            >
              🥖 Bring the bread home →
            </button>
          ) : null}
        </div>
        <p className="mt-1 text-[15px]">
          Warm loaves and pastries sit behind the glass counter. You can point at something in the display case, then speak to the baker to order.
        </p>

        {/* Display case: clicking only points, never adds to cart */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {BAKERY_ITEMS.map((item) => {
            const active = pointed === item.id;
            const qtyOnCounter = countsById[item.id] ?? 0;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => pointAtItem(item.id)}
                className={`relative flex items-center gap-2 rounded-lg border p-2 text-left transition ${
                  active
                    ? "border-[var(--ep-ink)] bg-amber-100/90 ring-2 ring-amber-800/30"
                    : qtyOnCounter > 0
                      ? "border-amber-700/50 bg-white/90"
                      : "border-black/15 bg-white/60 hover:bg-white/90"
                }`}
              >
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt="" className="h-10 w-10 rounded object-cover" />
                ) : (
                  <span className="text-2xl">{item.icon}</span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold">
                    {active ? "👉 " : ""}
                    {item.fr}
                  </p>
                  <p className="truncate text-[12px] text-[var(--ep-ink-soft)]">
                    {eurosInWords(item.price)}
                  </p>
                </div>
                {qtyOnCounter > 0 ? (
                  <span className="rounded-full bg-amber-900 px-2 py-0.5 text-[11px] font-bold text-amber-50">
                    ×{qtyOnCounter}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/60 p-2.5 text-[14px]">
          <div>
            {counter.length ? (
              <span>
                Placed on the counter:{" "}
                <strong>{counterSummaryFr}</strong> ({eurosInWords(total)})
              </span>
            ) : pointedItem ? (
              <span>
                👉 Pointing at <strong>{pointedItem.fr}</strong>. Ask for it in French!
              </span>
            ) : (
              <span>Tap an item in the display case to point at it, then order in French.</span>
            )}
          </div>
          {cannotAffordCounter ? (
            <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-[12px] font-semibold text-amber-950">
              Purse: {eurosInWords(walletTotal)} — ask Martine to put some back!
            </span>
          ) : null}
        </div>

        {shortNote ? (
          <div className="mt-3 rounded-lg border-2 border-amber-700 bg-amber-100 p-3 text-[15px]">
            <p className="font-semibold text-amber-950">{shortNote}</p>
          </div>
        ) : null}

        {paidNote ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border-2 border-emerald-700 bg-emerald-50 p-3 text-[15px]">
            <p className="font-semibold text-emerald-950">{paidNote}</p>
            <button
              type="button"
              className="ep-button ep-primary"
              onClick={() => onDone(turns, boughtItems.length ? boughtItems : [BAKERY_ITEMS[0]!], purse)}
            >
              🥖 Bring the bread home →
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
            title="Martine"
            portrait="/sejour/v2/people/martine.jpg"
            character="martine"
            role="baker"
            who="martine"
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
              scene: "boulangerie",
              npcName: knownIds.includes("martine") ? "Martine" : "the baker",
              counter: groupedCounter.map(({ id, qty }) => ({
                id,
                label: BAKERY_BY_ID[id]?.fr ?? id,
                qty,
                unitPriceCents: BAKERY_BY_ID[id]?.price ?? 0,
              })),
              catalog: BAKERY_ITEMS.map((item) => ({
                id: item.id,
                label: item.fr,
                priceCents: item.price,
              })),
              totalCents: total,
              paidCents,
              remainingDueCents: remainingDue,
              walletCents: walletTotal,
            }}
            onHelpOverrides={handleHelpOverrides}
            onRestart={handleRestart}
            canEnd={paid}
            blockedEndReason={
              cannotAffordCounter
                ? `The counter total (${eurosInWords(remainingDue)}) is more than the ${eurosInWords(walletTotal)} in your purse! Ask Martine in French to put some items back (« Pouvez-vous en remettre de côté ? ») or click 🆘 Help.`
                : counter.length > 0
                  ? `You owe ${eurosInWords(remainingDue)} for ${counterSummaryFr}. Tap the coins/notes in the Payment Tray above and press "Hand it over" to pay the full ${eurosInWords(remainingDue)} before leaving!`
                  : "Order bread or a pastry in French first so Martine places it on the counter, then pay the full amount with your coins/notes before leaving."
            }
            blockedActionLabel={showPayTray && !cannotAffordCounter ? "💶 Scroll to Payment Tray ↑" : undefined}
            onBlockedAction={
              showPayTray && !cannotAffordCounter
                ? () => payTrayRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
                : undefined
            }
            endLabel="🥖 Bring the bread home →"
            actionPrompt="✅ Bread is paid for and in your bag! Press here to head home:"
            onReply={onReply}
            onEnd={(history) =>
              onDone(
                history.length ? history : turns,
                boughtItems.length ? boughtItems : [BAKERY_ITEMS[0]!],
                purse,
              )
            }
          />
        </div>
      </div>
    </section>
  );
}
