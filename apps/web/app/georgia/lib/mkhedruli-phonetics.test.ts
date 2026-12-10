import { test } from "node:test";
import assert from "node:assert/strict";
import { breakMkhedruli, formatPhonemeCues, uniqueLettersFrom } from "./mkhedruli-phonetics";

test("ყავა breaks into q/k · a · v · a", () => {
  const parts = breakMkhedruli("ყავა");
  assert.deepEqual(
    parts.map((p) => p.ka),
    ["ყ", "ა", "ვ", "ა"],
  );
  assert.equal(formatPhonemeCues(parts), "q/k · a · v · a");
});

test("წყალი keeps tourist cues for ts' and q/k", () => {
  const parts = breakMkhedruli("წყალი");
  assert.equal(formatPhonemeCues(parts), "ts' · q/k · a · l · i");
});

test("multi-word signs keep spacers", () => {
  const parts = breakMkhedruli("პასპორტის კონტროლი");
  assert.ok(parts.some((p) => p.spacer));
  assert.ok(formatPhonemeCues(parts).includes("p'"));
  assert.ok(!formatPhonemeCues(parts).includes("  "));
});

test("uniqueLettersFrom is first-seen order", () => {
  const letters = uniqueLettersFrom(["ყავა", "ჩაი"]);
  assert.deepEqual(
    letters.map((p) => p.ka),
    ["ყ", "ა", "ვ", "ჩ", "ი"],
  );
});
