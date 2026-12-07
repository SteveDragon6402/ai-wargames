import { test } from "node:test";
import assert from "node:assert/strict";
import { GEORGIA_DAY_PLANS } from "./plan";
import { getGeorgiaDayFlow } from "./flow";
import { lessonById } from "./lessons";
import { readingById } from "./readings";
import { GEORGIA_SCENES, sceneById, sceneForDay } from "./scenes";
import { vocabForDay } from "./vocab";

test("all 14 days have lesson, reading, vocab, one AI scene, and open framing", () => {
  assert.equal(GEORGIA_DAY_PLANS.length, 14);
  assert.equal(GEORGIA_SCENES.length, 14);
  for (const plan of GEORGIA_DAY_PLANS) {
    assert.ok(lessonById(plan.lessonId), `missing lesson ${plan.lessonId} for day ${plan.day}`);
    const lesson = lessonById(plan.lessonId)!;
    assert.ok(lesson.examples.length >= 3, `day ${plan.day} lesson needs examples`);
    assert.ok(
      lesson.examples.every((ex) => ex.usage && ex.ka && ex.latin && ex.en),
      `day ${plan.day} examples need usage + ka/latin/en`,
    );
    assert.ok(lesson.drills.length >= 1, `day ${plan.day} needs drills`);
    assert.ok(readingById(plan.readingId), `missing reading ${plan.readingId} for day ${plan.day}`);
    assert.ok(vocabForDay(plan.day).length >= 2, `day ${plan.day} needs vocab`);
    const scene = sceneById(plan.sceneId);
    assert.ok(scene, `missing scene ${plan.sceneId} on day ${plan.day}`);
    assert.equal(scene!.day, plan.day, `scene day mismatch for ${plan.sceneId}`);
    assert.ok(scene!.goals.length >= 1, `scene ${plan.sceneId} needs goals`);
    assert.ok(scene!.allowedLatin.length >= 3, `scene ${plan.sceneId} needs allowed latin`);
    assert.equal(sceneForDay(plan.day).id, plan.sceneId);
    const flow = getGeorgiaDayFlow(plan.day);
    assert.ok(flow.open.title, `day ${plan.day} needs open title`);
  }
});

test("day 1 is cabin immersion (not quiz multi-scene)", () => {
  const plan = GEORGIA_DAY_PLANS[0]!;
  assert.equal(plan.sceneId, "cabin_day1");
  assert.equal(plan.lessonId, "cabin_basics");
  const scene = sceneForDay(1);
  assert.equal(scene.role, "cabin_crew");
  assert.ok(scene.allowedLatin.includes("gamarjoba"));
  assert.ok(scene.allowedLatin.includes("tsqali"));
});
