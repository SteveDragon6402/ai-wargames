import { NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { anthropicClient, createMessage, toolUses } from "@/lib/anthropic";
import { formatEuros } from "@/app/epicerie/lib/shop";

export const maxDuration = 60;

export interface HelpCounterEntry {
  id: string;
  label: string;
  qty: number;
  unitPriceCents: number;
}

export interface HelpCatalogEntry {
  id: string;
  label: string;
  priceCents: number;
}

export interface HelpRequestBody {
  scene?: string;
  npcName?: string;
  context?: string;
  history?: { who?: string; text?: string }[];
  counter?: HelpCounterEntry[];
  basket?: HelpCounterEntry[];
  catalog?: HelpCatalogEntry[];
  totalCents?: number;
  paidCents?: number;
  remainingDueCents?: number;
  walletCents?: number;
  canEnd?: boolean;
  blockedReason?: string;
  playerMessage?: string;
  helpCount?: number;
  forceIntervention?: boolean;
}

export interface HelpOverrides {
  setCounter?: { id: string; qty: number }[];
  setBasket?: { id: string; qty: number }[];
  topUpCents?: number;
  markPaid?: boolean;
  unlockExit?: boolean;
  overrideSummary?: string;
}

export interface HelpResponse {
  diagnosis: string;
  advice: string;
  phrasesToTry: { fr: string; en: string }[];
  npcPromptInjection?: string;
  overrides?: HelpOverrides;
}

const RESCUE_TOOL: Anthropic.Tool = {
  name: "rescue_decision",
  description:
    "Diagnose why the student is stuck in this scene, give clear guidance + French phrases to try first, optionally inject a hidden cooperation note into the NPC, and—only as a last resort or when requested—exercise override authority to adjust the counter/basket, top up cash, or unlock the exit.",
  input_schema: {
    type: "object",
    properties: {
      diagnosis: {
        type: "string",
        description: "1-2 plain English sentences explaining what is happening in the scene right now.",
      },
      advice: {
        type: "string",
        description: "Concrete, friendly next step for the student (e.g. what to say, or which UI button/coin tray to click).",
      },
      phrasesToTry: {
        type: "array",
        description: "1 to 3 helpful French lines the student can say right now, with English translations.",
        items: {
          type: "object",
          properties: {
            fr: { type: "string" },
            en: { type: "string" },
          },
          required: ["fr", "en"],
        },
      },
      npcPromptInjection: {
        type: "string",
        description:
          "Optional hidden instruction injected into the NPC's next turn so the NPC cooperates smoothly (e.g. 'If the customer asks to put items back, call set_counter immediately to keep only 1 item and call bill.').",
      },
      overrides: {
        type: "object",
        description:
          "AUTHORITATIVE OVERRIDES (Last Resort!). Leave empty on a normal first-time Help click where coaching solves the issue. Populate ONLY if forceIntervention is true, helpCount >= 2 and they are still stuck, or the game state itself is impossible/broken (e.g. zero affordable way forward or state desync).",
        properties: {
          setCounter: {
            type: "array",
            description: "Rewrite the items and quantities currently on the shop counter or restaurant table.",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                qty: { type: "integer", minimum: 0, maximum: 12 },
              },
              required: ["id", "qty"],
            },
          },
          setBasket: {
            type: "array",
            description: "Rewrite the items and quantities in the customer's shopping basket.",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                qty: { type: "integer", minimum: 0, maximum: 12 },
              },
              required: ["id", "qty"],
            },
          },
          topUpCents: {
            type: "integer",
            minimum: 0,
            maximum: 2500,
            description: "Emergency cents to add to the student's wallet only if they genuinely cannot afford even 1 required item.",
          },
          markPaid: {
            type: "boolean",
            description: "Mark the current counter/bill paid in full if payment state got stuck.",
          },
          unlockExit: {
            type: "boolean",
            description: "Force-unlock the scene's Leave/Continue button so the student is never soft-locked.",
          },
          overrideSummary: {
            type: "string",
            description: "Short plain-English summary of what you adjusted on their behalf.",
          },
        },
      },
    },
    required: ["diagnosis", "advice", "phrasesToTry"],
  },
};

