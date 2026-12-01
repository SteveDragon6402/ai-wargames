import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BAKERY_BY_ID } from "../data/bakery";
import {
  applyCounterUpdate,
  detectStuckConversation,
  formatCounterSummary,
  formatFrenchQuantity,
  reconcilePaidWithTotal,
} from "./counter";

describe("French counter quantity formatting", () => {
  it("formats singular and plural bakery quantities as 'une baguette', 'deux baguettes', 'trois baguettes'", () => {
    const bag = BAKERY_BY_ID.baguette!;
    assert.equal(formatFrenchQuantity(1, bag.fr, bag.frPlural), "une baguette tradition");
    assert.equal(formatFrenchQuantity(2, bag.fr, bag.frPlural), "deux baguettes tradition");
    assert.equal(formatFrenchQuantity(3, bag.fr, bag.frPlural), "trois baguettes tradition");

    const summary = formatCounterSummary(
      ["baguette", "baguette", "baguette", "croissant"],
      (id) => BAKERY_BY_ID[id],
    );
    assert.equal(summary, "trois baguettes tradition, un croissant au beurre");
  });
});

describe("applyCounterUpdate transaction guardrails", () => {
  const isValid = (id: string) => Boolean(BAKERY_BY_ID[id]);

  it("prevents accidental baguette stacking when repeating a singular order", () => {
    const c1 = applyCounterUpdate({
      currentIds: [],
      served: ["baguette"],
      isValidId: isValid,
      alreadyPaidInFull: false,
      lastPlayerSaid: "Bonjour, je voudrais une baguette s'il vous plaît",
    });
    assert.deepEqual(c1, ["baguette"]);

    // Repeating singular "une baguette" or asking the price does NOT stack a 2nd baguette
    const c2 = applyCounterUpdate({
      currentIds: c1,
      served: ["baguette"],
      isValidId: isValid,
      alreadyPaidInFull: false,
      lastPlayerSaid: "Une baguette, combien ça coûte ?",
    });
    assert.deepEqual(c2, ["baguette"]);
  });

  it("sets exact count to 2 (not 1+2=3) when customer upgrades to 'deux baguettes', and adds +1 on 'encore une'", () => {
    const c2 = applyCounterUpdate({
      currentIds: ["baguette"],
      served: ["baguette", "baguette"],
      isValidId: isValid,
      alreadyPaidInFull: false,
      lastPlayerSaid: "Deux baguettes, s'il vous plaît",
    });
    assert.deepEqual(c2, ["baguette", "baguette"]);

    const c3 = applyCounterUpdate({
      currentIds: c2,
      served: ["baguette"],
      isValidId: isValid,
      alreadyPaidInFull: false,
      lastPlayerSaid: "Et encore une baguette s'il vous plaît",
    });
    assert.deepEqual(c3, ["baguette", "baguette", "baguette"]);
  });

  it("supports putBack and set_counter when putting extra items away", () => {
    const reduced = applyCounterUpdate({
      currentIds: ["baguette", "baguette", "baguette", "baguette", "baguette"],
      putBack: ["baguette", "baguette"],
      isValidId: isValid,
      alreadyPaidInFull: false,
      lastPlayerSaid: "Pouvez-vous en remettre deux ?",
    });
    assert.equal(reduced.length, 3);

    const exact = applyCounterUpdate({
      currentIds: reduced,
      counterSet: [{ id: "baguette", qty: 1 }],
      isValidId: isValid,
      alreadyPaidInFull: false,
      lastPlayerSaid: "En fait, juste une baguette",
    });
    assert.deepEqual(exact, ["baguette"]);
  });

  it("ignores stray serve calls on thank-you turns after payment is already complete", () => {
    const afterPay = applyCounterUpdate({
      currentIds: ["baguette", "baguette", "baguette"],
      served: ["baguette", "baguette", "baguette"],
      isValidId: isValid,
      alreadyPaidInFull: true,
      lastPlayerSaid: "",
    });
    assert.equal(afterPay.length, 3);
  });

  it("reconciles overpayment and unlocks exit when counter shrinks to <= paidCents", () => {
    // Customer already paid 360c (3 baguettes) and counter is reduced to 2 baguettes (240c)
    const res = reconcilePaidWithTotal([100], 360, 240);
    assert.equal(res.paidCents, 240);
    assert.equal(res.refundedCents, 120);
    assert.deepEqual(res.purse, [100, 100, 20]);
  });
});

describe("detectStuckConversation loop detector", () => {
  it("flags stuck state on unaffordable counter, repeated short payments, or repeated lines", () => {
    const unaffordable = detectStuckConversation({
      history: [{ who: "you", text: "Je voudrais du pain" }],
      canEnd: false,
      remainingDue: 720,
      walletTotal: 500,
    });
    assert.equal(unaffordable.stuck, true);

    const shortLoop = detectStuckConversation({
      history: [{ who: "you", text: "Voilà" }],
      canEnd: false,
      shortAttempts: 2,
      remainingDue: 240,
      walletTotal: 500,
    });
    assert.equal(shortLoop.stuck, true);

    const repeatedLines = detectStuckConversation({
      history: [
        { who: "you", text: "je voudrais une baguette" },
        { who: "them", text: "Ça fait un euro vingt." },
        { who: "you", text: "je voudrais une baguette s'il vous plaît" },
        { who: "them", text: "Un euro vingt, s'il vous plaît." },
        { who: "you", text: "je voudrais une baguette" },
      ],
      canEnd: false,
    });
    assert.equal(repeatedLines.stuck, true);

    const healthyPaid = detectStuckConversation({
      history: repeatedLines ? [{ who: "you", text: "Merci !" }] : [],
      canEnd: true,
      shortAttempts: 0,
      remainingDue: 0,
      walletTotal: 380,
    });
    assert.equal(healthyPaid.stuck, false);
  });
});
