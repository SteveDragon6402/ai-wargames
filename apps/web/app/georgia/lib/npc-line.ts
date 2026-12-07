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
