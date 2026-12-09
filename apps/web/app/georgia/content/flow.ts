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

/** Immersion day shell: open framing only — lesson → one AI scene → flashcards live in Georgia.tsx. */
export function getGeorgiaDayFlow(day: number): GeorgiaDayFlow {
  const plan = getGeorgiaDayPlan(day);
  const opens: Record<number, Omit<GeorgiaDayFlow, "plan">> = {
    1: {
      open: t(
        "Day 1 · Cabin",
        "Words before wheels down",
        "You and your partner are flying into Georgia for a ski week. Learn the drink pack, then one short cart conversation with the flight attendant. Type latin — Listen plays Georgian.",
        "Open the lesson →",
      ),
      closeNote: "Cabin hello, thanks, and the drink pack are saved.",
      nextDayHint: "Tomorrow: meal cart plus a second cabin beat.",
    },
    2: {
      open: t(
        "Day 2 · Meal cart",
        "Something to drink?",
        "Two short cabin chats today: order with erti + drink, then a reinforce beat that recycles yesterday’s cart.",
        "Open the lesson →",
      ),
      closeNote: "Drink orders and cabin recycle are in your notebook.",
      nextDayHint: "Tomorrow: arrivals curb, then taxi to the hotel.",
    },
    3: {
      open: t(
        "Day 3 · Arrivals",
        "Find a taxi",
        "Bags claimed. Two beats: confirm a taxi at the curb, then ride to the hotel. Checkpoint today.",
        "Open the lesson →",
      ),
      closeNote: "Taxi destination and stop-here are ready.",
      nextDayHint: "Tomorrow: hotel check-in.",
    },
    4: {
      open: t(
        "Day 4 · Front desk",
        "You have a reservation",
        "The taxi drops you at the desk. You are two. One contained check-in conversation.",
        "Open the lesson →",
      ),
      closeNote: "Check-in lines are locked in.",
      nextDayHint: "Tomorrow: café for two.",
    },
    5: {
      open: t("Day 5 · Café", "Coffee for two", "A small café near the hotel. One order scene.", "Open the lesson →"),
      closeNote: "Ordering pattern saved.",
      nextDayHint: "Tomorrow: what if they don't speak English?",
    },
    6: {
      open: t(
        "Day 6 · Repair",
        "When Georgian fails",
        "A confusing desk moment. Practice English?, slowly, again — without quitting.",
        "Open the lesson →",
      ),
      closeNote: "Repair phrases ready.",
      nextDayHint: "Tomorrow: shop prices.",
    },
    7: {
      open: t("Day 7 · Shop", "How much?", "Water or a souvenir. Ask the price; pay with card or cash.", "Open the lesson →"),
      closeNote: "Price questions ready for the slopes too.",
      nextDayHint: "Tomorrow: taxi toward Gudauri.",
    },
    8: {
      open: t(
        "Day 8 · Mountains",
        "Gudauri, please",
        "City behind you. Destination, stop here, and soft cold/warm/good chat.",
        "Open the lesson →",
      ),
      closeNote: "Mountain taxi phrases saved.",
      nextDayHint: "Tomorrow: directions in the village.",
    },
    9: {
      open: t("Day 9 · Paths", "Where is…?", "Ask where, hear left/right/straight, keep ticket in mind.", "Open the lesson →"),
      closeNote: "Direction words will save foggy mornings.",
      nextDayHint: "Tomorrow: ski rental.",
    },
    10: {
      open: t("Day 10 · Rental", "Two sets", "Ask for two kits and a size at the rental desk.", "Open the lesson →"),
      closeNote: "Rental desk is less scary.",
      nextDayHint: "Tomorrow: lift and piste board.",
    },
    11: {
      open: t("Day 11 · Snow", "Pass & open?", "Ski pass, is it open, and a help phrase if you need it.", "Open the lesson →"),
      closeNote: "Lift basics covered.",
      nextDayHint: "Tomorrow: pharmacy politely.",
    },
    12: {
      open: t("Day 12 · Apteka", "Feeling rough", "Headache or chill — ask for medicine without drama.", "Open the lesson →"),
      closeNote: "Humble pharmacy phrases saved.",
      nextDayHint: "Tomorrow: village dinner.",
    },
    13: {
      open: t("Day 13 · Dinner", "Khachapuri night", "Order local food, enjoy it, ask for the bill.", "Open the lesson →"),
      closeNote: "Dinner patterns held.",
      nextDayHint: "Tomorrow: checkout and goodbye.",
    },
    14: {
      open: t(
        "Day 14 · Capstone",
        "Checkout & goodbye",
        "One desk scene: check out, thank, goodbye. Mostly review. Checkpoint today.",
        "Open the lesson →",
      ),
      closeNote: "Fourteen teach days done — recall block next.",
      nextDayHint: "Days 15–18: recall and repetition.",
    },
    15: {
      open: t(
        "Day 15 · Recall",
        "Cabin & café again",
        "No new words. Re-order at the café from the Mkhedruli board.",
        "Open recall →",
      ),
      closeNote: "Café recall saved.",
      nextDayHint: "Tomorrow: hotel & shop recall.",
    },
    16: {
      open: t(
        "Day 16 · Recall",
        "Hotel & shop",
        "Prices and desk lines without English gloss crutches.",
        "Open recall →",
      ),
      closeNote: "Shop recall saved.",
      nextDayHint: "Tomorrow: mountain recall.",
    },
    17: {
      open: t(
        "Day 17 · Recall",
        "Mountain kit",
        "Two kits and size — listen first if the words hide.",
        "Open recall →",
      ),
      closeNote: "Mountain recall saved.",
      nextDayHint: "Tomorrow: farewell mix.",
    },
    18: {
      open: t(
        "Day 18 · Final recall",
        "Checkout once more",
        "Last desk scene: checkout, thanks, goodbye.",
        "Open recall →",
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
