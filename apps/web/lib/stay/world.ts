import type { StayPack, StaySave, StaySkill } from "./types";

export const STAY_SKILLS: StaySkill[] = ["intro", "food", "money", "smalltalk", "manners", "health", "listening"];

export const STAY_SKILL_INFO: Record<StaySkill, { label: string; levels: [string, string, string, string, string] }> = {
  intro: {
    label: "Introducing yourself",
    levels: [
      "No words about themselves.",
      "A word or two: a name, hola / hallo.",
      "Name plus one fact (age, country), even with mistakes.",
      "Name, age, nationality, where they live, in short correct sentences.",
      "Introduces themselves easily and asks the other person back.",
    ],
  },
  food: {
    label: "Food and kitchen",
    levels: [
      "No food words.",
      "One or two food words.",
      "Names the main things they eat or buy.",
      "Names food, utensils and tastes with the right article.",
      "Talks about food, likes and dislikes easily.",
    ],
  },
  money: {
    label: "Numbers and money",
    levels: [
      "Does not follow numbers or prices.",
      "Follows a price with help or repetition.",
      "Understands and says simple prices and quantities.",
      "Handles prices, change and quantities reliably.",
      "Numbers are no obstacle at all.",
    ],
  },
  smalltalk: {
    label: "Talking with people",
    levels: [
      "No exchange beyond hello.",
      "Answers a simple question with one word.",
      "Answers and asks one simple question, broken but it works.",
      "Keeps a short exchange going in both directions.",
      "Chats freely about everyday topics.",
    ],
  },
  manners: {
    label: "Politeness",
    levels: [
      "No greetings or politeness.",
      "Hola / hallo or gracias / danke now and then.",
      "Greets, thanks, uses por favor / bitte; usted/Sie sometimes wrong.",
      "Right register: usted/Sie with adults and staff, tú/du only after a young person used it.",
      "Natural politeness, including goodbye and excuse me.",
    ],
  },
  health: {
    label: "Health and pharmacy",
    levels: [
      "Cannot talk about symptoms.",
      "Names a pain or a shop.",
      "Explains a simple symptom well enough to be helped.",
      "Describes the problem and asks for a product.",
      "Handles the pharmacy visit without help.",
    ],
  },
  listening: {
    label: "Listening",
    levels: [
      "Does not react to what was said.",
      "Reacts to a word they recognised.",
      "Responds sensibly to most simple lines.",
      "Follows everyday speech and answers on topic.",
      "Follows fast natural speech.",
    ],
  },
};

/** Mean per skill over recent assessments; skills never rated are left out. */
export function staySkillProfile(save: StaySave, window = 10): Partial<Record<StaySkill, number>> {
  const recent = (save.assessments ?? []).slice(-window);
  const sums: Partial<Record<StaySkill, { total: number; n: number }>> = {};
  for (const row of recent) {
    for (const skill of STAY_SKILLS) {
      const value = row.ratings[skill];
      if (typeof value !== "number") continue;
      const bucket = sums[skill] ?? { total: 0, n: 0 };
      bucket.total += value;
      bucket.n += 1;
      sums[skill] = bucket;
    }
  }
  const out: Partial<Record<StaySkill, number>> = {};
  for (const skill of STAY_SKILLS) {
    const bucket = sums[skill];
    if (bucket) out[skill] = Math.round((bucket.total / bucket.n) * 10) / 10;
  }
  return out;
}

export function catalogFor(pack: StayPack, shop: StayPack["catalog"][number]["shop"]) {
  return pack.catalog.filter((item) => item.shop === shop);
}

export function itemById(pack: StayPack, id: string) {
  return pack.catalog.find((item) => item.id === id);
}

export function recipeById(pack: StayPack, id: string) {
  return pack.recipes.find((recipe) => recipe.id === id);
}

export function suggestRecipe(pack: StayPack, cooked: readonly string[]) {
  return pack.recipes.find((recipe) => !cooked.includes(recipe.id)) ?? pack.recipes[0] ?? null;
}

