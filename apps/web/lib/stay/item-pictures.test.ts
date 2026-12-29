import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { stayChipPicture } from "./item-pictures";
import { stayPack } from "./packs";

function publicFile(src: string) {
  return join(process.cwd(), "public", src.replace(/^\//, ""));
}

test("Spanish and German shop and kitchen chips resolve to painted JPEGs, not emojis", () => {
  for (const track of ["espanol", "aufenthalt"] as const) {
    const pack = stayPack(track);
    for (const item of pack.catalog) {
      const src = stayChipPicture(item);
      assert.ok(src, `${track} ${item.id} missing chip picture`);
      assert.match(src, /\.(jpg|png)$/);
      assert.ok(existsSync(publicFile(src)), `missing ${src}`);
    }
  }
  assert.ok(stayChipPicture({ id: "brotzeit" })?.endsWith("sausage.jpg"));
  assert.ok(stayChipPicture({ id: "zwiebeln" })?.endsWith("onion.jpg"));
  assert.ok(stayChipPicture({ id: "flan" })?.endsWith("flan.jpg"));
});
