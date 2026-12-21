import { formatEuro } from "./money";
import type { StayTrackId } from "./types";

export interface StayHelpCounterEntry {
  id: string;
  label: string;
  qty: number;
  unitPriceCents: number;
}

export interface StayHelpCatalogEntry {
  id: string;
  label: string;
  priceCents: number;
}

export interface StayHelpRequest {
  scene?: string;
  npcName?: string;
  context?: string;
  history?: { who?: string; text?: string }[];
  counter?: StayHelpCounterEntry[];
  basket?: StayHelpCounterEntry[];
  catalog?: StayHelpCatalogEntry[];
  totalCents?: number;
  paidCents?: number;
  remainingDueCents?: number;
  walletCents?: number;
  canEnd?: boolean;
  blockedReason?: string;
  playerMessage?: string;
  helpCount?: number;
  forceIntervention?: boolean;
  language?: string;
  town?: string;
}

export interface StayHelpOverrides {
  setCounter?: { id: string; qty: number }[];
  setBasket?: { id: string; qty: number }[];
  topUpCents?: number;
  markPaid?: boolean;
  unlockExit?: boolean;
  overrideSummary?: string;
}

export interface StayHelpResponse {
  diagnosis: string;
  advice: string;
  phrasesToTry: { native: string; en: string }[];
  npcPromptInjection?: string;
  overrides?: StayHelpOverrides;
}

function qtyRows(rows: StayHelpCounterEntry[] | undefined): StayHelpCounterEntry[] {
  return Array.isArray(rows) ? rows.filter((row) => row && typeof row.id === "string") : [];
}

function coachingPhrases(track: StayTrackId): { native: string; en: string }[] {
  if (track === "espanol") {
    return [
      { native: "Hola, ¿me pone un café, por favor?", en: "Hello, a coffee please?" },
      { native: "¿Cuánto es, por favor?", en: "How much is it, please?" },
      { native: "¿Puede repetir más despacio?", en: "Can you repeat more slowly?" },
    ];
  }
  return [
    { native: "Guten Tag, ein Brötchen bitte.", en: "Hello, a bread roll please." },
    { native: "Was kostet das, bitte?", en: "What does that cost, please?" },
    { native: "Können Sie das bitte langsamer wiederholen?", en: "Can you repeat that more slowly?" },
  ];
}

function thanksPhrase(track: StayTrackId): { native: string; en: string } {
  return track === "espanol"
    ? { native: "Muchas gracias, hasta luego.", en: "Thank you very much, see you later." }
    : { native: "Vielen Dank, auf Wiedersehen.", en: "Thank you very much, goodbye." };
}

function payPhrase(track: StayTrackId): { native: string; en: string } {
  return track === "espanol"
    ? { native: "Aquí tiene, gracias.", en: "Here you are, thank you." }
    : { native: "Bitte sehr, danke!", en: "Here you go, thanks!" };
}

