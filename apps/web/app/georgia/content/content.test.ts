import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeLatin } from "../lib/answers";
import { buildCheckpoint, CHECKPOINT_DAYS, checkpointLabel } from "../lib/checkpoints";
import { GEORGIA_PHRASEBOOK_SEED } from "./phrasebook-seed";
import { GEORGIA_DAY_PLANS, GEORGIA_MAX_DAY, isRecallDay, planSceneIds } from "./plan";
import { getGeorgiaDayFlow } from "./flow";
import { GEORGIA_LESSONS, lessonById } from "./lessons";
import { readingById } from "./readings";
import { GEORGIA_SCRIPT_LESSONS, scriptLessonForDay } from "./script-lessons";
import { GEORGIA_SCENES, sceneById, sceneForDay, scenesForDay } from "./scenes";
import { vocabById, vocabForDay } from "./vocab";
import {
  GEORGIA_DAY_PRESET_MAP,
  GEORGIA_PRESETS,
  shouldListenFirstB,
} from "./presets";

test("all 14 interleaved days have lesson/reading/vocab, planned AI scenes, and open framing", () => {
  assert.equal(GEORGIA_DAY_PLANS.length, 14);
  assert.equal(GEORGIA_MAX_DAY, 14);
  for (const plan of GEORGIA_DAY_PLANS) {
    assert.ok(lessonById(plan.lessonId), `missing lesson ${plan.lessonId} for day ${plan.day}`);
    const lesson = lessonById(plan.lessonId)!;
    assert.ok(lesson.examples.length >= 3, `day ${plan.day} lesson needs examples`);
    assert.ok(
      lesson.examples.every((ex) => ex.usage && ex.ka && ex.latin && ex.en),
      `day ${plan.day} examples need usage + ka/latin/en`,
    );
    assert.ok(lesson.drills.length >= 2, `day ${plan.day} needs at least 2 drills`);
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
  for (const day of [1, 2, 3, 4, 5, 7, 8, 10, 12, 13, 14]) {
    assert.ok(withObjects.has(day), `day ${day} should have pointing objects`);
  }
});

test("days 2–14 dual scene pairs match interleaved spine", () => {
  const expected: Record<number, [string, string]> = {
    2: ["inflight_meal_day2", "cabin_reinforce_day2"],
    3: ["taxi_hotel_day3", "hotel_teach_day3"],
    4: ["reinforce_order_day4", "hotel_stay_day4"],
    5: ["cafe_day5", "past_drinks_day5"],
    6: ["english_repair_day6", "past_hotel_day6"],
    7: ["remix_cafe_day7", "remix_hotel_day7"],
    8: ["shop_day8", "past_cafe_day8"],
    9: ["gudauri_day9", "past_taxi_day9"],
    10: ["remix_transit_day10", "remix_pay_day10"],
    11: ["where_day11", "past_cafe_day11"],
    12: ["rental_lift_day12", "past_where_day12"],
    13: ["pharmacy_day13", "mountain_past_day13"],
    14: ["dinner_exit_day14", "farewell_taxi_day14"],
  };
  for (const [day, pair] of Object.entries(expected)) {
    const n = Number(day);
    assert.deepEqual(scenesForDay(n).map((s) => s.id), pair);
  }
});

test("C18: D3 hotel present teach before D4 hotel R; D5+ B not same-day A echo", () => {
  const d3b = sceneById("hotel_teach_day3")!;
  assert.equal(d3b.listenFirst, undefined);
  assert.ok(d3b.goals.some((g) => g.id === "key"));
  assert.ok(d3b.goals.some((g) => g.id === "wifi"));
  assert.ok(d3b.goals.some((g) => g.id === "breakfast"));

  const d4b = sceneById("hotel_stay_day4")!;
  assert.equal(d4b.listenFirst, true);
  assert.match(d4b.context, /PAST recycle/i);

  const d5b = sceneById("past_drinks_day5")!;
  assert.equal(d5b.listenFirst, true);
  assert.match(d5b.context, /NOT café/i);

  const d13a = sceneById("pharmacy_day13")!;
  assert.match(d13a.context, /PRESENT TEACH/i);
  const d13b = sceneById("mountain_past_day13")!;
  assert.equal(d13b.listenFirst, true);
  assert.match(d13b.context, /NOT pharmacy/i);

  const d14a = sceneById("dinner_exit_day14")!;
  assert.ok(d14a.goals.some((g) => g.id === "exit_close"));
  assert.ok(d14a.goals.some((g) => g.id === "bill"));
});

test("C19: listen-first on R scenes and past B from D5+", () => {
  for (const day of [4, 7, 10]) {
    assert.equal(isRecallDay(day), true);
    for (const scene of scenesForDay(day)) {
      assert.equal(scene.listenFirst, true, `${scene.id} needs listenFirst`);
    }
  }
  for (let day = 5; day <= 14; day++) {
    if (isRecallDay(day)) continue;
    const b = scenesForDay(day)[1];
    if (!b) continue;
    assert.equal(b.listenFirst, true, `day ${day} B needs listenFirst`);
    assert.equal(shouldListenFirstB(day), true);
  }
});

test("C20: checkpoints calendar D3/D8/D12/D14 with locked probes", () => {
  assert.deepEqual([...CHECKPOINT_DAYS], [3, 8, 12, 14]);
  assert.equal(checkpointLabel(3), "CP3");
  assert.equal(checkpointLabel(8), "CP7");
  assert.equal(checkpointLabel(12), "CP10");
  assert.equal(checkpointLabel(14), "CP14");
  for (const day of CHECKPOINT_DAYS) {
    assert.equal(buildCheckpoint(day).length, 6, `cp cal ${day}`);
  }
  const cp14 = buildCheckpoint(14).map((i) => i.id);
  assert.ok(cp14.includes("aptiaki"), "CP14 pharmacy");
  assert.ok(cp14.includes("check_out") || cp14.includes("nakhvamdis"), "CP14 exit");
  assert.ok(cp14.includes("angarishi") || cp14.includes("khachapuri"), "CP14 dinner/bill");
  const cp12 = buildCheckpoint(12).map((i) => i.id);
  assert.ok(cp12.includes("ar_mesmis") || cp12.includes("nela"), "CP10 repair");
});

test("C21: no primary days 15–18; interleaved T/C/R modes", () => {
  assert.ok(GEORGIA_DAY_PLANS.every((p) => p.day <= 14));
  assert.ok(!GEORGIA_SCENES.some((s) => s.day > 14));
  assert.ok(!GEORGIA_SCRIPT_LESSONS.some((s) => s.day > 14));
  assert.deepEqual(
    GEORGIA_DAY_PLANS.map((p) => p.mode),
    ["T", "T", "C", "R", "T", "C", "R", "C", "C", "R", "C", "C", "C", "C"],
  );
});

test("C22: presets + day map cover spine", () => {
  assert.ok(GEORGIA_PRESETS.length >= 18);
  for (let day = 1; day <= 14; day++) {
    const row = GEORGIA_DAY_PRESET_MAP[day];
    assert.ok(row, `day ${day} preset map`);
    assert.ok(GEORGIA_PRESETS.some((p) => p.id === row!.presetA), row!.presetA);
    if (day >= 2) assert.ok(row!.presetB);
  }
  for (const scene of GEORGIA_SCENES) {
    assert.ok(scene.presetId, `${scene.id} needs presetId`);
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

test("phrasebook seed has at least 50 lines", () => {
  assert.ok(GEORGIA_PHRASEBOOK_SEED.length >= 50);
});

test("days 2–14 have mid-day script lessons wired", () => {
  assert.equal(GEORGIA_SCRIPT_LESSONS.length, 13);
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
    assert.ok(lesson!.whyScreens?.length, `day ${plan.day} needs phonetics why screen`);
    for (const screen of lesson!.whyScreens ?? []) {
      assert.ok(screen.body && screen.recall?.correctId, `why screen ${screen.id} needs recall`);
      const hero = screen.breakdownKa ?? screen.calloutKa;
      assert.ok(hero && /[\u10A0-\u10FF]/.test(hero), `why screen ${screen.id} needs Mkhedruli for letter tiles`);
    }
  }
});

test("C15 useful-sign ladder: toilet foreshadow D5, peak D11", () => {
  const d5 = scriptLessonForDay(5)!;
  assert.ok(d5.distractors?.some((t) => t.id === "tualeti"));
  assert.ok(!d5.targets.some((t) => t.id === "tualeti"));
  assert.ok(d5.threeWay?.optionIds.includes("tualeti"));

  const d11 = scriptLessonForDay(11)!;
  assert.ok(d11.targets.some((t) => t.id === "tualeti"));
  assert.match(d11.threeWay?.promptEn ?? "", /toilet/i);
});

test("C16 lessons carry at most one whyTip on teach days", () => {
  for (const lesson of GEORGIA_LESSONS) {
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
