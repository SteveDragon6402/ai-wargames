import { test } from "node:test";
import assert from "node:assert/strict";
import { hideNpcText, showEnglishGloss, showLessonEnglish } from "./aids";

test("hideNpcText mirrors French fade cadence for tourist days", () => {
  assert.equal(hideNpcText(1, "airport", "auto"), false);
  assert.equal(hideNpcText(8, "hotel", "auto"), true);
  assert.equal(hideNpcText(8, "restaurant", "auto"), false);
  assert.equal(hideNpcText(5, "cafe", "auto", 1), false);
  assert.equal(hideNpcText(5, "cafe", "auto", 2), true);
  assert.equal(hideNpcText(15, "cafe", "off"), false);
  assert.equal(hideNpcText(3, "shop", "on"), true);
});

test("English gloss crutches fade by day 7–10", () => {
  assert.equal(showEnglishGloss(6), true);
  assert.equal(showEnglishGloss(7), false);
  assert.equal(showLessonEnglish(9), true);
  assert.equal(showLessonEnglish(10), false);
});
