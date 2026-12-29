import { normalizeLatinAnswer } from "./answers";

const COMMON_ENGLISH = new Set([
  "the",
  "a",
  "an",
  "i",
  "you",
  "we",
  "they",
  "he",
  "she",
  "it",
  "is",
  "are",
  "am",
  "was",
  "were",
  "have",
  "has",
  "had",
  "do",
  "does",
  "did",
  "not",
  "and",
  "or",
  "but",
  "please",
  "hello",
  "hi",
  "thanks",
  "thank",
  "yes",
  "no",
  "want",
  "would",
  "like",
  "this",
  "that",
  "what",
  "where",
  "how",
  "much",
  "can",
  "could",
  "my",
  "me",
  "to",
  "of",
  "in",
  "for",
  "with",
  "on",
  "remember",
  "match",
  "coffee",
  "good",
  "morning",
]);

/** Fused preposition+article forms that should count as the target language, not English. */
const CONTRACTIONS = new Set([
  "del",
  "al",
  "dela",
  "zum",
  "zur",
  "im",
  "am",
  "vom",
  "beim",
  "ins",
  "ans",
  "aufs",
  "durchs",
  "fuers",
  "furs",
  "ums",
  "vors",
  "hinterm",
]);

function isTargetToken(token: string, stemSet: Set<string>): boolean {
  if (stemSet.has(token) || CONTRACTIONS.has(token)) return true;
  const parts = token.split(/[-']/);
  if (parts.length > 1 && parts.every((part) => part.length > 0 && (stemSet.has(part) || CONTRACTIONS.has(part)))) {
    return true;
  }
  return false;
}

export function looksTargetLanguage(text: string, stems: readonly string[]): boolean {
  const tokens = normalizeLatinAnswer(text)
    .split(" ")
    .filter((word) => word.length > 0);
  if (tokens.length === 0) return false;
  const stemSet = new Set(stems.map((s) => normalizeLatinAnswer(s)).filter(Boolean));
  let distinctive = 0;
  let overlap = 0;
  let englishOnly = 0;
  for (const token of tokens) {
    const target = isTargetToken(token, stemSet);
    const english = COMMON_ENGLISH.has(token);
    if (target && english) overlap += 1;
    else if (target) distinctive += 1;
    else if (english) englishOnly += 1;
  }
  if (distinctive === 0 && englishOnly > 0) return false;
  if (distinctive >= 1 && distinctive >= englishOnly) return true;
  if (tokens.length === 1 && (distinctive === 1 || (overlap === 1 && englishOnly === 0))) return true;
  if (distinctive + overlap >= 2 && distinctive + overlap > englishOnly) return true;
  return distinctive >= 2;
}

export function isTargetUtterance(text: string, stems: readonly string[]): boolean {
  const line = text.trim();
  if (line.length < 2) return false;
  return looksTargetLanguage(line, stems);
}

/** TTS text: ignore language codes / voice tags the model sometimes puts in `audio`. */
export function staySpokenAudio(line: string, audio: string | undefined, stems: readonly string[]): string {
  const candidate = (audio ?? "").trim();
  if (!candidate) return line;
  if (candidate.length <= 12 && candidate.length < Math.max(8, Math.floor(line.length * 0.4))) return line;
  if (!looksTargetLanguage(candidate, stems)) return line;
  return candidate;
}
