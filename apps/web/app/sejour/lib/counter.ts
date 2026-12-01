import { makeChange, sortPurse } from "@/app/epicerie/lib/shop";

const FRENCH_QTY_WORDS: Record<number, string> = {
  2: "deux",
  3: "trois",
  4: "quatre",
  5: "cinq",
  6: "six",
  7: "sept",
  8: "huit",
  9: "neuf",
  10: "dix",
  11: "onze",
  12: "douze",
};

export function frenchCountWord(qty: number): string {
  return FRENCH_QTY_WORDS[qty] ?? String(qty);
}

/**
 * Pluralize the head noun of a French item label when no explicit plural is supplied.
 * E.g. "une baguette tradition" -> "baguettes tradition", "un café express" -> "cafés express".
 */
function inferFrenchPluralBody(singularFr: string): string {
  const trimmed = singularFr.trim();
  if (/^des\s+/i.test(trimmed)) {
    return trimmed.replace(/^des\s+/i, "");
  }
  const stripped = trimmed.replace(/^(une|un|le|la|les|du|de la|de l'|l')\s*/i, "");
  const parts = stripped.split(/\s+/);
  if (!parts.length || !parts[0]) return stripped;
  const head = parts[0];
  // Compound words like croque-monsieur stay invariable or take simple plural; words ending in s/x/z stay same
  const pluralHead =
    head.includes("-") || /[sxz]$/i.test(head)
      ? head
      : /eau$/i.test(head)
        ? `${head}x`
        : `${head}s`;
  return [pluralHead, ...parts.slice(1)].join(" ");
}

/**
 * Format an item quantity in natural French:
 * qty 1 -> "une baguette tradition"
 * qty 2 -> "deux baguettes tradition"
 * qty 3 -> "trois baguettes tradition"
 */
export function formatFrenchQuantity(qty: number, singularFr: string, explicitPluralFr?: string): string {
  if (qty <= 1) return singularFr;
  const countWord = frenchCountWord(qty);
  const body = explicitPluralFr ?? inferFrenchPluralBody(singularFr);
  return `${countWord} ${body}`;
}

export interface CounterLine {
  id: string;
  qty: number;
}

