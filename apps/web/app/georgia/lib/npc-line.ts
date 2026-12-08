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

  if (latinHintSafe && mostlyScript) return latinHintSafe;
  if (withoutScript.length >= 2) return withoutScript;
  if (latinHintSafe) return latinHintSafe;
  return withoutScript || latinHintSafe || trimmed;
}

/**
 * Never show English glosses in NPC chat: `(hello!)`, `(water or snack?)`,
 * trailing `— water or a snack?`, or mid-line ` - water` teaching tags.
 * French Séjour shops speak the target language; glosses belong in Review/SelectionMenu, not the bubble.
 */
export function stripEnglishSpoilers(text: string): string {
  let out = text.trim();
  if (!out) return out;

  // Remove (...) groups that look like ASCII/English glosses (keep Mkhedruli).
  out = out.replace(/\s*\(([^)]*)\)/g, (full, inner: string) => {
    const t = String(inner).trim();
    if (!t) return "";
    if (/[\u10A0-\u10FF]/.test(t)) return full;
    // Latin Georgian tourist cues are short and lack English function words — keep those.
    if (looksLikeLatinGeorgianCue(t)) return full;
    if (/^[a-zA-Z0-9\s,',.!?;:\-/]+$/.test(t)) return "";
    return full;
  });

  // Trailing em/en dash English gloss: "tsqali — water or a snack?"
  out = out.replace(/\s+[—–]\s+[A-Za-z][^]*$/u, "");
  // Trailing " - water?" style gloss (space-hyphen-space + English).
  out = out.replace(/\s+-\s+(?=[A-Za-z])(?:(?!\s+[a-z]*[aeiou]?[qkx'][a-z]).)+$/iu, (chunk) => {
    // If the tail after " - " looks like English gloss, drop it.
    const tail = chunk.replace(/^\s+-\s+/, "");
    return looksLikeEnglishGloss(tail) ? "" : chunk;
  });
  // Inline "tsqali - water" → keep "tsqali"
  out = out.replace(/\s+-\s+([A-Za-z][a-zA-Z\s,',.!?;:]{0,40})(?=(\s|$|[?!.,]))/g, (full, gloss: string) =>
    looksLikeEnglishGloss(gloss) ? "" : full,
  );

  return out.replace(/\s{2,}/g, " ").replace(/\s+([?!.,;:])/g, "$1").trim();
}

/** Common English gloss / sentence markers in tourist NPC dumps. */
const ENGLISH_MARKERS =
  /\b(hello|hi|welcome|water|snack|food|coffee|tea|please|thank|thanks|yes|no|or|and|the|a|an|you|your|what|can|get|drink|here|good|for|flight|maybe|one|two|would|like|want|need|how|much|are|is|ok|okay|cold|hot)\b/i;

function looksLikeEnglishGloss(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  if (looksLikeLatinGeorgianCue(t)) return false;
  return ENGLISH_MARKERS.test(t) || /\b(i|we|they|this|that|with|from|to)\b/i.test(t);
}

/** Short tourist latin Georgian (allowed to stay inside parentheses if model wraps a cue). */
function looksLikeLatinGeorgianCue(text: string): boolean {
  const t = text.trim().toLowerCase();
  if (!t || t.length > 40) return false;
  if (ENGLISH_MARKERS.test(t) && !/^(ki|ara|erti|ori|sami)$/.test(t)) return false;
  // Mostly latin letters with Georgian apostrophes / digits — no spaces-heavy English.
  return /^[a-z0-9'’\s.?!,]+$/i.test(t) && t.split(/\s+/).length <= 4 && !/\b(or|and|the|a|an)\b/i.test(t);
}

/**
 * Day 5+: staff speak only latin Georgian. Drop English words/clauses from the chat line.
 * Prefers latinHint when the cleaned line collapses.
 */
export function stripEnglishFromSpeech(text: string, latinHint?: string): string {
  let out = stripEnglishSpoilers(text);
  // Remove clear English sentences / clauses separated by punctuation.
  out = out
    .split(/(?<=[.!?])\s+/)
    .filter((clause) => {
      const c = clause.trim();
      if (!c) return false;
      // Keep clauses that are mostly tourist latin (few English markers).
      const words = c.split(/\s+/);
      const englishHits = words.filter((w) => ENGLISH_MARKERS.test(w.replace(/[^a-z']/gi, ""))).length;
      if (englishHits === 0) return true;
      // Allow ki/ara alone; drop "Welcome — …" style.
      if (words.length <= 2 && /^(ki|ara|erti|ori)[!?.]*$/i.test(c)) return true;
      return englishHits / words.length < 0.35 && !/\b(welcome|hello|what|can|get)\b/i.test(c);
    })
    .join(" ")
    .replace(/\s{2,}/g, " ")
    .trim();

  // Strip leftover English tokens mid-line (keep known short ka latin words).
  out = out
    .split(/\s+/)
    .filter((w) => {
      const bare = w.replace(/[^a-z']/gi, "");
      if (!bare) return true;
      if (/^(ki|ara|erti|ori|sami|madloba|gamarjoba)$/i.test(bare)) return true;
      return !ENGLISH_MARKERS.test(bare);
    })
    .join(" ")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([?!.,;:])/g, "$1")
    .trim();

  if (out.length >= 2) return out;
  const hint = typeof latinHint === "string" ? stripEnglishSpoilers(latinHint).trim() : "";
  if (hint && !looksLikeEnglishGloss(hint)) return hint;
  return out;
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