/** Cooked dish if there is one; otherwise a local staple rotated by day. */
export function eveningDishFor(pack: StayPack, cooked: StayPack["recipes"][number] | null, day: number) {
  if (cooked) return cooked;
  const list = pack.recipes;
  if (!list.length) return null;
  return list[(Math.max(1, day) - 1) % list.length] ?? list[0];
}

export function recipeDishIcon(recipe: StayPack["recipes"][number]): string {
  return recipe.steps.at(-1)?.resultIcon ?? "🍽️";
}

export function recipeTotal(pack: StayPack, recipeId: string): number {
  const recipe = recipeById(pack, recipeId);
  if (!recipe) return 0;
  return recipe.lines.reduce((sum, line) => {
    const item = itemById(pack, line.itemId);
    return sum + (item ? item.price * line.qty : 0);
  }, 0);
}

export function pendingEvent(save: StaySave, pack: StayPack): "family" | "sick" | null {
  for (const spec of pack.events) {
    const dayOk = playish(save) >= spec.minDay;
    const unlocked =
      spec.id === "family"
        ? save.unlocked.includes("event_family") || playish(save) >= spec.minDay
        : save.unlocked.includes("event_sick") || playish(save) >= spec.minDay;
    if (spec.id === "sick") {
      const play = playish(save);
      if (dayOk && unlocked && (play === 22 || play === 25)) return spec.id;
      continue;
    }
    if (dayOk && unlocked && !save.eventsDone.includes(spec.id)) return spec.id;
  }
  return null;
}

function playish(save: StaySave): number {
  return Math.max(1, save.day + 1);
}

export function applyGates(save: StaySave, pack: StayPack): StaySave {
  const unlocked = new Set([...save.unlocked, ...save.teacherUnlocked]);
  const visits = save.visits;
  const day = playish(save);
  const introOk = (save.assessments.filter((a) => (a.ratings.intro ?? 0) >= 2).length >= 1) || day >= 1;
  const breadOk = (visits[pack.morningPlaceId] ?? 0) >= 1 || day >= 2;
  const shopOk = (visits[pack.grocerPlaceId] ?? 0) >= 1 || day >= 4;
  const friendsOk = (visits[pack.friendsPlaceId] ?? 0) >= 1 || day >= 3;
  const marketOk = (visits[pack.grocerPlaceId] ?? 0) >= 2 || day >= 5;
  const formalOk = shopOk && day >= 11;
  const cinemaOk = friendsOk && day >= 11;
  const sportOk = friendsOk && day >= 20;
  const pharmacyOk = day >= 22 || save.eventsDone.includes("family");
  const familyOk = day >= 18 && save.assessments.length >= 4;
  const sickOk = day >= 22;

  const gatesPassed = [...save.gatesPassed];
  const mark = (id: string, ok: boolean, places: string[]) => {
    if (!ok) return;
    if (!gatesPassed.includes(id)) gatesPassed.push(id);
    for (const place of places) unlocked.add(place);
  };

  mark("intro", introOk, [pack.morningPlaceId]);
  mark("bread", breadOk, [pack.grocerPlaceId, pack.friendsPlaceId]);
  mark("shop", shopOk, pack.places.filter((p) => p.kind === "restaurant").map((p) => p.id));
  mark("market", marketOk, [pack.marketPlaceId]);
  mark("formal", formalOk, pack.places.filter((p) => p.kind === "formal").map((p) => p.id));
  mark("friends", friendsOk, ["invite_park", "invite_cinema", "invite_sport"]);
  mark("cinema", cinemaOk, pack.places.filter((p) => p.kind === "cinema").map((p) => p.id));
  mark("sport", sportOk, pack.places.filter((p) => p.kind === "sport").map((p) => p.id));
  mark("pharmacy", pharmacyOk, [pack.pharmacyPlaceId]);
  mark("family", familyOk, ["event_family"]);
  mark("sick", sickOk, ["event_sick", pack.pharmacyPlaceId]);

  return { ...save, unlocked: [...unlocked], gatesPassed };
}

