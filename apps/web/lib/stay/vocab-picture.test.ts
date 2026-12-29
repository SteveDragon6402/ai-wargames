import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { stayPack } from "./packs";
import { VOCAB_PICTURE_SLUG_BY_ID, vocabPictureSrc } from "./vocab-picture";

function publicFile(src: string) {
  return join(process.cwd(), "public", src.replace(/^\//, ""));
}

test("German stay vocab uses Rhine paintings, not shared Spanish hello.jpg", () => {
  const de = stayPack("aufenthalt");
  const es = stayPack("espanol");
  const helloEs = vocabPictureSrc(es.vocab.find((item) => item.id === "es_1_greetings_1")!);
  const helloDe = vocabPictureSrc(de.vocab.find((item) => item.id === "de_1_greetings_1")!);
  assert.equal(helloEs, "/stay/vocab/hello.jpg");
  assert.equal(helloDe, "/stay/vocab/hello-rhine.jpg");
  assert.notEqual(helloEs, helloDe);
  for (const id of ["de_1_greetings_1", "de_2_town_1", "de_7_self_1", "de_28_greetings_1"]) {
    const slug = VOCAB_PICTURE_SLUG_BY_ID[id];
    assert.ok(slug.endsWith("-rhine"), `${id} still ${slug}`);
  }
  for (const item of de.vocab) {
    const src = vocabPictureSrc(item);
    assert.ok(existsSync(publicFile(src)), `missing ${src}`);
  }
  assert.ok(existsSync(publicFile(helloEs)));
});
