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