/** French-scale 0–4. 2 = functional. */
function skillScore(hit: boolean, lines: number): number | undefined {
  if (!hit) return undefined;
  if (lines >= 6) return 4;
  if (lines >= 4) return 3;
  return 2;
}

export function liveRatings(
  scene: string,
  lines: string[],
  opts?: { readingAssist?: boolean },
): Partial<Record<StaySkill, number>> {
  const blob = lines.join(" ").toLowerCase();
  const hit = (words: string[]) => words.some((w) => blob.includes(w));
  const n = lines.length;
  const ratings: Partial<Record<StaySkill, number>> = {};
  const intro = skillScore(hit(["hola", "buenos", "me llamo", "soy", "hallo", "guten", "heiße", "heisse", "ich bin"]), n);
  if (intro) ratings.intro = intro;
  const food = skillScore(
    hit(["quisiera", "café", "tostada", "tapa", "jamón", "jamon", "möchte", "brötchen", "broetchen", "pils", "käse", "kaese"]),
    n,
  );
  if (food) ratings.food = food;
  const money = skillScore(hit(["euro", "cuánto", "cuanto", "cuenta", "kostet", "rechnung", "bitte", "por favor"]), n);
  if (money) ratings.money = money;
  const talk = skillScore(hit(["gusta", "mag", "cine", "kino", "fútbol", "fussball", "fußball", "parque", "park"]), n);
  if (talk) ratings.smalltalk = talk;
  const manners = skillScore(hit(["usted", "perdón", "perdon", "sie", "entschuldigung", "danke", "gracias"]), n);
  if (manners) ratings.manners = manners;
  const health = skillScore(
    hit(["duele", "tos", "fiebre", "husten", "fieber", "apotheke", "farmacia", "jarabe", "hustensaft"]),
    n,
  );
  if (health) ratings.health = health;
  if (scene === "host" && !ratings.intro && n >= 2) ratings.intro = 1;
  if (n >= 2) ratings.listening = opts?.readingAssist ? 1 : n >= 5 ? 3 : 2;
  return ratings;
}

export function recordAssessment(save: StaySave, pack: StayPack, scene: string, day: number, lines: string[]): StaySave {
  const ratings = liveRatings(scene, lines, { readingAssist: save.readText });
  if (Object.keys(ratings).length === 0) return applyGates(save, pack);
  return applyGates(
    {
      ...save,
      assessments: [...save.assessments, { scene, day, ratings }].slice(-80),
    },
    pack,
  );
}

const GUEST_SICK_RE =
  /\b(anke|inés|ines)\b|hustensaft für mich|jarabe para mí|haben sie hustensaft|tiene (usted )?jarabe|ich bin krank und brauche|estoy enferma y necesito|estoy enfermo y necesito/i;

export function stayHostSickLine(pack: StayPack): string {
  return pack.id === "espanol"
    ? "Ay, hija… no me encuentro bien. ¿Puedes ir a la farmacia por un jarabe para la tos?"
    : "Ach Kind… mir geht es nicht gut. Könnten Sie zur Apotheke gehen und Hustensaft holen?";
}

/** True when the NPC line is the guest talking to the pharmacist, not the host in bed. */
export function looksLikeGuestSickLine(text: string): boolean {
  return GUEST_SICK_RE.test(text);
}

export function sanitizeStaySickLine(pack: StayPack, role: string, line: string): string {
  if (role !== "sick") return line;
  if (!line.trim() || looksLikeGuestSickLine(line)) return stayHostSickLine(pack);
  return line;
}

export function personById(pack: StayPack, id: string) {
  return pack.people.find((p) => p.id === id);
}

export function placeById(pack: StayPack, id: string) {
  return pack.places.find((p) => p.id === id);
}

export function sceneKindForPlace(pack: StayPack, placeId: string) {
  return placeById(pack, placeId)?.sceneKind ?? "host";
}