export function stayHelpFallback(track: StayTrackId, body: StayHelpRequest): StayHelpResponse {
  const counter = qtyRows(body.counter);
  const total = Math.max(0, Number(body.totalCents) || 0);
  const paid = Math.max(0, Number(body.paidCents) || 0);
  const due = Math.max(0, Number(body.remainingDueCents) || Math.max(0, total - paid));
  const wallet = Math.max(0, Number(body.walletCents) || 0);
  const force = Boolean(body.forceIntervention) || (Number(body.helpCount) || 1) >= 3;
  const npc = body.npcName || "the villager";
  const lang = track === "espanol" ? "Spanish" : "German";

  if (due > 0 && wallet < due && counter.length > 0) {
    const first = counter[0]!;
    if (force) {
      const affordableQty = Math.max(1, Math.floor((wallet + paid) / Math.max(1, first.unitPriceCents)));
      const clampedQty = Math.min(first.qty, affordableQty);
      const newCost = clampedQty * first.unitPriceCents;
      const neededTopUp = newCost > wallet + paid ? newCost - (wallet + paid) : 0;
      return {
        diagnosis: `Your counter total (${formatEuro(total)}) was higher than the cash in your purse (${formatEuro(wallet)}).`,
        advice: `I put the extra items back so your counter now has ${clampedQty} × ${first.label} (${formatEuro(newCost)}). Pay at the till, then leave.`,
        phrasesToTry: [payPhrase(track), thanksPhrase(track)],
        npcPromptInjection: `The counter was adjusted down to ${clampedQty}x ${first.id} so the customer can afford it. Warmly accept payment once they hand over the coins.`,
        overrides: {
          setCounter: [{ id: first.id, qty: clampedQty }],
          ...(neededTopUp > 0 ? { topUpCents: neededTopUp } : {}),
          overrideSummary: `Put extra items back — counter set to ${clampedQty} × ${first.label}${neededTopUp > 0 ? ` (+${formatEuro(neededTopUp)} added to purse)` : ""}.`,
        },
      };
    }
    return {
      diagnosis: `Right now there is ${formatEuro(total)} of items on the counter, which is more than the ${formatEuro(wallet)} in your purse.`,
      advice: `Ask ${npc} in ${lang} to put some back so you only keep what you want. If they still don't adjust the counter, click "Fix my cart / Unlock exit".`,
      phrasesToTry:
        track === "espanol"
          ? [
              {
                native: `Perdone, no tengo bastante. ¿Puede dejar solo ${first.label}?`,
                en: `Excuse me, I don't have enough. Can you leave only ${first.label}?`,
              },
              { native: "Solo uno, por favor.", en: "Just one, please." },
            ]
          : [
              {
                native: `Entschuldigung, ich habe nicht genug. Nur ${first.label}, bitte.`,
                en: `Sorry, I don't have enough. Only ${first.label}, please.`,
              },
              { native: "Nur eins, bitte!", en: "Just one, please!" },
            ],
      npcPromptInjection: `The customer only has ${formatEuro(wallet)} and cannot afford ${formatEuro(total)}. If they ask to put items back, keep one affordable item and bill them.`,
    };
  }

  if (due > 0 && wallet >= due) {
    if (force) {
      return {
        diagnosis: `There was still ${formatEuro(due)} waiting to be paid.`,
        advice: "I've settled the till and unlocked the exit — use the green button below the chat to head out.",
        phrasesToTry: [thanksPhrase(track)],
        overrides: {
          markPaid: true,
          unlockExit: true,
          overrideSummary: "Marked bill settled and unlocked the exit button.",
        },
      };
    }
    return {
      diagnosis: `You have ${formatEuro(wallet)} in your purse and ${formatEuro(due)} due. Saying you paid in chat does not transfer coins.`,
      advice: `Tap ${track === "espanol" ? "Pagar" : "Bezahlen"} on the till once the total looks right. Then the leave button appears.`,
      phrasesToTry: [payPhrase(track), coachingPhrases(track)[1]!],
    };
  }

  if (force && !body.canEnd) {
    return {
      diagnosis: body.blockedReason || "This scene's completion gate hadn't unlocked yet.",
      advice: "I've unlocked the exit button so you can move forward right away.",
      phrasesToTry: [thanksPhrase(track)],
      overrides: {
        unlockExit: true,
        overrideSummary: "Unlocked the scene exit button so you can continue.",
      },
    };
  }

  return {
    diagnosis: body.blockedReason || `You are chatting with ${npc} in ${body.scene || body.town || "town"}.`,
    advice: body.canEnd
      ? "You're all set. Press the green action button below the conversation when you're ready to continue."
      : `Try one of the ${lang} phrases below, or click "Fix my cart / Unlock exit" if the scene is genuinely stuck.`,
    phrasesToTry: coachingPhrases(track),
  };
}

function phraseNative(value: unknown): string {
  if (!value || typeof value !== "object") return "";
  const row = value as Record<string, unknown>;
  for (const key of ["native", "fr", "es", "de"]) {
    if (typeof row[key] === "string" && row[key].trim()) return String(row[key]).trim();
  }
  return "";
}

function qtyList(value: unknown, validIds: Set<string>): { id: string; qty: number }[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const rows = value
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item) => ({
      id: String(item.id ?? ""),
      qty: Math.max(0, Math.min(12, Math.round(Number(item.qty) || 0))),
    }))
    .filter((item) => item.id && (validIds.size === 0 || validIds.has(item.id)));
  return rows.length ? rows : undefined;
}

