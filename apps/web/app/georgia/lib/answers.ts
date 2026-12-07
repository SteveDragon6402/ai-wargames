/** Typing-only Georgian answer checks. Latin transliteration is the default production path. */

export function normalizeLatin(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’'`]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Strip punctuation but keep Mkhedruli letters. */
export function normalizeKa(raw: string): string {
  return raw
    .replace(/[«»"'.,!?…:;()\[\]{}]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function looksMostlyEnglish(raw: string): boolean {
  const text = raw.trim();
  if (!text) return false;
  if (/[\u10A0-\u10FF]/.test(text)) return false;
  const latin = normalizeLatin(text);
  if (!latin) return false;
  const englishish =
    /\b(hello|hi|thanks|thank you|yes|no|please|sorry|excuse me|i have|reservation|hotel|taxi|airport|the bill|how much|do you speak|english|slowly)\b/.test(
      latin,
    );
  return englishish;
}

export interface GeorgiaAnswerSpec {
  latin: string;
  ka?: string;
  acceptLatin?: string[];
  acceptKa?: string[];
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Whole-phrase match (French-style). "g" must not hit "gamarjoba". Extra words around the phrase OK. */
function latinPhraseMatch(typed: string, form: string): boolean {
  if (!typed || !form) return false;
  if (typed === form) return true;
  // Require at least 3 chars for substring/phrase hits so single-letter prefixes never pass.
  if (form.length < 3) return typed === form;
  const pattern = form
    .split(/\s+/)
    .filter(Boolean)
    .map(escapeRegExp)
    .join("\\s+");
  return new RegExp(`(?:^|\\s)${pattern}(?:$|\\s)`).test(typed);
}

export function georgiaAnswersMatch(typed: string, spec: GeorgiaAnswerSpec): boolean {
  const kaTyped = normalizeKa(typed);
  if (spec.ka && kaTyped && kaTyped === normalizeKa(spec.ka)) return true;
  if (spec.acceptKa?.some((form) => kaTyped === normalizeKa(form))) return true;

  const latinTyped = normalizeLatin(typed);
  if (!latinTyped) return false;
  const accepted = [spec.latin, ...(spec.acceptLatin ?? [])].map(normalizeLatin).filter(Boolean);
  return accepted.some((form) => latinPhraseMatch(latinTyped, form));
}

function editDistance(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));
  for (let i = 0; i < rows; i++) dp[i]![0] = i;
  for (let j = 0; j < cols; j++) dp[0]![j] = j;
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i]![j] = Math.min(
        (dp[i - 1]![j] ?? 99) + 1,
        (dp[i]![j - 1] ?? 99) + 1,
        (dp[i - 1]![j - 1] ?? 99) + cost,
      );
    }
  }
  return dp[a.length]![b.length] ?? 99;
}

export function georgiaAnswerIsAlmost(typed: string, spec: GeorgiaAnswerSpec): boolean {
  if (georgiaAnswersMatch(typed, spec)) return false;
  const latinTyped = normalizeLatin(typed);
  if (latinTyped.length < 3) return false;
  const candidates = [spec.latin, ...(spec.acceptLatin ?? [])].map(normalizeLatin).filter(Boolean);
  return candidates.some((target) => {
    const distance = editDistance(latinTyped, target);
    return distance >= 1 && distance <= 2;
  });
}

export function englishGlossMatch(typed: string, answer: string): boolean {
  const given = normalizeLatin(typed);
  if (given.length < 2) return false;
  return answer
    .split("/")
    .map(normalizeLatin)
    .filter(Boolean)
    .some((part) => latinPhraseMatch(given, part));
}
