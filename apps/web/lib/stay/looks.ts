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
]);

export function looksTargetLanguage(text: string, stems: readonly string[]): boolean {
  const tokens = normalizeLatinAnswer(text)
    .split(" ")
    .filter((word) => word.length > 0);
  if (tokens.length === 0) return false;
  const stemSet = new Set(stems.map((s) => normalizeLatinAnswer(s)).filter(Boolean));
  let hits = 0;
  let english = 0;
  for (const token of tokens) {
    if (stemSet.has(token)) hits += 1;
    if (COMMON_ENGLISH.has(token)) english += 1;
  }
  if (hits >= 1 && hits >= english) return true;
  if (tokens.length === 1 && hits === 1) return true;
  return hits >= 2;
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
