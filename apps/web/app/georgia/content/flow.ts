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
      nextDayHint: "Tomorrow: meal cart plus a second cabin beat.",
    },
    2: {
      open: t(
        "Day 2 · Meal · Teach",
        "Something to drink?",
        "Two short cabin chats today: order with erti + drink, then a reinforce beat that recycles yesterday’s cart.",
        "Open the lesson →",
      ),
      closeNote: "Drink orders and cabin recycle are in your notebook.",
      nextDayHint: "Tomorrow: taxi plus full hotel teach — checkpoint day.",
    },
    3: {
      open: t(
        "Day 3 · Taxi + hotel · Combined",
        "Ride, then desk teach",
        "Taxi to the hotel door, then present-teach key, wifi, and sauzme — before any hotel recall. Checkpoint today.",
        "Open the lesson →",
      ),
      closeNote: "Taxi and hotel teach locked in.",
      nextDayHint: "Tomorrow: pure reinforce — order + hotel stay.",
    },
    4: {
      open: t(
        "Day 4 · Remix · Reinforce",
        "Order + check-in again",
        "No new words. Remix drinks/order, then past hotel key/wifi/sauzme. Listen first on both beats.",
        "Open warm-up →",
      ),
      closeNote: "Early cores reinforced.",
      nextDayHint: "Tomorrow: café for two + bill.",
    },
    5: {
      open: t(
        "Day 5 · Café · Teach",
        "Coffee for two + bill",
        "Order for two and ask the bill. Scene B is past drinks only — not a café echo.",
        "Open the lesson →",
      ),
      closeNote: "Café order and bill saved.",
      nextDayHint: "Tomorrow: repair kit, then past hotel.",
    },
    6: {
      open: t(
        "Day 6 · Repair · Combined",
        "When Georgian fails",
        "Repair with English? / slowly / again, then resume. Scene B recycles hotel — not the repair lines.",
        "Open the lesson →",
      ),
      closeNote: "Repair phrases ready.",
      nextDayHint: "Tomorrow: early-band remix day.",
    },
    7: {
      open: t(
        "Day 7 · Remix · Reinforce",
        "Café + hotel again",
        "Pure remix of café/bill and hotel/polite. Listen first on both beats.",
        "Open warm-up →",
      ),
      closeNote: "Mid-week remix saved.",
      nextDayHint: "Tomorrow: shop prices and card pay — checkpoint.",
    },
    8: {
      open: t(
        "Day 8 · Shop · Combined",
        "How much?",
        "Ask the price; pay with card or cash. Scene B past café/bill. Checkpoint today.",
        "Open the lesson →",
      ),
      closeNote: "Price questions ready for the slopes too.",
      nextDayHint: "Tomorrow: taxi toward Gudauri.",
    },
    9: {
      open: t(
        "Day 9 · Mountains · Combined",
        "Gudauri, please",
        "Destination, how long, soft weather. Scene B past taxi stop/price only.",
        "Open the lesson →",
      ),
      closeNote: "Mountain taxi phrases saved.",
      nextDayHint: "Tomorrow: transit + pay remix.",
    },
    10: {
      open: t(
        "Day 10 · Remix · Reinforce",
        "Transit + pay",
        "Pure remix of taxi/Gudauri and pay/bill. Listen first.",
        "Open warm-up →",
      ),
      closeNote: "Transit and pay reinforced.",
      nextDayHint: "Tomorrow: where is the toilet?",
    },
    11: {
      open: t(
        "Day 11 · Paths · Combined",
        "Where is the toilet?",
        "Useful-sign peak: toilet and where. Soft past drink OK; Scene B past café/pay.",
        "Open the lesson →",
      ),
      closeNote: "Direction words will save foggy mornings.",
      nextDayHint: "Tomorrow: rental + lift — checkpoint.",
    },
    12: {
      open: t(
        "Day 12 · Snow · Combined",
        "Two sets + open?",
        "Rental kits and size, then pass/open. Scene B past where. Checkpoint today.",
        "Open the lesson →",
      ),
      closeNote: "Rental and lift basics covered.",
      nextDayHint: "Tomorrow: pharmacy present teach.",
    },
    13: {
      open: t(
        "Day 13 · Apteka · Combined",
        "Feeling rough",
        "Present pharmacy teach — aptiaki, symptom, medicine. Scene B past mountain only.",
        "Open the lesson →",
      ),
      closeNote: "Humble pharmacy phrases saved.",
      nextDayHint: "Tomorrow: dinner + checkout capstone.",
    },
    14: {
      open: t(
        "Day 14 · Capstone · Combined",
        "Dinner + goodbye",
        "Order dinner and the bill, then a short checkout/goodbye close. Scene B past taxi. Final checkpoint.",
        "Open the lesson →",
      ),
      closeNote: "Fourteen days — tourist Georgian trip complete.",
      nextDayHint: "Replay any day from the hub whenever you like.",
    },
  };

  const flow = opens[plan.day] ?? {
    open: t(`Day ${plan.day}`, plan.title, plan.focusNote, "Open the lesson →"),
    closeNote: "Day saved.",
    nextDayHint: plan.day < 14 ? "See you tomorrow." : "Course complete.",
  };

  return { plan, ...flow };
}