function deterministicFallback(body: HelpRequestBody): HelpResponse {
  const counter = Array.isArray(body.counter) ? body.counter : [];
  const total = Math.max(0, Number(body.totalCents) || 0);
  const paid = Math.max(0, Number(body.paidCents) || 0);
  const due = Math.max(0, Number(body.remainingDueCents) ?? Math.max(0, total - paid));
  const wallet = Math.max(0, Number(body.walletCents) || 0);
  const force = Boolean(body.forceIntervention) || (Number(body.helpCount) || 1) >= 3;
  const npc = body.npcName || "the villager";

  // Case 1: Counter costs more than the money in the student's wallet!
  if (due > 0 && wallet < due && counter.length > 0) {
    if (force) {
      const first = counter[0]!;
      const affordableQty = Math.max(1, Math.floor((wallet + paid) / Math.max(1, first.unitPriceCents)));
      const clampedQty = Math.min(first.qty, affordableQty);
      const newCost = clampedQty * first.unitPriceCents;
      const neededTopUp = newCost > wallet + paid ? newCost - (wallet + paid) : 0;
      return {
        diagnosis: `Your counter total (${formatEuros(total)}) was higher than the cash in your purse (${formatEuros(wallet)}).`,
        advice: `I put the extra items back on the shelf for you so your counter now has ${clampedQty} × ${first.label} (${formatEuros(newCost)}). Now tap your coins in the Payment Tray and press "Hand it over"!`,
        phrasesToTry: [
          { fr: "Voilà, merci beaucoup !", en: "Here you go, thank you very much!" },
          { fr: "Bonne journée, au revoir !", en: "Have a nice day, goodbye!" },
        ],
        npcPromptInjection: `The counter was adjusted down to ${clampedQty}x ${first.id} so the customer can afford it. Call set_counter with [{ id: "${first.id}", qty: ${clampedQty} }] and warmly accept payment once they hand over the coins.`,
        overrides: {
          setCounter: [{ id: first.id, qty: clampedQty }],
          ...(neededTopUp > 0 ? { topUpCents: neededTopUp } : {}),
          overrideSummary: `Put extra items back — counter set to ${clampedQty} × ${first.label}${neededTopUp > 0 ? ` (+${formatEuros(neededTopUp)} added to purse)` : ""}.`,
        },
      };
    }

    const first = counter[0]!;
    return {
      diagnosis: `Right now there is ${formatEuros(total)} of items on the counter, which is more than the ${formatEuros(wallet)} in your purse.`,
      advice: `Ask ${npc} in French to put some back so you only keep what you want! (If ${npc} still doesn't adjust the counter, click "Fix my cart / Unlock exit" below and I'll adjust it directly.)`,
      phrasesToTry: [
        {
          fr: `Excusez-moi, je n'ai pas assez d'argent. Pouvez-vous en remettre de côté ? Je voudrais seulement ${first.label}.`,
          en: `Excuse me, I don't have enough money. Can you put some away? I would only like ${first.label}.`,
        },
        {
          fr: "Juste un, s'il vous plaît !",
          en: "Just one, please!",
        },
      ],
      npcPromptInjection: `IMPORTANT: The customer only has ${formatEuros(wallet)} in their purse and cannot afford the ${formatEuros(total)} on the counter! As soon as they ask to put items back or reduce the quantity, warmly agree and MUST call set_counter (e.g. [{ id: "${first.id}", qty: 1 }]) and bill!`,
    };
  }

  // Case 2: Unpaid balance that the student CAN afford with their coins
  if (due > 0 && wallet >= due) {
    if (force) {
      return {
        diagnosis: `There was still ${formatEuros(due)} waiting to be paid on the tray.`,
        advice: `I've settled the till and unlocked the exit for you — click the green button below the chat to head out!`,
        phrasesToTry: [{ fr: "Merci beaucoup, bonne journée !", en: "Thank you very much, have a good day!" }],
        overrides: {
          markPaid: true,
          unlockExit: true,
          overrideSummary: "Marked bill settled and unlocked the exit button.",
        },
      };
    }
    return {
      diagnosis: `You have ${formatEuros(wallet)} in your purse and ${formatEuros(due)} due on the counter. Saying you paid in chat doesn't transfer coins automatically!`,
      advice: `Scroll up to the Payment Tray, tap coins/bills totaling at least ${formatEuros(due)}, and press "Hand it over". Once paid, the green leave button appears!`,
      phrasesToTry: [
        { fr: "Voici la monnaie, merci !", en: "Here is the change, thank you!" },
        { fr: "Combien je vous dois ?", en: "How much do I owe you?" },
      ],
    };
  }

  // Case 3: Force unlock in any non-paid / social / empty-counter scene
  if (force && !body.canEnd) {
    return {
      diagnosis: body.blockedReason || "This scene's completion gate hadn't unlocked yet.",
      advice: "I've unlocked the exit button for you so you can move forward right away!",
      phrasesToTry: [{ fr: "Merci beaucoup, à bientôt !", en: "Thank you very much, see you soon!" }],
      overrides: {
        unlockExit: true,
        overrideSummary: "Unlocked the scene exit button so you can continue.",
      },
    };
  }

  // Default coaching
  return {
    diagnosis: body.blockedReason || `You are chatting with ${npc} in ${body.scene || "Saint-Aubin"}.`,
    advice:
      body.canEnd
        ? "You're all set! Press the green action button below the conversation whenever you're ready to continue."
        : "Try one of the French phrases below to move the conversation forward, or click 'Fix my cart / Unlock exit' if something in the scene is genuinely stuck.",
    phrasesToTry: [
      { fr: "Bonjour ! Je voudrais une baguette, s'il vous plaît.", en: "Hello! I would like a baguette, please." },
      { fr: "Combien ça coûte, s'il vous plaît ?", en: "How much does it cost, please?" },
      { fr: "Pouvez-vous répéter plus lentement ?", en: "Can you repeat more slowly?" },
    ],
  };
}

