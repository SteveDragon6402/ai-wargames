import assert from "node:assert/strict";
import { test } from "node:test";
import { looksGerman, isGermanUtterance } from "@/app/aufenthalt/lib/german";
import { looksSpanish, isSpanishUtterance } from "@/app/espanol/lib/spanish";
import { looksTargetLanguage, staySpokenAudio } from "./looks";
import { SPANISH_STEMS } from "@/app/espanol/lib/spanish";
import { GERMAN_STEMS } from "@/app/aufenthalt/lib/german";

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

test("staySpokenAudio ignores language codes and voice tags", () => {
  assert.equal(staySpokenAudio("Buenos días, ¿qué le pongo?", "es", SPANISH_STEMS), "Buenos días, ¿qué le pongo?");
  assert.equal(staySpokenAudio("Guten Morgen, was darf es sein?", "de", GERMAN_STEMS), "Guten Morgen, was darf es sein?");
  assert.equal(staySpokenAudio("Guten Morgen!", "neutral", GERMAN_STEMS), "Guten Morgen!");
  assert.equal(
    staySpokenAudio("Un café con leche, por favor.", "Un café con leche, por favor.", SPANISH_STEMS),
    "Un café con leche, por favor.",
  );
});
