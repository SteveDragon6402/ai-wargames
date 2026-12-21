import type { StayPack, StaySave, StaySkill } from "./types";

export const STAY_SKILLS: StaySkill[] = ["intro", "food", "money", "smalltalk", "manners", "health"];

export const STAY_SKILL_INFO: Record<StaySkill, { label: string }> = {
  intro: { label: "Introducing yourself" },
  food: { label: "Food and kitchen" },
  money: { label: "Numbers and money" },
  smalltalk: { label: "Talking with people" },
  manners: { label: "Politeness" },
  health: { label: "Health and pharmacy" },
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
        : save.unlocked.includes("event_sick") || (save.eventsDone.includes("family") && playish(save) >= spec.minDay);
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
  const sickOk = day >= 25 && save.eventsDone.includes("family");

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

export function liveRatings(scene: string, lines: string[]): Partial<Record<StaySkill, number>> {
  const blob = lines.join(" ").toLowerCase();
  const hit = (words: string[]) => words.some((w) => blob.includes(w));
  const ratings: Partial<Record<StaySkill, number>> = {};
  if (hit(["hola", "buenos", "me llamo", "soy", "hallo", "guten", "heiße", "heisse", "ich bin"])) ratings.intro = 2;
  if (hit(["quisiera", "café", "tostada", "tapa", "jamón", "jamon", "möchte", "brötchen", "broetchen", "pils", "käse", "kaese"])) {
    ratings.food = 2;
  }
  if (hit(["euro", "cuánto", "cuanto", "cuenta", "kostet", "rechnung", "bitte", "por favor"])) ratings.money = 2;
  if (hit(["gusta", "mag", "cine", "kino", "fútbol", "fussball", "fußball", "parque", "park"])) ratings.smalltalk = 2;
  if (hit(["usted", "perdón", "perdon", "sie", "entschuldigung", "danke", "gracias"])) ratings.manners = 2;
  if (hit(["duele", "tos", "fiebre", "husten", "fieber", "apotheke", "farmacia", "jarabe", "hustensaft"])) ratings.health = 2;
  if (scene === "host" && !ratings.intro && lines.length >= 2) ratings.intro = 1;
  return ratings;
}

export function recordAssessment(save: StaySave, pack: StayPack, scene: string, day: number, lines: string[]): StaySave {
  const ratings = liveRatings(scene, lines);
  if (Object.keys(ratings).length === 0) return applyGates(save, pack);
  return applyGates(
    {
      ...save,
      assessments: [...save.assessments, { scene, day, ratings }].slice(-80),
    },
    pack,
  );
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