export function groupCounterIds(ids: readonly string[]): CounterLine[] {
  const order: string[] = [];
  const counts = new Map<string, number>();
  for (const id of ids) {
    if (!counts.has(id)) order.push(id);
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return order.map((id) => ({ id, qty: counts.get(id) ?? 0 })).filter((line) => line.qty > 0);
}

export function expandCounterLines(lines: readonly CounterLine[]): string[] {
  const out: string[] = [];
  for (const line of lines) {
    const qty = Math.max(0, Math.min(12, Math.round(line.qty)));
    for (let i = 0; i < qty; i++) out.push(line.id);
  }
  return out;
}

export function formatCounterSummary(
  ids: readonly string[],
  lookup: (id: string) => { fr: string; frPlural?: string } | undefined,
): string {
  const grouped = groupCounterIds(ids);
  if (!grouped.length) return "";
  return grouped
    .map(({ id, qty }) => {
      const info = lookup(id);
      if (!info) return qty > 1 ? `${frenchCountWord(qty)} ${id}` : id;
      return formatFrenchQuantity(qty, info.fr, info.frPlural);
    })
    .join(", ");
}

function normalizeForMatch(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function mentionsAdditiveIntent(text: string): boolean {
  const norm = normalizeForMatch(text);
  return /\b(encore|autre|autres|plus|aussi|egalement|ajout|rajout|another|more|extra|additional|second|deuxieme|troisieme|also)\b/.test(
    norm,
  );
}

function parseExplicitTargetQty(text: string): number | null {
  const norm = normalizeForMatch(text);
  const map: [RegExp, number][] = [
    [/\b(douze|12|twelve)\b/, 12],
    [/\b(onze|11|eleven)\b/, 11],
    [/\b(dix|10|ten)\b/, 10],
    [/\b(neuf|9|nine)\b/, 9],
    [/\b(huit|8|eight)\b/, 8],
    [/\b(sept|7|seven)\b/, 7],
    [/\b(six|6)\b/, 6],
    [/\b(cinq|5|five)\b/, 5],
    [/\b(quatre|4|four)\b/, 4],
    [/\b(trois|3|three)\b/, 3],
    [/\b(deux|2|two)\b/, 2],
  ];
  for (const [re, qty] of map) {
    if (re.test(norm)) return qty;
  }
  return null;
}

/**
 * Apply an NPC / Rescue Agent reply (`served`, `putBack`, `counterSet`) to the current flat `counter` array,
 * with guardrails against:
 * 1. Post-payment `serve` calls corrupting an already-paid counter
 * 2. Repeated singular orders ("je voudrais une baguette") stacking unwanted duplicates when the item is already on the counter
 */
export function applyCounterUpdate(params: {
  currentIds: readonly string[];
  served?: readonly string[];
  putBack?: readonly string[];
  counterSet?: readonly { id: string; qty: number }[] | null;
  isValidId: (id: string) => boolean;
  alreadyPaidInFull: boolean;
  lastPlayerSaid?: string;
}): string[] {
  const { currentIds, served = [], putBack = [], counterSet, isValidId, alreadyPaidInFull, lastPlayerSaid = "" } = params;

  // 1. Authoritative replacement via set_counter or Rescue Agent
  if (Array.isArray(counterSet)) {
    const cleaned = counterSet
      .filter((entry) => entry && typeof entry.id === "string" && isValidId(entry.id))
      .map((entry) => ({
        id: entry.id,
        qty: Math.max(0, Math.min(12, Math.round(Number(entry.qty) || 0))),
      }))
      .filter((entry) => entry.qty > 0);
    return expandCounterLines(cleaned);
  }

  let next = [...currentIds];
  const removedThisTurn = new Set<string>();

  // 2. Put items back on the shelf
  if (putBack.length > 0) {
    if (putBack.some((id) => id === "*" || id === "all")) {
      next = [];
    } else {
      for (const id of putBack) {
        const idx = next.lastIndexOf(id);
        if (idx !== -1) {
          next.splice(idx, 1);
          removedThisTurn.add(id);
        }
      }
    }
  }

  // 3. Serve items onto the counter
  const validServed = served.filter(isValidId);
  if (validServed.length === 0) return next;

  const additive = mentionsAdditiveIntent(lastPlayerSaid);

  // Guardrail A: Never let a thank-you / goodbye turn after full payment re-serve items onto the counter
  if (alreadyPaidInFull && !additive) {
    return next;
  }

  const incomingGrouped = groupCounterIds(validServed);
  const explicitQty = parseExplicitTargetQty(lastPlayerSaid);

  for (const { id, qty: incomingQty } of incomingGrouped) {
    const existingCount = next.filter((x) => x === id).length;

    if (existingCount === 0 || removedThisTurn.has(id)) {
      const toAdd = Math.min(12, incomingQty);
      for (let i = 0; i < toAdd; i++) next.push(id);
      continue;
    }

    // Item is ALREADY on the counter!
    if (additive) {
      const capAdd = Math.min(12 - existingCount, incomingQty);
      for (let i = 0; i < capAdd; i++) next.push(id);
    } else if (explicitQty !== null && explicitQty > existingCount) {
      // Customer asked for e.g. "deux baguettes" while 1 was already on the counter -> bring total to 2, not 1+2=3!
      const diff = Math.min(12 - existingCount, explicitQty - existingCount);
      for (let i = 0; i < diff; i++) next.push(id);
    } else if (incomingQty > existingCount) {
      // NPC explicitly served a larger batch than what was on the counter (e.g. 3 items when 1 was on counter)
      const target = explicitQty ?? incomingQty;
      if (target > existingCount && explicitQty !== null) {
        const diff = Math.min(12 - existingCount, target - existingCount);
        for (let i = 0; i < diff; i++) next.push(id);
      }
    }
    // Otherwise: existingCount >= 1, customer didn't ask for "another" or a higher number -> ignore duplicate serve!
  }

  return next;
}

/**
 * If the counter total shrinks below what the customer has already paid (`paidCents`),
 * refund the difference in coins back into `purse` and clamp `paidCents` to `newTotal`.
 */
export function reconcilePaidWithTotal(
  purse: readonly number[],
  paidCents: number,
  newTotal: number,
): { purse: number[]; paidCents: number; refundedCents: number } {
  if (paidCents <= newTotal) {
    return { purse: [...purse], paidCents, refundedCents: 0 };
  }
  const refundCents = paidCents - newTotal;
  const refundCoins = makeChange(refundCents);
  return {
    purse: sortPurse([...purse, ...refundCoins]),
    paidCents: Math.max(0, newTotal),
    refundedCents: refundCents,
  };
}

function tokenSet(text: string): Set<string> {
  const words = normalizeForMatch(text)
    .split(" ")
    .filter((w) => w.length >= 2);
  return new Set(words);
}

function similarityScore(a: string, b: string): number {
  const na = normalizeForMatch(a);
  const nb = normalizeForMatch(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  const sa = tokenSet(na);
  const sb = tokenSet(nb);
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  for (const w of sa) {
    if (sb.has(w)) inter++;
  }
  const union = sa.size + sb.size - inter;
  const jaccard = union > 0 ? inter / union : 0;
  const minSize = Math.min(sa.size, sb.size);
  const containment = minSize >= 2 ? inter / minSize : jaccard;
  return Math.max(jaccard, containment * 0.85);
}

export interface StuckCheckResult {
  stuck: boolean;
  reason: string | null;
}

/**
 * Detect if a student is stuck in a conversation or payment loop so we can surface
 * the "Restart Interaction" and "Help Agent" options right when needed.
 */
export function detectStuckConversation(params: {
  history: readonly { who: "you" | "them"; text: string }[];
  canEnd: boolean;
  shortAttempts?: number;
  remainingDue?: number;
  walletTotal?: number;
}): StuckCheckResult {
  const { history, canEnd, shortAttempts = 0, remainingDue = 0, walletTotal = Infinity } = params;

  if (remainingDue > 0 && walletTotal < remainingDue) {
    return {
      stuck: true,
      reason: "The counter total is higher than the cash in your purse. Ask to put an item back, restart, or click Help!",
    };
  }

  if (shortAttempts >= 2 && !canEnd) {
    return {
      stuck: true,
      reason: "You've had a couple of short payment attempts. You can ask to put items back, restart this interaction, or click Help!",
    };
  }

  const youTurns = history
    .filter((t) => t.who === "you" && !t.text.startsWith("["))
    .map((t) => t.text);

  if (youTurns.length >= 3) {
    const last = youTurns.at(-1)!;
    const prev1 = youTurns.at(-2)!;
    const prev2 = youTurns.at(-3)!;
    const pairsSimilar =
      [similarityScore(last, prev1), similarityScore(prev1, prev2), similarityScore(last, prev2)].filter(
        (s) => s >= 0.65,
      ).length >= 2;
    if (pairsSimilar) {
      return {
        stuck: true,
        reason: "It looks like this conversation is repeating itself. Want to restart fresh or summon the Help Agent?",
      };
    }
  }

  const npcTurns = history.filter((t) => t.who === "them").map((t) => t.text);
  if (npcTurns.length >= 3 && !canEnd) {
    const last = npcTurns.at(-1)!;
    const prev1 = npcTurns.at(-2)!;
    if (similarityScore(last, prev1) >= 0.72) {
      return {
        stuck: true,
        reason: "They seem stuck on the same point. You can restart this interaction or click Help for a rescue!",
      };
    }
  }

  if (youTurns.length >= 7 && !canEnd) {
    return {
      stuck: true,
      reason: "Taking a while to wrap up? You can click Help for guidance or restart this interaction anytime.",
    };
  }

  return { stuck: false, reason: null };
}