export async function POST(req: NextRequest) {
  const body = ((await req.json().catch(() => null)) ?? {}) as HelpRequestBody;
  const client = anthropicClient();
  if ("error" in client) {
    return NextResponse.json(deterministicFallback(body));
  }

  const historyLines = (Array.isArray(body.history) ? body.history : [])
    .slice(-18)
    .map((t) => `${t.who === "you" ? "Student" : (body.npcName || "NPC")}: ${String(t.text ?? "").slice(0, 320)}`)
    .join("\n");

  const counterDesc = (Array.isArray(body.counter) ? body.counter : [])
    .map((c) => `${c.qty}x ${c.id} (${c.label}, ${formatEuros(c.unitPriceCents)} each)`)
    .join(", ") || "empty";

  const basketDesc = (Array.isArray(body.basket) ? body.basket : [])
    .map((b) => `${b.qty}x ${b.id} (${b.label}, ${formatEuros(b.unitPriceCents)} each)`)
    .join(", ") || "empty";

  const catalogDesc = (Array.isArray(body.catalog) ? body.catalog : [])
    .map((c) => `${c.id}: ${c.label} (${formatEuros(c.priceCents)})`)
    .join("; ") || "n/a";

  const validCatalogIds = new Set((Array.isArray(body.catalog) ? body.catalog : []).map((c) => c.id));
  for (const c of body.counter ?? []) validCatalogIds.add(c.id);
  for (const b of body.basket ?? []) validCatalogIds.add(b.id);

  const helpCount = Math.max(1, Number(body.helpCount) || 1);
  const forceIntervention = Boolean(body.forceIntervention);

  const system = `You are the Rescue & Guidance Agent for "Le Séjour", an immersive French-village language game.
The student clicked the 🆘 Help button during an interaction.

YOUR ROLE & ESCALATION RULES:
1. FIRST RESORT (Default when forceIntervention is false and helpCount === 1):
   - Diagnose clearly what is happening right now (e.g., too many baguettes on the counter exceeding their purse, haven't clicked coins on the Payment Tray yet, need to eat bites on their plate, need a couple more French turns, etc.).
   - Tell them warmly how to solve it themselves AND give 1-3 exact French phrases they can say right now (e.g., if they have too many items on the counter: how to ask the shopkeeper to put some away!).
   - You MAY include \`npcPromptInjection\` so the NPC immediately cooperates on the very next turn (e.g., instructing Martine to call \`set_counter\` as soon as they ask!).
   - Do NOT populate \`overrides\` on helpCount === 1 UNLESS the state is genuinely glitched/impossible (for example: they already paid in full yet \`canEnd\` is false, or even 1 single item costs more than their entire purse + paid amount).
2. LAST RESORT / DIRECT INTERVENTION (When \`forceIntervention\` is true, OR \`helpCount >= 2\` and they are still stuck, OR the player explicitly asks you to fix/reset/unlock):
   - You have FULL AUTHORITY to break normal scene rules and fix their state via \`overrides\`:
     * \`setCounter\`: trim or fix items on the counter/table (only use valid item IDs from the catalog/counter).
     * \`setBasket\`: fix items in their basket.
     * \`topUpCents\`: add coins to their wallet if they lack money for a needed purchase.
     * \`markPaid\`: settle a stuck payment.
     * \`unlockExit\`: unlock the Leave / Continue button immediately so they are never trapped.
   - Always explain clearly in \`overrideSummary\` and \`advice\` what you changed for them.`;

  const snapshot = [
    `Scene: ${body.scene ?? "unknown"} | NPC: ${body.npcName ?? "Villager"}`,
    `Help clicks so far in this scene: ${helpCount} | Player requested direct fix (forceIntervention): ${forceIntervention ? "YES" : "NO"}`,
    body.playerMessage ? `Student's note to Help Agent: "${String(body.playerMessage).slice(0, 400)}"` : "Student's note: (clicked Help button without typing a custom note)",
    `Can leave scene right now (canEnd): ${body.canEnd ? "YES" : "NO"}`,
    `Blocked exit reason shown by UI: ${body.blockedReason || "none"}`,
    `Counter / Table items: ${counterDesc}`,
    `Shopping basket items: ${basketDesc}`,
    `Available shop/menu catalog IDs: ${catalogDesc}`,
    `Money: Total bill = ${formatEuros(Number(body.totalCents) || 0)} | Paid so far = ${formatEuros(Number(body.paidCents) || 0)} | Remaining due = ${formatEuros(Number(body.remainingDueCents) || 0)} | Cash in student's purse = ${formatEuros(Number(body.walletCents) || 0)}`,
    `Scene context: ${String(body.context ?? "").slice(0, 1000)}`,
    `Recent conversation:\n${historyLines || "(no lines spoken yet)"}`,
  ].join("\n");

  try {
    const response = await createMessage(client, {
      max_tokens: 900,
      system,
      tools: [RESCUE_TOOL],
      tool_choice: { type: "tool", name: "rescue_decision" },
      messages: [{ role: "user", content: snapshot }],
    });

    if ("error" in response) {
      return NextResponse.json(deterministicFallback(body));
    }

    const call = toolUses(response).find((t) => t.name === "rescue_decision");
    if (!call || !call.input || typeof call.input !== "object") {
      return NextResponse.json(deterministicFallback(body));
    }

    const raw = call.input as Record<string, unknown>;
    const diagnosis = typeof raw.diagnosis === "string" && raw.diagnosis.trim()
      ? raw.diagnosis.trim().slice(0, 500)
      : deterministicFallback(body).diagnosis;
    const advice = typeof raw.advice === "string" && raw.advice.trim()
      ? raw.advice.trim().slice(0, 600)
      : deterministicFallback(body).advice;

    const phrasesToTry = Array.isArray(raw.phrasesToTry)
      ? raw.phrasesToTry
          .filter((p): p is { fr: string; en: string } => Boolean(p && typeof (p as any).fr === "string" && typeof (p as any).en === "string"))
          .slice(0, 3)
          .map((p) => ({ fr: p.fr.trim().slice(0, 220), en: p.en.trim().slice(0, 220) }))
      : [];

    const npcPromptInjection =
      typeof raw.npcPromptInjection === "string" && raw.npcPromptInjection.trim()
        ? raw.npcPromptInjection.trim().slice(0, 500)
        : undefined;

    let overrides: HelpOverrides | undefined;
    if (raw.overrides && typeof raw.overrides === "object") {
      const ov = raw.overrides as Record<string, unknown>;
      const cleanSetCounter = Array.isArray(ov.setCounter)
        ? ov.setCounter
            .filter((i): i is Record<string, unknown> => Boolean(i && typeof i === "object"))
            .map((i) => ({
              id: String(i.id ?? ""),
              qty: Math.max(0, Math.min(12, Math.round(Number(i.qty) || 0))),
            }))
            .filter((i) => i.id && (validCatalogIds.size === 0 || validCatalogIds.has(i.id)))
        : undefined;

      const cleanSetBasket = Array.isArray(ov.setBasket)
        ? ov.setBasket
            .filter((i): i is Record<string, unknown> => Boolean(i && typeof i === "object"))
            .map((i) => ({
              id: String(i.id ?? ""),
              qty: Math.max(0, Math.min(12, Math.round(Number(i.qty) || 0))),
            }))
            .filter((i) => i.id && (validCatalogIds.size === 0 || validCatalogIds.has(i.id)))
        : undefined;

      const topUpCents =
        typeof ov.topUpCents === "number" && Number.isFinite(ov.topUpCents) && ov.topUpCents > 0
          ? Math.min(2500, Math.round(ov.topUpCents))
          : undefined;
      const markPaid = ov.markPaid === true ? true : undefined;
      const unlockExit = ov.unlockExit === true ? true : undefined;
      const overrideSummary =
        typeof ov.overrideSummary === "string" && ov.overrideSummary.trim()
          ? ov.overrideSummary.trim().slice(0, 300)
          : undefined;

      if (cleanSetCounter !== undefined || cleanSetBasket !== undefined || topUpCents || markPaid || unlockExit) {
        overrides = {
          ...(cleanSetCounter !== undefined ? { setCounter: cleanSetCounter } : {}),
          ...(cleanSetBasket !== undefined ? { setBasket: cleanSetBasket } : {}),
          ...(topUpCents ? { topUpCents } : {}),
          ...(markPaid ? { markPaid } : {}),
          ...(unlockExit ? { unlockExit } : {}),
          ...(overrideSummary ? { overrideSummary } : {}),
        };
      }
    }

    // Guarantee that if the user explicitly clicked "Fix my cart / Unlock exit" and the LLM forgot to include overrides, deterministic fallback overrides kick in!
    if (forceIntervention && !overrides) {
      const fb = deterministicFallback({ ...body, forceIntervention: true });
      overrides = fb.overrides;
    }

    return NextResponse.json({
      diagnosis,
      advice,
      phrasesToTry: phrasesToTry.length ? phrasesToTry : deterministicFallback(body).phrasesToTry,
      npcPromptInjection,
      overrides,
    } satisfies HelpResponse);
  } catch {
    return NextResponse.json(deterministicFallback(body));
  }
}
