import { test } from "node:test";
import assert from "node:assert/strict";
import { GEORGIA_DAY_PLANS } from "./plan";
import { getGeorgiaDayFlow } from "./flow";
import { lessonById } from "./lessons";
import { readingById } from "./readings";
import { scenarioById } from "./scenarios";
import { vocabForDay } from "./vocab";

test("all 14 days have lesson, reading, vocab, scenarios, and flow beats", () => {
  assert.equal(GEORGIA_DAY_PLANS.length, 14);
  for (const plan of GEORGIA_DAY_PLANS) {
    assert.ok(lessonById(plan.lessonId), `missing lesson ${plan.lessonId} for day ${plan.day}`);
    assert.ok(readingById(plan.readingId), `missing reading ${plan.readingId} for day ${plan.day}`);
    assert.ok(vocabForDay(plan.day).length >= 2, `day ${plan.day} needs vocab`);
    assert.ok(plan.scenarioIds.length >= 1 && plan.scenarioIds.length <= 3, `day ${plan.day} scenario count`);
    for (const id of plan.scenarioIds) {
      const scenario = scenarioById(id);
      assert.ok(scenario, `missing scenario ${id} on day ${plan.day}`);
      assert.ok(scenario!.prompts.length >= 2, `scenario ${id} needs prompts`);
    }
    const flow = getGeorgiaDayFlow(plan.day);
    assert.ok(flow.beats.length >= 1, `day ${plan.day} needs beats`);
    const scenarioBeats = flow.beats.filter((b) => b.type === "scenario");
    assert.equal(
      scenarioBeats.length,
      plan.scenarioIds.length,
      `day ${plan.day} flow scenarios should match plan`,
    );
  }
});
