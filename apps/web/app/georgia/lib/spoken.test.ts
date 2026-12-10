import { test } from "node:test";
import assert from "node:assert/strict";
import { sceneById } from "../content/scenes";
import { taughtLatinForDay, tutorDropsBy } from "./spoken";

test("taughtLatinForDay includes prior-day core + Day 2 script targets (chai)", () => {
  const sceneB = sceneById("cabin_reinforce_day2");
  assert.ok(sceneB);
  // Scene B allowlist intentionally omits chai — taught set must still include it.
  assert.equal(sceneB!.allowedLatin.includes("chai"), false);

  const taught = taughtLatinForDay(2, sceneB);
  assert.ok(taught.includes("chai"), `chai missing from taught: ${taught.join(", ")}`);
  assert.ok(taught.includes("qava"));
  assert.ok(taught.includes("tsqali"));
  assert.ok(taught.includes("gamarjoba"));
  assert.ok(taught.includes("erti qava"));
});

test("tutorDropsBy never frames taught words as untaught (chai on Day 2 B)", () => {
  const drop = tutorDropsBy(2, [], { sceneId: "cabin_reinforce_day2" });
  assert.match(drop, /chai/);
  assert.match(drop, /NEVER say any of these were not taught/);
  assert.match(drop, /qava/);
});

test("Day 3 taught set keeps Day 1 drinks after script+lesson progress", () => {
  const scene = sceneById("taxi_hotel_day3");
  assert.ok(scene);
  const taught = taughtLatinForDay(3, scene);
  assert.ok(taught.includes("chai"));
  assert.ok(taught.includes("taksi"));
});
