import assert from "node:assert/strict";
import { test } from "node:test";
import { stayPack } from "./packs";

const FRENCH_PLACES = [
  "boulangerie",
  "epicerie",
  "speedfriending",
  "bistro",
  "supermarche",
  "auberge",
  "parc",
  "cinema",
  "sport",
  "pharmacie",
];

test("each stay maps French village places onto local counterparts", () => {
  for (const track of ["espanol", "aufenthalt"] as const) {
    const pack = stayPack(track);
    const mapped = pack.places.map((p) => p.frenchEquivalent);
    for (const place of FRENCH_PLACES) {
      assert.ok(mapped.includes(place), `${track} missing equivalent of ${place}`);
    }
    const ids = pack.places.map((p) => p.id);
    assert.equal(new Set(ids).size, ids.length);
    const npcIds = new Set(pack.people.map((p) => p.id));
    for (const place of pack.places) {
      assert.ok(npcIds.has(place.npcId), `${track} ${place.id} npc ${place.npcId} missing`);
    }
    assert.ok(npcIds.has(pack.hostId));
  }
});

test("stay places do not reuse French scene photos", () => {
  const blob = JSON.stringify([stayPack("espanol").places, stayPack("aufenthalt").places, stayPack("espanol").people, stayPack("aufenthalt").people]);
  assert.equal(blob.includes("/sejour/"), false);
  assert.equal(blob.includes(".jpg"), false);
  assert.equal(blob.includes(".png"), false);
});

test("hosts and towns are distinct from Le Séjour and Die Querschrift", () => {
  const es = stayPack("espanol");
  const de = stayPack("aufenthalt");
  assert.equal(es.town, "Carmona");
  assert.equal(es.people.find((p) => p.id === es.hostId)?.name, "Doña Carmen");
  assert.equal(de.town, "Bacharach");
  assert.equal(de.people.find((p) => p.id === de.hostId)?.name, "Frau Keller");
  assert.notEqual(es.href, "/deutsch");
  assert.notEqual(de.href, "/deutsch");
  assert.equal(de.languageCode, "de");
  assert.equal(es.languageCode, "es");
});
