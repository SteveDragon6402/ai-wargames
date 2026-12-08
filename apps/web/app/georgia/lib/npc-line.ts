const MKHEDRULI_RE = /[\u10A0-\u10FF]/;

/** True if the string contains any Mkhedruli letters. */
export function hasMkhedruli(text: string): boolean {
  return MKHEDRULI_RE.test(text);
}

/**
 * Absolute beginners read latin in chat. Strip Mkhedruli from on-screen spoken lines.
 * Prefer latinHint when stripping would empty the line. Audio may still carry Mkhedruli for TTS.
 */
export function romanizeSpokenLine(line: string, latinHint?: string): string {
  const trimmed = line.trim();
  if (!trimmed) return "";
  if (!hasMkhedruli(trimmed)) return trimmed;

  const hint = typeof latinHint === "string" ? latinHint.trim() : "";
  const latinHintSafe = hint && !hasMkhedruli(hint) ? hint : "";
  const withoutScript = trimmed
    .replace(/[\u10A0-\u10FF]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([?!.,;:])/g, "$1")
    .replace(/^[\s!?.…,:;]+/, "")
    .trim();
  const mostlyScript = withoutScript.replace(/[^a-zA-Z0-9]/g, "").length < 2;

  // Pure / mostly Mkhedruli → use latin hint when available.
  if (latinHintSafe && mostlyScript) return latinHintSafe;
  // Mixed line: keep remaining latin/English tokens.
  if (withoutScript.length >= 2) return withoutScript;
  if (latinHintSafe) return latinHintSafe;
  return withoutScript || latinHintSafe || trimmed;
}

/**
 * Strip English gloss parentheticals / trailing English that models dump into NPC
 * speak.line / latinHint on gentle difficulty (e.g. "gamarjoba! (hello!)").
 */
export function stripEnglishSpoilers(text: string): string {
  let out = text.trim();
  if (!out) return out;

  // Remove (...) groups that are ASCII/English glosses (keep Mkhedruli or mixed ka).
  out = out.replace(/\s*\(([^)]*)\)/g, (full, inner: string) => {
    const t = String(inner).trim();
    if (!t) return "";
    if (/[\u10A0-\u10FF]/.test(t)) return full;
    if (/^[a-zA-Z0-9\s,',.!?;:\-/]+$/.test(t)) return "";
    return full;
  });

  // Trailing " — hello" / " - Where are you going?" style glosses.
  out = out.replace(/\s+[—–-]\s+[A-Za-z][^]*$/u, "");

  return out.replace(/\s{2,}/g, " ").replace(/\s+([?!.,;:])/g, "$1").trim();
}

/** TTS delivery tags belong on audio only — never on the on-screen line. */
export function stripDeliveryTags(text: string): string {
  return text
    .replace(/\[[^\]]*]/g, " ")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([?!.,;:])/g, "$1")
    .trim();
}

/**
 * Soft Help count-1: strip today's latin cue tokens from diagnosis/advice prose
 * so the model cannot spoon-feed exact production words in free text.
 */
export function scrubLatinFromProse(text: string, latinForms: readonly string[]): string {
  let out = text;
  const forms = Array.from(
    new Set(
      latinForms
        .flatMap((form) => {
          const trimmed = form.trim();
          if (!trimmed) return [];
          // Also scrub each multi-word piece when long enough.
          return [trimmed, ...trimmed.split(/\s+/)].filter((p) => p.length >= 4);
        })
        .map((f) => f.toLowerCase()),
    ),
  ).sort((a, b) => b.length - a.length);

  for (const form of forms) {
    const escaped = form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`\\b${escaped}\\b`, "gi"), "…");
  }
  return out.replace(/\s{2,}/g, " ").replace(/\s+([,.;:!?])/g, "$1").trim();
}
