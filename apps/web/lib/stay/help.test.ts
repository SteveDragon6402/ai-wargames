import assert from "node:assert/strict";
import { test } from "node:test";
import { parseStayHelpDecision, stayHelpFallback } from "./help";

test("stay help fallback trims an over-budget counter when forced", () => {
  const response = stayHelpFallback("espanol", {
    npcName: "Lucía",
    forceIntervention: true,
    totalCents: 900,
    remainingDueCents: 900,
    walletCents: 250,
    counter: [{ id: "cafe", label: "café", qty: 5, unitPriceCents: 180 }],
  });
  assert.ok(response.overrides?.setCounter);
  assert.equal(response.overrides!.setCounter![0]?.id, "cafe");
  assert.ok((response.overrides!.setCounter![0]?.qty ?? 9) <= 1);
  assert.ok(response.phrasesToTry.some((p) => /gracias|hasta/i.test(p.native)));
});

test("stay help fallback coaches unpaid but affordable German till, then unlocks on force", () => {
  const coach = stayHelpFallback("aufenthalt", {
    totalCents: 320,
    remainingDueCents: 320,
    walletCents: 700,
    counter: [{ id: "broetchen", label: "Brötchen", qty: 2, unitPriceCents: 160 }],
  });
  assert.equal(coach.overrides, undefined);
  assert.ok(coach.phrasesToTry.some((p) => /bitte|danke/i.test(p.native)));

  const forced = stayHelpFallback("aufenthalt", {
    forceIntervention: true,
    canEnd: false,
    blockedReason: "Chat a little more before this outing can count.",
  });
  assert.equal(forced.overrides?.unlockExit, true);
});

test("parseStayHelpDecision accepts native or fr phrase keys and clamps overrides", () => {
  const parsed = parseStayHelpDecision(
    "espanol",
    { catalog: [{ id: "cafe", label: "café", priceCents: 180 }] },
    {
      diagnosis: "Too many coffees.",
      advice: "Ask to keep one.",
      phrasesToTry: [{ fr: "Solo uno, por favor.", en: "Just one." }],
      overrides: {
        setCounter: [{ id: "cafe", qty: 99 }, { id: "bogus", qty: 1 }],
        unlockExit: true,
      },
    },
  );
  assert.equal(parsed.phrasesToTry[0]?.native, "Solo uno, por favor.");
  assert.deepEqual(parsed.overrides?.setCounter, [{ id: "cafe", qty: 12 }]);
  assert.equal(parsed.overrides?.unlockExit, true);
});
