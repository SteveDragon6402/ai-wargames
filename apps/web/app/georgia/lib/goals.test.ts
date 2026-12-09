import { test } from "node:test";
import assert from "node:assert/strict";
import type { GeorgiaSceneGoal } from "../content/scenes";
import {
  detectGoalsFromLatin,
  goalsMissingForHelp,
  missForUnmetGoal,
  requiredGoals,
  requiredGoalsComplete,
} from "./goals";

const cabinGoals: GeorgiaSceneGoal[] = [
  { id: "greet", label: "Say hello", note: "hello", cueLatin: ["gamarjoba"], vocabId: "gamarjoba" },
  { id: "thanks", label: "Thank", note: "thanks", cueLatin: ["madloba"], vocabId: "madloba" },
  {
    id: "water_or_food",
    label: "Water or food",
    note: "water/food",
    cueLatin: ["tsqali", "sashmeli"],
    vocabId: "tsqali",
  },
  { id: "yes_no", label: "Yes/no", note: "yes/no", cueLatin: ["ki", "ara"], vocabId: "ki" },
  {
    id: "weather_soft",
    label: "Weather",
    note: "optional weather",
    optional: true,
    cueLatin: ["tsivi", "tovli"],
    vocabId: "tsivi",
  },
];

test("detectGoalsFromLatin credits greet without LLM", () => {
  assert.deepEqual(detectGoalsFromLatin("gamarjoba", cabinGoals), ["greet"]);
  assert.deepEqual(detectGoalsFromLatin("madloba!", cabinGoals, ["greet"]), ["thanks"]);
  assert.deepEqual(detectGoalsFromLatin("tsqali tu sheidzleba", cabinGoals), ["water_or_food"]);
});

test("requiredGoals skips optional", () => {
  assert.equal(requiredGoals(cabinGoals).length, 4);
  assert.ok(!requiredGoals(cabinGoals).some((g) => g.id === "weather_soft"));
});

test("missForUnmetGoal prefers vocab id + cue latin", () => {
  const miss = missForUnmetGoal(cabinGoals[0]!);
  assert.equal(miss.id, "gamarjoba");
  assert.equal(miss.latin, "gamarjoba");
  assert.equal(miss.en, "hello");
});

test("goalsMissingForHelp is meaning-only for required goals", () => {
  const lines = goalsMissingForHelp(cabinGoals, ["greet"]);
  assert.ok(lines.some((line) => line.includes("thanks")));
  assert.ok(!lines.some((line) => /\bmadloba\b/i.test(line)), "must not spoon cue latin");
  assert.ok(!lines.some((line) => line.includes("weather_soft")));
});

test("requiredGoalsComplete ignores optional goals", () => {
  const requiredIds = requiredGoals(cabinGoals).map((g) => g.id);
  assert.equal(requiredGoalsComplete(cabinGoals, requiredIds), true);
  assert.equal(requiredGoalsComplete(cabinGoals, ["greet", "thanks"]), false);
  // Optional still missing must not block.
  assert.equal(requiredGoalsComplete(cabinGoals, [...requiredIds]), true);
  assert.equal(requiredGoalsComplete([], []), false);
});
