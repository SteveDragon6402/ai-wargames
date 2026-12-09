import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeLatin } from "../lib/answers";
import { buildCheckpoint } from "../lib/checkpoints";
import { GEORGIA_PHRASEBOOK_SEED } from "./phrasebook-seed";
import { GEORGIA_DAY_PLANS, planSceneIds } from "./plan";
import { getGeorgiaDayFlow } from "./flow";
import { GEORGIA_LESSONS, lessonById } from "./lessons";
import { readingById } from "./readings";
import { GEORGIA_SCRIPT_LESSONS, scriptLessonForDay } from "./script-lessons";
// GEORGIA_LESSONS used by C16 tip coverage test
import { GEORGIA_SCENES, sceneById, sceneForDay, scenesForDay } from "./scenes";
import { vocabById, vocabForDay } from "./vocab";

test("all 18 days have lesson/reading/vocab, planned AI scenes, and open framing", () => {
  assert.equal(GEORGIA_DAY_PLANS.length, 18);
  for (const plan of GEORGIA_DAY_PLANS) {
    assert.ok(lessonById(plan.lessonId), `missing lesson ${plan.lessonId} for day ${plan.day}`);
    const lesson = lessonById(plan.lessonId)!;
    if (plan.day <= 14) {
      assert.ok(lesson.examples.length >= 3, `day ${plan.day} lesson needs examples`);
      assert.ok(
        lesson.examples.every((ex) => ex.usage && ex.ka && ex.latin && ex.en),
        `day ${plan.day} examples need usage + ka/latin/en`,
      );
      assert.ok(lesson.drills.length >= 2, `day ${plan.day} needs at least 2 drills`);
    }
    assert.ok(readingById(plan.readingId), `missing reading ${plan.readingId} for day ${plan.day}`);
    assert.ok(vocabForDay(plan.day).filter((v) => v.core).length >= 4, `day ${plan.day} needs ≥4 core vocab`);
    const ids = planSceneIds(plan);
    assert.ok(ids.length >= 1 && ids.length <= 2, `day ${plan.day} needs 1–2 scenes`);
    if (plan.day === 1) assert.equal(ids.length, 1, "day 1 stays single-scene");
    if (plan.day >= 2) assert.equal(ids.length, 2, `day ${plan.day} needs dual scenes`);
    for (const sceneId of ids) {
      const scene = sceneById(sceneId);
      assert.ok(scene, `missing scene ${sceneId} on day ${plan.day}`);
      assert.equal(scene!.day, plan.day, `scene day mismatch for ${sceneId}`);
      assert.ok(scene!.goals.length >= 1, `scene ${sceneId} needs goals`);
      assert.ok(scene!.allowedLatin.length >= 3, `scene ${sceneId} needs allowed latin`);
    }
    assert.equal(sceneForDay(plan.day).id, plan.sceneId);
    assert.deepEqual(
      scenesForDay(plan.day).map((s) => s.id),
      ids,
    );
    const flow = getGeorgiaDayFlow(plan.day);
    assert.ok(flow.open.title, `day ${plan.day} needs open title`);
  }
});

test("day 1 is cabin drink-pack immersion (single scene)", () => {
  const plan = GEORGIA_DAY_PLANS[0]!;
  assert.equal(plan.sceneId, "cabin_day1");
  assert.equal(plan.sceneIdB, undefined);
  assert.equal(plan.lessonId, "cabin_basics");
  const scene = sceneForDay(1);
  assert.equal(scene.role, "cabin_crew");
  assert.ok(scene.allowedLatin.includes("gamarjoba"));
  assert.ok(scene.allowedLatin.includes("tsqali"));
  assert.ok(scene.allowedLatin.includes("qava"));
  assert.ok(scene.objectIds?.includes("ghvino"));
});

test("every scene has an NPC portrait path", () => {
  for (const scene of GEORGIA_SCENES) {
    assert.ok(scene.portrait.startsWith("/georgia/people/"), `${scene.id} missing portrait`);
  }
});

test("tray/menu/shop-like days attach pointing objects", () => {
  const withObjects = new Set(
    GEORGIA_SCENES.filter((s) => (s.objectIds?.length ?? 0) > 0).map((s) => s.day),
  );
  for (const day of [1, 2, 4, 5, 7, 10, 11, 12, 13]) {
    assert.ok(withObjects.has(day), `day ${day} should have pointing objects`);
  }
});

