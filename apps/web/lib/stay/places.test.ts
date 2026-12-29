import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { staySceneSrc, staySickPortraitSrc } from "./art";
import { stayPack } from "./packs";
import { emptyStaySave, parseStaySave } from "./save";
import type { StaySceneKind } from "./types";

function publicFile(src: string) {
  return join(process.cwd(), "public", src.replace(/^\//, ""));
}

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
  assert.ok(blob.includes("/espanol/v2/people/"));
  assert.ok(blob.includes("/aufenthalt/v2/people/"));
});

test("stay lastPay round-trips on the save", () => {
  const save = emptyStaySave("espanol", "cafe");
  save.lastPay = { cents: 600, labels: ["1× tomates"], placeId: "tienda", at: "2026-12-21T00:00:00.000Z" };
  const parsed = parseStaySave(save, "espanol");
  assert.equal(parsed?.lastPay?.cents, 600);
  assert.deepEqual(parsed?.lastPay?.labels, ["1× tomates"]);
});

test("stay generated art is local to each track, not French photos", () => {
  for (const track of ["espanol", "aufenthalt"] as const) {
    const pack = stayPack(track);
    for (const person of pack.people) {
      assert.ok(person.portrait?.startsWith(`/${track}/v2/people/`), `${person.id} missing local portrait`);
      assert.equal(person.portrait?.includes("/sejour/"), false);
    }
    const morning = pack.catalog.filter((item) => item.shop === "morning");
    assert.ok(morning.length >= 5, `${track} morning catalog too small`);
    for (const item of morning) {
      assert.ok(item.image?.startsWith(`/${track}/v2/items/`), `${item.id} missing local morning item image`);
    }
    for (const item of pack.catalog) {
      if (!item.image) continue;
      assert.ok(item.image.startsWith(`/${track}/v2/items/`), `${item.id} item image must be local`);
      assert.equal(item.image.includes("/sejour/"), false);
    }
    for (const utensil of pack.utensils) {
      assert.ok(utensil.image?.startsWith(`/${track}/v2/items/`), `${utensil.id} missing local utensil image`);
    }
  }
});

test("stay cinema clips use Spanish or German Extra media, not French photos", () => {
  for (const track of ["espanol", "aufenthalt"] as const) {
    const pack = stayPack(track);
    assert.ok(pack.clips.length >= 2, `${track} needs cinema clips`);
    for (const clip of pack.clips) {
      assert.ok(clip.youtubeId.length >= 8, `${clip.id} missing youtubeId`);
      assert.equal(clip.youtubeQuery.includes("Amélie") || clip.youtubeQuery.includes("Amelie"), false);
      const blob = JSON.stringify(clip);
      assert.equal(blob.includes("/sejour/"), false);
      assert.equal(blob.includes(".jpg"), false);
      assert.ok(clip.lines.length >= 3);
    }
  }
  assert.notEqual(stayPack("espanol").clips[0].youtubeId, stayPack("aufenthalt").clips[0].youtubeId);
});

test("StayArt renders photos, not SVG drawings", () => {
  const src = readFileSync(join(process.cwd(), "app/stay/StayArt.tsx"), "utf8");
  assert.ok(src.includes("stay-art-photo"));
  assert.ok(src.includes("staySceneSrc"));
  assert.equal(src.includes("<svg"), false);
});

test("stay scene, portrait, and item files exist on disk", () => {
  const extras: StaySceneKind[] = ["host", "street", "kitchen", "homemeal", "family", "sick"];
  for (const track of ["espanol", "aufenthalt"] as const) {
    const pack = stayPack(track);
    const kinds = new Set<StaySceneKind>([...pack.places.map((place) => place.sceneKind), ...extras]);
    for (const kind of kinds) {
      const src = staySceneSrc(track, kind);
      assert.ok(existsSync(publicFile(src)), `missing ${src}`);
    }
    for (const person of pack.people) {
      assert.ok(person.portrait && existsSync(publicFile(person.portrait)), `missing ${person.portrait}`);
    }
    const sick = staySickPortraitSrc(track, pack.hostId);
    assert.ok(existsSync(publicFile(sick)), `missing ${sick}`);
    for (const item of pack.catalog) {
      if (item.image) assert.ok(existsSync(publicFile(item.image)), `missing ${item.image}`);
    }
    for (const utensil of pack.utensils) {
      assert.ok(utensil.image && existsSync(publicFile(utensil.image)), `missing ${utensil.image}`);
    }
  }
});

test("Spanish day 1 Doña copy uses first name, not surname", () => {
  const lesson = stayPack("espanol").grammar[0];
  const copy = [...lesson.explanation, ...lesson.keyPoints.map((row) => `${row.native} ${row.note ?? ""}`)].join(" ");
  assert.match(copy, /Doña plus first name/);
  assert.match(copy, /Doña \+ first name/);
  assert.equal(/surname/i.test(copy), false);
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
