import assert from "node:assert/strict";
import { test } from "node:test";
import { TRACK_META, TRACKS } from "./tracks";

test("tracks expose equal-weight menu metadata for every game", () => {
  assert.deepEqual([...TRACKS], ["sejour", "georgia"]);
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
  assert.notEqual(TRACK_META.sejour.href, TRACK_META.georgia.href);
});
