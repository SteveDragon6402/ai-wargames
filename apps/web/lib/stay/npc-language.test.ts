import assert from "node:assert/strict";
import { test } from "node:test";
import { guardStayNpcLine } from "./npc-language";
import { stayPack } from "./packs";

test("Spanish host lines stay Spanish and rewrite German Ja", () => {
  const pack = stayPack("espanol");
  const mixed = guardStayNpcLine(pack, "Ja, vale, el jamón ya viene.");
  assert.equal(mixed.ok, true);
  assert.match(mixed.line, /^Ya,/);
  assert.equal(mixed.line.includes("Ja"), false);
  assert.equal(guardStayNpcLine(pack, "Ein Brötchen bitte.").ok, false);
  assert.equal(guardStayNpcLine(pack, "Vale, el café ya viene.").ok, true);
});

test("German host lines stay German and reject Spanish", () => {
  const pack = stayPack("aufenthalt");
  assert.equal(guardStayNpcLine(pack, "Ja, das Brötchen kommt gleich.").ok, true);
  assert.equal(guardStayNpcLine(pack, "Vale, el jamón ya viene.").ok, false);
  assert.equal(guardStayNpcLine(pack, "Hola, un café por favor.").ok, false);
});