test("days 2–18 dual scene pairs match plan", () => {
  const expected: Record<number, [string, string]> = {
    2: ["inflight_meal_day2", "cabin_reinforce_day2"],
    3: ["arrivals_taxi_day3", "taxi_day3"],
    4: ["hotel_checkin_day4", "hotel_wifi_day4"],
    5: ["cafe_day5", "cafe_reinforce_day5"],
    6: ["english_repair_day6", "repair_recycle_day6"],
    7: ["shop_day7", "shop_pay_day7"],
    8: ["mountain_taxi_day8", "mountain_chat_day8"],
    9: ["directions_day9", "directions_recycle_day9"],
    10: ["rental_day10", "rental_size_day10"],
    11: ["lift_day11", "piste_recycle_day11"],
    12: ["pharmacy_day12", "pharmacy_directions_day12"],
    13: ["dinner_day13", "dinner_drinks_day13"],
    14: ["capstone_day14", "farewell_taxi_day14"],
    15: ["recall_cafe_day15", "recall_cabin_day15"],
    16: ["recall_shop_day16", "recall_hotel_day16"],
    17: ["recall_rental_day17", "recall_lift_day17"],
    18: ["recall_capstone_day18", "recall_dinner_day18"],
  };
  for (const [day, pair] of Object.entries(expected)) {
    const n = Number(day);
    assert.deepEqual(scenesForDay(n).map((s) => s.id), pair);
  }
});

test("authenticity prefs land in vocab", () => {
  assert.equal(vocabById("javshani_makvs")?.core, true);
  assert.equal(vocabById("sabagiro")?.core, true);
  assert.equal(vocabById("elevatori")?.core, false);
  assert.equal(vocabById("aptiaki")?.latin, "aptiaki");
  assert.equal(vocabById("khortsis_gareshe")?.core, true);
  assert.equal(vocabById("nakhvamdis")?.core, true);
  assert.equal(vocabById("gagimarjos")?.en, "hello reply (to gamarjoba)");
  assert.equal(vocabById("baratit_sheidzleba")?.core, true);
  assert.equal(vocabById("ghiaa")?.core, true);
  assert.equal(vocabById("suveniri")?.core, false);
  assert.ok(vocabById("daxmareba")?.acceptLatin?.includes("damekhmaret"));
  assert.ok(vocabById("aptiaki")?.acceptLatin?.includes("apteka"));
});

test("realism minors: readings prefer authentic forms", () => {
  const airport = readingById("airport_signs")!;
  assert.match(airport.bodyKa, /შესასვლელი/);
  assert.match(airport.bodyKa, /გასასვლელი/);
  assert.match(airport.bodyKa, /პასპორტის კონტროლი/);
  assert.equal(airport.expectLatin, "gasasvleli");

  const piste = readingById("piste_board")!;
  assert.match(piste.bodyKa, /ღიაა/);
  assert.match(piste.bodyKa, /საბაგირო/);
  assert.equal(piste.expectLatin, "sabagiro");

  const pharmacy = readingById("pharmacy_hours")!;
  assert.equal(pharmacy.expectLatin, "aptiaki");
  assert.ok(pharmacy.acceptLatin?.includes("apteka"));

  const prices = readingById("price_tags")!;
  assert.equal(prices.expectLatin, "baratit sheidzleba");

  const meal = readingById("meal_card")!;
  assert.equal(meal.expectLatin, "gemrielia");
});

test("checkpoints 3/7/10/14 return six items", () => {
  for (const day of [3, 7, 10, 14]) {
    assert.equal(buildCheckpoint(day).length, 6, `cp${day}`);
  }
});

test("phrasebook seed has at least 50 lines", () => {
  assert.ok(GEORGIA_PHRASEBOOK_SEED.length >= 50);
});

test("days 2–18 have mid-day script lessons wired", () => {
  assert.equal(GEORGIA_SCRIPT_LESSONS.length, 17);
  for (const plan of GEORGIA_DAY_PLANS) {
    if (plan.day === 1) {
      assert.equal(plan.scriptLessonId, undefined);
      continue;
    }
    assert.ok(plan.scriptLessonId, `day ${plan.day} needs scriptLessonId`);
    const lesson = scriptLessonForDay(plan.day);
    assert.ok(lesson, `missing script lesson for day ${plan.day}`);
    assert.equal(lesson!.id, plan.scriptLessonId);
    assert.ok(lesson!.targets.length >= 1 && lesson!.targets.length <= 4);
    assert.ok(lesson!.targets.every((t) => t.ka && t.latin && t.en));
    assert.ok(lesson!.threeWay || lesson!.targets.length >= 1, `day ${plan.day} needs 3-way or targets`);
    if (lesson!.whyScreens) {
      for (const screen of lesson!.whyScreens) {
        assert.ok(screen.body && screen.recall?.correctId, `why screen ${screen.id} needs recall`);
      }
    }
  }
});

