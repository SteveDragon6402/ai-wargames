import assert from "node:assert/strict";
import { test } from "node:test";
import { TRACK_META, TRACKS } from "./tracks";

test("tracks expose equal-weight menu metadata for every game", () => {
  assert.deepEqual([...TRACKS], ["sejour", "georgia", "deutsch", "espanol", "aufenthalt"]);
  for (const id of TRACKS) {
    const meta = TRACK_META[id];
    assert.ok(meta.label.length > 0);
    assert.ok(meta.language.length > 0);
    assert.ok(meta.tagline.length > 0);
    assert.ok(meta.href.startsWith("/"));
    assert.ok(meta.days > 0);
  }
  assert.equal(TRACK_META.sejour.href, "/course");
  assert.equal(TRACK_META.georgia.href, "/georgia");
  assert.equal(TRACK_META.deutsch.href, "/deutsch");
  assert.equal(TRACK_META.deutsch.days, 7);
  assert.equal(TRACK_META.espanol.href, "/espanol");
  assert.equal(TRACK_META.espanol.days, 28);
  assert.equal(TRACK_META.aufenthalt.href, "/aufenthalt");
  assert.equal(TRACK_META.aufenthalt.days, 28);
  assert.equal(TRACK_META.espanol.label, "La Estancia");
  assert.equal(TRACK_META.aufenthalt.label, "Der Aufenthalt");
  assert.equal(TRACK_META.deutsch.label, "Die Querschrift");
  assert.equal(TRACK_META.espanol.language, "Spanish");
  assert.equal(TRACK_META.aufenthalt.language, "Rhine German");
  assert.match(TRACK_META.aufenthalt.tagline, /Bacharach/);
  assert.doesNotMatch(TRACK_META.aufenthalt.tagline, /Die Querschrift/);
  assert.doesNotMatch(TRACK_META.aufenthalt.tagline, /not /i);
  assert.notEqual(TRACK_META.aufenthalt.language, TRACK_META.deutsch.language);
  assert.notEqual(TRACK_META.aufenthalt.label, TRACK_META.deutsch.label);
  assert.notEqual(TRACK_META.sejour.href, TRACK_META.georgia.href);
  assert.notEqual(TRACK_META.deutsch.href, TRACK_META.georgia.href);
  assert.notEqual(TRACK_META.aufenthalt.href, TRACK_META.deutsch.href);
  assert.notEqual(TRACK_META.espanol.href, TRACK_META.sejour.href);
});
