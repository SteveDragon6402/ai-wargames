import assert from "node:assert/strict";
import { test } from "node:test";
import { stayPack } from "./packs";
import { emptyStaySave } from "./save";
import {
  eveningDishFor,
  liveRatings,
  looksLikeGuestSickLine,
  recipeDishIcon,
  sanitizeStaySickLine,
  STAY_SKILL_INFO,
  STAY_SKILLS,
  stayHostSickLine,
  staySkillProfile,
} from "./world";

test("stay skills use the French 0–4 scale including listening", () => {
  const short = liveRatings("host", ["Hola, me llamo Ana"]);
  assert.equal(short.intro, 2);
  const long = liveRatings("host", [
    "Hola, me llamo Ana",
    "Quisiera un café",
    "Por favor",
    "¿Cuánto es?",
    "Gracias",
    "Hasta luego",
  ]);
  assert.equal(long.intro, 4);
  assert.equal(long.listening, 3);
  const assisted = liveRatings("host", ["Hola", "Buenos días"], { readingAssist: true });
  assert.equal(assisted.listening, 1);
});

test("sick host lines are not the guest talking to the pharmacist", () => {
  const de = stayPack("aufenthalt");
  const es = stayPack("espanol");
  const guestDe = "Guten Tag, Anke. Ich bin krank und brauche etwas gegen Husten. Haben Sie Hustensaft für mich?";
  const guestEs = "Hola, Inés. Estoy enferma y necesito un jarabe para la tos.";
  assert.equal(looksLikeGuestSickLine(guestDe), true);
  assert.equal(looksLikeGuestSickLine(guestEs), true);
  assert.equal(sanitizeStaySickLine(de, "sick", guestDe), stayHostSickLine(de));
  assert.equal(sanitizeStaySickLine(es, "sick", guestEs), stayHostSickLine(es));
  assert.match(stayHostSickLine(de), /Apotheke/);
  assert.doesNotMatch(stayHostSickLine(de), /Anke/);
  assert.match(stayHostSickLine(es), /farmacia/);
  assert.doesNotMatch(stayHostSickLine(es), /Inés/);
  assert.equal(sanitizeStaySickLine(de, "host", guestDe), guestDe);
});

test("evening dish uses the cooked recipe or a local staple", () => {
  const es = stayPack("espanol");
  const de = stayPack("aufenthalt");
  const cooked = es.recipes[1];
  assert.equal(eveningDishFor(es, cooked, 1)?.id, cooked.id);
  assert.equal(eveningDishFor(es, null, 1)?.id, es.recipes[0].id);
  assert.equal(eveningDishFor(de, null, 2)?.id, de.recipes[1].id);
  assert.ok(recipeDishIcon(es.recipes[0]));
  assert.equal(es.friendIds.length, 3);
  assert.equal(de.friendIds.length, 3);
  assert.ok(es.people.find((p) => p.id === "lucia")?.from);
  assert.ok(de.people.find((p) => p.id === "lena")?.from);
});

test("skill info carries French-style 0–4 level copy", () => {
  for (const skill of STAY_SKILLS) {
    assert.equal(STAY_SKILL_INFO[skill].levels.length, 5);
  }
  assert.match(STAY_SKILL_INFO.manners.levels[3], /usted\/Sie/);
});

test("skill profile averages 0–4 ratings", () => {
  const save = emptyStaySave("espanol", "cafe");
  save.assessments.push({ scene: "host", day: 1, ratings: { intro: 4, listening: 2 } });
  const profile = staySkillProfile(save);
  assert.equal(profile.intro, 4);
  assert.equal(profile.listening, 2);
});
