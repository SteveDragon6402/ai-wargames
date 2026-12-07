import { getGeorgiaDayPlan, type GeorgiaDayPlan } from "./plan";

export interface GeorgiaTransition {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
}

export type GeorgiaBeat =
  | { type: "transition"; transition: GeorgiaTransition }
  | { type: "scenario"; scenarioId: string };

export interface GeorgiaDayFlow {
  plan: GeorgiaDayPlan;
  open: GeorgiaTransition;
  beats: GeorgiaBeat[];
  closeNote: string;
  nextDayHint: string;
}

function t(eyebrow: string, title: string, body: string, cta: string): GeorgiaTransition {
  return { eyebrow, title, body, cta };
}

function scenario(scenarioId: string): GeorgiaBeat {
  return { type: "scenario", scenarioId };
}

function transition(eyebrow: string, title: string, body: string, cta: string): GeorgiaBeat {
  return { type: "transition", transition: t(eyebrow, title, body, cta) };
}

/** Data-driven day loops. Day N playable iff every scenarioId resolves in scenarios.ts. */
export function getGeorgiaDayFlow(day: number): GeorgiaDayFlow {
  const plan = getGeorgiaDayPlan(day);
  const flows: Record<number, Omit<GeorgiaDayFlow, "plan">> = {
    1: {
      open: t(
        "Day 1 · Outbound",
        "The flight to Georgia",
        "You and your partner are flying in for a ski week. Practice a few words before the wheels touch down — typing only, latin is fine.",
        "Open the lesson →",
      ),
      beats: [
        scenario("flight_tutorial"),
        transition("Arrivals", "Tbilisi airport", "Bags claimed. Outside, drivers wait by the doors. English may not get you far — try Georgian.", "Find a taxi →"),
        scenario("taxi_to_hotel"),
        transition("Mountain town", "Hotel check-in", "The taxi drops you at the desk. You are two. You have a reservation.", "Walk to the desk →"),
        scenario("hotel_checkin"),
      ],
      closeNote: "Flight, taxi, and hotel desk are saved.",
      nextDayHint: "Tomorrow: wifi and breakfast at the hotel.",
    },
    2: {
      open: t(
        "Day 2 · Hotel morning",
        "Keys, wifi, breakfast",
        "You woke up in the mountain hotel. Ask for the wifi code, then find breakfast — still typing latin.",
        "Open the lesson →",
      ),
      beats: [
        scenario("hotel_wifi"),
        transition("Downstairs", "Breakfast room", "The dining room smells like coffee and bread. Ask for breakfast for two.", "Go to breakfast →"),
        scenario("breakfast"),
      ],
      closeNote: "Wifi and breakfast phrases are in your notebook.",
      nextDayHint: "Tomorrow: ask where things are around the hotel.",
    },
    3: {
      open: t(
        "Day 3 · Orientation",
        "Where is…?",
        "Before you wander into town, practice asking where places are — café, shop, bathroom.",
        "Open the lesson →",
      ),
      beats: [
        scenario("where_is_hotel"),
        transition("Front desk", "One more ask", "The receptionist is still there. Confirm the café is nearby.", "Ask again →"),
        scenario("where_is_cafe"),
      ],
      closeNote: "You can ask where things are without freezing.",
      nextDayHint: "Tomorrow: your first café order.",
    },
    4: {
      open: t(
        "Day 4 · Café",
        "Coffee for two",
        "A small café near the hotel. Order drinks politely — one pattern you will reuse all trip.",
        "Open the lesson →",
      ),
      beats: [scenario("cafe_order")],
      closeNote: "Ordering pattern locked in.",
      nextDayHint: "Tomorrow: prices at a shop.",
    },
    5: {
      open: t(
        "Day 5 · Market street",
        "How much?",
        "Buy water and a small souvenir. Cash or card — and if it is expensive, you can say so.",
        "Open the lesson →",
      ),
      beats: [scenario("shop_buy")],
      closeNote: "Price questions are ready for the slopes shops too.",
      nextDayHint: "Tomorrow: a proper restaurant dinner.",
    },
    6: {
      open: t(
        "Day 6 · Dinner",
        "Restaurant for two",
        "One of you orders; one asks for the bill. Mention a dietary need if you need to.",
        "Open the lesson →",
      ),
      beats: [
        scenario("restaurant_order"),
        transition("After the meal", "The bill", "Plates cleared. Ask for the bill politely.", "Ask for the bill →"),
        scenario("ask_bill"),
      ],
      closeNote: "Dinner and the bill — couple teamwork.",
      nextDayHint: "Tomorrow: a light review day.",
    },
    7: {
      open: t(
        "Day 7 · Review",
        "Repair strategies",
        "When you get stuck: slowly, write it down, say it again. Mixed desk + café micro-scenes.",
        "Open the lesson →",
      ),
      beats: [scenario("mixed_desk_cafe")],
      closeNote: "Week one survival kit is in place.",
      nextDayHint: "Tomorrow: transfer up to Gudauri.",
    },
    8: {
      open: t(
        "Day 8 · Mountains",
        "Taxi to Gudauri",
        "City behind you. Tell the driver Gudauri, then stop at the hotel when you arrive.",
        "Open the lesson →",
      ),
      beats: [
        transition("City → peaks", "The transfer", "Snow starts to show on the ridges. Keep destination words ready.", "Get in the taxi →"),
        scenario("taxi_transfer"),
      ],
      closeNote: "You can direct a mountain taxi.",
      nextDayHint: "Tomorrow: directions and tickets.",
    },
    9: {
      open: t(
        "Day 9 · Village paths",
        "Left, right, ticket",
        "Find the marshrutka / ticket point with left, right, and straight.",
        "Open the lesson →",
      ),
      beats: [scenario("ask_directions")],
      closeNote: "Direction words will save you on foggy mornings.",
      nextDayHint: "Tomorrow: ski rental for two.",
    },
    10: {
      open: t(
        "Day 10 · Rental shop",
        "Two sets of gear",
        "You need two kits. Say what you need, and approximate sizes.",
        "Open the lesson →",
      ),
      beats: [scenario("ski_rental")],
      closeNote: "Rental desk is less scary now.",
      nextDayHint: "Tomorrow: lift pass and piste board.",
    },
    11: {
      open: t(
        "Day 11 · On snow",
        "Pass, lift, help",
        "Buy or show a pass, ask if a run is open, and keep a help phrase ready.",
        "Open the lesson →",
      ),
      beats: [
        scenario("lift_pass"),
        transition("At the board", "Is it open?", "Check the piste board with an attendant nearby.", "Ask about the run →"),
        scenario("piste_open"),
      ],
      closeNote: "Lift and safety basics are covered.",
      nextDayHint: "Tomorrow: weather and pharmacy.",
    },
    12: {
      open: t(
        "Day 12 · Feeling rough",
        "Pharmacy politely",
        "Cold air, possible headache. Ask at the pharmacy without overclaiming medical drama.",
        "Open the lesson →",
      ),
      beats: [scenario("pharmacy_help")],
      closeNote: "You can ask for simple help when tired or cold.",
      nextDayHint: "Tomorrow: a noisy village evening.",
    },
    13: {
      open: t(
        "Day 13 · Village night",
        "Dinner + one errand",
        "Reuse patterns under noise: order dinner, then grab one forgotten item from a shop.",
        "Open the lesson →",
      ),
      beats: [
        scenario("dinner_again"),
        transition("One more stop", "Forgot something", "Shop lights are still on. Buy one small thing.", "Go to the shop →"),
        scenario("forgotten_item"),
      ],
      closeNote: "Patterns held under village noise.",
      nextDayHint: "Tomorrow: capstone — checkout, taxi, café.",
    },
    14: {
      open: t(
        "Day 14 · Capstone",
        "Last full tourist day",
        "Checkout help, a taxi line, and a café goodbye. Mostly review — only a couple of stretch phrases.",
        "Open the lesson →",
      ),
      beats: [scenario("checkout_taxi_cafe")],
      closeNote: "Fourteen days of tourist Georgian — saved.",
      nextDayHint: "Replay any day from the hub whenever you like.",
    },
  };

  const flow = flows[plan.day] ?? {
    open: t(`Day ${plan.day}`, plan.title, plan.focusNote, "Open the lesson →"),
    beats: plan.scenarioIds.map(scenario),
    closeNote: "Day saved.",
    nextDayHint: plan.day < 14 ? "See you tomorrow." : "Course complete.",
  };

  return { plan, ...flow };
}
