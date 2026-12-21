import assert from "node:assert/strict";
import { test } from "node:test";
import { looksGerman, isGermanUtterance } from "@/app/aufenthalt/lib/german";
import { looksSpanish, isSpanishUtterance } from "@/app/espanol/lib/spanish";
import { looksTargetLanguage } from "./looks";

test("Spanish detector accepts café talk and rejects English", () => {
  assert.equal(looksSpanish("Hola, un café por favor"), true);
  assert.equal(isSpanishUtterance("Buenos días, Doña Carmen"), true);
  assert.equal(looksSpanish("Hello, a coffee please"), false);
  assert.equal(isSpanishUtterance("thanks"), false);
});

test("German detector accepts bakery talk and rejects English", () => {
  assert.equal(looksGerman("Guten Morgen, ein Brötchen bitte"), true);
  assert.equal(isGermanUtterance("Ich möchte Kaffee"), true);
  assert.equal(looksGerman("Hello, a coffee please"), false);
  assert.equal(isGermanUtterance("thanks"), false);
});

test("looksTargetLanguage needs stems, not leftover French", () => {
  assert.equal(looksTargetLanguage("Bonjour madame", ["hola", "cafe"]), false);
  assert.equal(looksTargetLanguage("un café", ["cafe"]), true);
});
