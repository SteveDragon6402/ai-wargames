import assert from "node:assert/strict";
import { test } from "node:test";
import { stayPack } from "./packs";
import { emptyStaySave } from "./save";
import {
  liveRatings,
  looksLikeGuestSickLine,
  sanitizeStaySickLine,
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

test("skill profile averages 0–4 ratings", () => {
  const save = emptyStaySave("espanol", "cafe");
  save.assessments.push({ scene: "host", day: 1, ratings: { intro: 4, listening: 2 } });
  const profile = staySkillProfile(save);
  assert.equal(profile.intro, 4);
  assert.equal(profile.listening, 2);
});
