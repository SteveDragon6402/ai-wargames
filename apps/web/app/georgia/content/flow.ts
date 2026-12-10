import { getGeorgiaDayPlan, type GeorgiaDayPlan } from "./plan";

export interface GeorgiaTransition {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
}

export interface GeorgiaDayFlow {
  plan: GeorgiaDayPlan;
  open: GeorgiaTransition;
  closeNote: string;
  nextDayHint: string;
}

function t(eyebrow: string, title: string, body: string, cta: string): GeorgiaTransition {
  return { eyebrow, title, body, cta };
}

/** Immersion day shell: open framing only — lesson → dual AI scenes → flashcards live in Georgia.tsx. */
export function getGeorgiaDayFlow(day: number): GeorgiaDayFlow {
  const plan = getGeorgiaDayPlan(day);
  const opens: Record<number, Omit<GeorgiaDayFlow, "plan">> = {
    1: {
      open: t(
        "Day 1 · Cabin · Teach",
        "Words before wheels down",
        "You and your partner are flying into Georgia for a ski week. Learn the drink pack, then one short cart conversation with the flight attendant. Type latin — Listen plays Georgian.",
        "Open the lesson →",
      ),
      closeNote: "Cabin hello, thanks, and the drink pack are saved.",
      nextDayHint: "Tomorrow: meal cart plus a drinks + one/two reinforce loop.",
    },
    2: {
      open: t(
        "Day 2 · Meal · Teach",
        "Something to drink?",
        "Two short cabin chats: order with erti/ori + drink, then a second loop that reinforces yesterday’s drinks and today’s numbers.",
        "Open the lesson →",
      ),
      closeNote: "Drink orders and the drinks loop are in your notebook.",
      nextDayHint: "Tomorrow: taxi only, then hotel desk teach — checkpoint day.",
    },
    3: {
      open: t(
        "Day 3 · Taxi → hotel · Combined",
        "Ride, then desk teach",
        "Taxi only first — destination, stop, soft how-much. After signs, present-teach reservation, we-two, key, and wifi. Checkpoint today.",
        "Open the lesson →",
      ),
      closeNote: "Taxi and hotel teach locked in.",
      nextDayHint: "Tomorrow: reinforce taxi (with a water offer) + hotel stay.",
    },
    4: {
      open: t(
        "Day 4 · Remix · Reinforce",
        "Taxi water + check-in",
        "No new words. Taxi may offer water — accept or refuse with tsqali / ki / ara — then past hotel key/wifi. Listen first.",
        "Open warm-up →",
      ),
      closeNote: "Taxi and hotel cores reinforced.",
      nextDayHint: "Tomorrow: café for two, bill, and pay by card.",
    },
    5: {
      open: t(
        "Day 5 · Café + pay · Combined",
        "Coffee, bill, card",
        "Order for two, ask the bill, then pay (card/cash). Scene B is a hotel echo — not a café clone.",
        "Open the lesson →",
      ),
      closeNote: "Café, bill, and pay cluster saved.",
      nextDayHint: "Tomorrow: repair kit, then room-service phone cutaway.",
    },
    6: {
      open: t(
        "Day 6 · Repair · Combined",
        "When Georgian fails",
        "Repair with English? / slowly / again, then a clear cutaway: you’re in your room, calling room service.",
        "Open the lesson →",
      ),
      closeNote: "Repair phrases and room-service recycle ready.",
      nextDayHint: "Tomorrow: early-band consolidation.",
    },
    7: {
      open: t(
        "Day 7 · Remix · Reinforce",
        "Café + hotel again",
        "Full consolidation of café/bill/pay and hotel. Listen first on both beats.",
        "Open warm-up →",
      ),
      closeNote: "Early-band consolidation saved.",
      nextDayHint: "Tomorrow: second consolidation — pay in a shop context (checkpoint).",
    },
    8: {
      open: t(
        "Day 8 · Shop remix · Reinforce",
        "Pay again, new place",
        "No first shop teach — reinforce café-taught pay in a souvenir shop, then past café/bill. Checkpoint today.",
        "Open warm-up →",
      ),
      closeNote: "Pay reinforced in a new context.",
      nextDayHint: "Tomorrow: first dinner + checkout teach.",
    },
    9: {
      open: t(
        "Day 9 · Dinner · Combined",
        "Dinner + checkout",
        "First teach of dinner dishes and checkout/goodbye — before the mountain arc. Scene B past taxi.",
        "Open the lesson →",
      ),
      closeNote: "Dinner and checkout taught.",
      nextDayHint: "Tomorrow: taxi toward Gudauri.",
    },
    10: {
      open: t(
        "Day 10 · Mountains · Combined",
        "Gudauri, please",
        "Destination, how long, soft weather. Scene B past taxi stop/price only.",
        "Open the lesson →",
      ),
      closeNote: "Mountain taxi phrases saved.",
      nextDayHint: "Tomorrow: transit + pay remix.",
    },
    11: {
      open: t(
        "Day 11 · Remix · Reinforce",
        "Transit + pay",
        "Pure remix of taxi/Gudauri and pay/bill. Listen first.",
        "Open warm-up →",
      ),
      closeNote: "Transit and pay reinforced.",
      nextDayHint: "Tomorrow: where is the toilet?",
    },
    12: {
      open: t(
        "Day 12 · Paths · Combined",
        "Where is the toilet?",
        "Useful-sign peak: toilet and where. Soft past drink OK; Scene B past café/pay.",
        "Open the lesson →",
      ),
      closeNote: "Direction words will save foggy mornings.",
      nextDayHint: "Tomorrow: rental + lift — checkpoint.",
    },
    13: {
      open: t(
        "Day 13 · Snow · Combined",
        "Two sets + open?",
        "Rental kits and size, then pass/open. Scene B past where. Checkpoint today.",
        "Open the lesson →",
      ),
      closeNote: "Rental and lift basics covered.",
      nextDayHint: "Tomorrow: mountain / pay / hotel consolidation.",
    },
    14: {
      open: t(
        "Day 14 · Remix · Reinforce",
        "Mountain, pay, hotel",
        "Post-rental consolidation — dinner was already taught. Listen first.",
        "Open warm-up →",
      ),
      closeNote: "Mountain and pay/hotel remix saved.",
      nextDayHint: "Tomorrow: pharmacy present teach.",
    },
    15: {
      open: t(
        "Day 15 · Apteka · Combined",
        "Feeling rough",
        "Present pharmacy teach — aptiaki, symptom, medicine. Scene B reinforces dinner/bill.",
        "Open the lesson →",
      ),
      closeNote: "Humble pharmacy phrases saved.",
      nextDayHint: "Tomorrow: reinforce-only dinner / checkout.",
    },
    16: {
      open: t(
        "Day 16 · Remix · Reinforce",
        "Dinner + checkout again",
        "Reinforce-only: dinner/bill and checkout first taught on day 9. Listen first.",
        "Open warm-up →",
      ),
      closeNote: "Dinner and exit reinforced.",
      nextDayHint: "Tomorrow: where / mountain / repair remix.",
    },
    17: {
      open: t(
        "Day 17 · Remix · Reinforce",
        "Where + repair",
        "Reinforce-only: directions/mountain and repair recovery. Tutor-flexible.",
        "Open warm-up →",
      ),
      closeNote: "Where and repair reinforced.",
      nextDayHint: "Tomorrow: final trip remix — checkpoint.",
    },
    18: {
      open: t(
        "Day 18 · Remix · Reinforce",
        "Trip close",
        "Final reinforce of pharmacy and exit. Final checkpoint today.",
        "Open warm-up →",
      ),
      closeNote: "Eighteen days — tourist Georgian trip complete.",
      nextDayHint: "Replay any day from the hub whenever you like.",
    },
  };

  const flow = opens[plan.day] ?? {
    open: t(`Day ${plan.day}`, plan.title, plan.focusNote, "Open the lesson →"),
    closeNote: "Day saved.",
    nextDayHint: plan.day < 18 ? "See you tomorrow." : "Course complete.",
  };

  return { plan, ...flow };
}