test("C15 useful-sign ladder: toilet foreshadow D5, peak D9", () => {
  const d5 = scriptLessonForDay(5)!;
  assert.ok(d5.distractors?.some((t) => t.id === "tualeti"));
  assert.ok(!d5.targets.some((t) => t.id === "tualeti"));
  assert.ok(d5.threeWay?.optionIds.includes("tualeti"));

  const d9 = scriptLessonForDay(9)!;
  assert.ok(d9.targets.some((t) => t.id === "tualeti"));
  assert.match(d9.threeWay?.promptEn ?? "", /toilet/i);
});

test("C16 lessons carry at most one whyTip on teach days", () => {
  for (const lesson of GEORGIA_LESSONS) {
    if (lesson.day > 14) continue;
    assert.ok(lesson.whyTip, `day ${lesson.day} lesson needs whyTip`);
    assert.ok(lesson.whyTip!.length < 160, `day ${lesson.day} whyTip too long`);
  }
});

test("lesson soft hints never spell the full expectLatin answer", () => {
  const leaks: string[] = [];
  for (const lesson of GEORGIA_LESSONS) {
    for (const drill of lesson.drills) {
      const hint = normalizeLatin(drill.softHint);
      const target = normalizeLatin(drill.expectLatin);
      if (target.length >= 4 && (hint === target || hint.includes(target))) {
        leaks.push(`${drill.id}`);
      }
      for (const form of drill.acceptLatin ?? []) {
        const accept = normalizeLatin(form);
        if (accept.length >= 4 && (hint === accept || hint.includes(accept))) {
          leaks.push(`${drill.id}:accept:${form}`);
        }
      }
    }
  }
  assert.deepEqual(leaks, [], `soft hint leaks answer: ${leaks.join(", ")}`);
});

test("lesson promptEn never embeds expectLatin (len ≥ 4)", () => {
  const leaks: string[] = [];
  for (const lesson of GEORGIA_LESSONS) {
    for (const drill of lesson.drills) {
      const prompt = normalizeLatin(drill.promptEn);
      const target = normalizeLatin(drill.expectLatin);
      if (target.length >= 4 && (prompt === target || prompt.includes(target))) {
        leaks.push(`${drill.id}`);
      }
    }
  }
  assert.deepEqual(leaks, [], `promptEn embeds expectLatin: ${leaks.join(", ")}`);
});

test("reading prompts do not spoon the exact expectEn or expectLatin answer", () => {
  const leaks: string[] = [];
  for (const plan of GEORGIA_DAY_PLANS) {
    const reading = readingById(plan.readingId)!;
    const prompt = normalizeLatin(reading.promptEn);
    if (reading.ask === "english" && reading.expectEn) {
      const expect = normalizeLatin(reading.expectEn);
      if (expect.length >= 3 && (prompt === expect || prompt.includes(expect))) {
        leaks.push(`${reading.id}:en`);
      }
    }
    if (reading.ask === "latin" && reading.expectLatin) {
      const expect = normalizeLatin(reading.expectLatin);
      if (expect.length >= 4 && (prompt === expect || prompt.includes(expect))) {
        leaks.push(`${reading.id}:latin`);
      }
    }
  }
  assert.deepEqual(leaks, [], `reading prompt spoons answer: ${leaks.join(", ")}`);
});

test("lesson meaningEn never embeds expectLatin (len ≥ 4)", () => {
  const leaks: string[] = [];
  for (const lesson of GEORGIA_LESSONS) {
    for (const drill of lesson.drills) {
      const meaning = normalizeLatin(drill.meaningEn);
      const target = normalizeLatin(drill.expectLatin);
      if (target.length >= 4 && (meaning === target || meaning.includes(target))) {
        leaks.push(drill.id);
      }
    }
  }
  assert.deepEqual(leaks, [], `meaningEn embeds expectLatin: ${leaks.join(", ")}`);
});

test("every scene goal has cueLatin for client-side credit", () => {
  const missing: string[] = [];
  for (const scene of GEORGIA_SCENES) {
    for (const goal of scene.goals) {
      if (!goal.cueLatin?.length) missing.push(`${scene.id}:${goal.id}`);
    }
  }
  assert.deepEqual(missing, [], `goals missing cueLatin: ${missing.join(", ")}`);
});

test("required goals never sole-credit bare aq", () => {
  const leaks: string[] = [];
  for (const scene of GEORGIA_SCENES) {
    for (const goal of scene.goals) {
      if (goal.optional) continue;
      if ((goal.cueLatin ?? []).includes("aq")) leaks.push(`${scene.id}:${goal.id}`);
    }
  }
  assert.deepEqual(leaks, [], `required goals still cue bare aq: ${leaks.join(", ")}`);
});
