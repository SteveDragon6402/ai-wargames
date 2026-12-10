/**
 * Tourist Mkhedruli letter → latin phonetic cues.
 * One letter ≈ one sound; cues match chat romanization (qava, tsqali, ghvino).
 * Not a full alphabet course — used to break day's script words into phonemes.
 */

export interface MkhedruliPhoneme {
  /** Single Mkhedruli letter (or space). */
  ka: string;
  /** Latin cue under the tile (tourist-friendly). */
  cue: string;
  /** Text sent to Georgian TTS (usually the letter itself). */
  tts: string;
  /** True for whitespace / punctuation — not clickable. */
  spacer?: boolean;
}

/** Core Mkhedruli letters that appear in tourist signs. */
const LETTER_CUES: Record<string, string> = {
  ა: "a",
  ბ: "b",
  გ: "g",
  დ: "d",
  ე: "e",
  ვ: "v",
  ზ: "z",
  თ: "t",
  ი: "i",
  კ: "k'",
  ლ: "l",
  მ: "m",
  ნ: "n",
  ო: "o",
  პ: "p'",
  ჟ: "zh",
  რ: "r",
  ს: "s",
  ტ: "t'",
  უ: "u",
  ფ: "p",
  ქ: "k",
  ღ: "gh",
  ყ: "q/k",
  შ: "sh",
  ჩ: "ch",
  ც: "ts",
  ძ: "dz",
  წ: "ts'",
  ჭ: "ch'",
  ხ: "kh",
  ჯ: "j",
  ჰ: "h",
};

/** Mid-dot join for latin spell-out lines (q/k · a · v · a). */
export function formatPhonemeCues(phonemes: MkhedruliPhoneme[]): string {
  return phonemes
    .filter((p) => !p.spacer)
    .map((p) => p.cue)
    .join(" · ");
}

/**
 * Split a Mkhedruli string into phoneme tiles.
 * Spaces become spacers; unknown chars keep a fallback cue.
 */
export function breakMkhedruli(ka: string): MkhedruliPhoneme[] {
  const out: MkhedruliPhoneme[] = [];
  for (const ch of [...ka.trim()]) {
    if (/\s/.test(ch)) {
      out.push({ ka: ch, cue: "", tts: "", spacer: true });
      continue;
    }
    if (/[·•.,;:!?/\-–—()]/.test(ch)) {
      out.push({ ka: ch, cue: "", tts: "", spacer: true });
      continue;
    }
    const cue = LETTER_CUES[ch] ?? "?";
    out.push({ ka: ch, cue, tts: ch });
  }
  return out;
}

/** Unique letters (in order of first appearance) for a set of words. */
export function uniqueLettersFrom(words: string[]): MkhedruliPhoneme[] {
  const seen = new Set<string>();
  const out: MkhedruliPhoneme[] = [];
  for (const word of words) {
    for (const p of breakMkhedruli(word)) {
      if (p.spacer || seen.has(p.ka)) continue;
      seen.add(p.ka);
      out.push(p);
    }
  }
  return out;
}

export function cueForLetter(ka: string): string {
  return LETTER_CUES[ka] ?? "?";
}