export function parseStayHelpDecision(
  track: StayTrackId,
  body: StayHelpRequest,
  raw: Record<string, unknown>,
): StayHelpResponse {
  const fallback = stayHelpFallback(track, body);
  const diagnosis =
    typeof raw.diagnosis === "string" && raw.diagnosis.trim() ? raw.diagnosis.trim().slice(0, 500) : fallback.diagnosis;
  const advice =
    typeof raw.advice === "string" && raw.advice.trim() ? raw.advice.trim().slice(0, 600) : fallback.advice;
  const phrasesToTry = Array.isArray(raw.phrasesToTry)
    ? raw.phrasesToTry
        .map((row) => {
          const native = phraseNative(row);
          const en =
            row && typeof row === "object" && typeof (row as { en?: unknown }).en === "string"
              ? String((row as { en: string }).en).trim()
              : "";
          return native ? { native: native.slice(0, 220), en: en.slice(0, 220) } : null;
        })
        .filter((row): row is { native: string; en: string } => Boolean(row))
        .slice(0, 3)
    : [];

  const npcPromptInjection =
    typeof raw.npcPromptInjection === "string" && raw.npcPromptInjection.trim()
      ? raw.npcPromptInjection.trim().slice(0, 500)
      : undefined;

  const validIds = new Set<string>();
  for (const row of body.catalog ?? []) validIds.add(row.id);
  for (const row of body.counter ?? []) validIds.add(row.id);
  for (const row of body.basket ?? []) validIds.add(row.id);

  let overrides: StayHelpOverrides | undefined;
  if (raw.overrides && typeof raw.overrides === "object") {
    const ov = raw.overrides as Record<string, unknown>;
    const setCounter = qtyList(ov.setCounter, validIds);
    const setBasket = qtyList(ov.setBasket, validIds);
    const topUpCents =
      typeof ov.topUpCents === "number" && Number.isFinite(ov.topUpCents) && ov.topUpCents > 0
        ? Math.min(2500, Math.round(ov.topUpCents))
        : undefined;
    const markPaid = ov.markPaid === true ? true : undefined;
    const unlockExit = ov.unlockExit === true ? true : undefined;
    const overrideSummary =
      typeof ov.overrideSummary === "string" && ov.overrideSummary.trim()
        ? ov.overrideSummary.trim().slice(0, 240)
        : undefined;
    if (setCounter || setBasket || topUpCents || markPaid || unlockExit) {
      overrides = { setCounter, setBasket, topUpCents, markPaid, unlockExit, overrideSummary };
    }
  }

  return {
    diagnosis,
    advice,
    phrasesToTry: phrasesToTry.length ? phrasesToTry : fallback.phrasesToTry,
    npcPromptInjection,
    overrides,
  };
}

export const STAY_RESCUE_TOOL = {
  name: "rescue_decision",
  description:
    "Diagnose why the student is stuck, give guidance plus target-language phrases, optionally inject a hidden NPC note, and only as a last resort adjust the counter/basket, top up cash, or unlock the exit.",
  input_schema: {
    type: "object",
    properties: {
      diagnosis: { type: "string" },
      advice: { type: "string" },
      phrasesToTry: {
        type: "array",
        items: {
          type: "object",
          properties: {
            native: { type: "string" },
            en: { type: "string" },
          },
          required: ["native", "en"],
        },
      },
      npcPromptInjection: { type: "string" },
      overrides: {
        type: "object",
        properties: {
          setCounter: {
            type: "array",
            items: {
              type: "object",
              properties: { id: { type: "string" }, qty: { type: "integer", minimum: 0, maximum: 12 } },
              required: ["id", "qty"],
            },
          },
          setBasket: {
            type: "array",
            items: {
              type: "object",
              properties: { id: { type: "string" }, qty: { type: "integer", minimum: 0, maximum: 12 } },
              required: ["id", "qty"],
            },
          },
          topUpCents: { type: "integer", minimum: 0, maximum: 2500 },
          markPaid: { type: "boolean" },
          unlockExit: { type: "boolean" },
          overrideSummary: { type: "string" },
        },
      },
    },
    required: ["diagnosis", "advice", "phrasesToTry"],
  },
} as const;
