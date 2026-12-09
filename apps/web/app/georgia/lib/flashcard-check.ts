/**
 * Flashcard Check state machine (T1).
 * Phonetic/alias accepts via georgiaAnswersMatch (acceptLatin).
 * Non-blank wrong: 3 strikes → reveal. Blank: warn once → reveal on 2nd blank.
 */

import {
  englishGlossMatch,
  georgiaAnswerIsAlmost,
  georgiaAnswersMatch,
  type GeorgiaAnswerSpec,
} from "./answers";

export type FlashcardCheckVerdict = "yes" | "almost" | "retry" | "retry2" | "blank" | "no";

export interface FlashcardCheckCard {
  direction: "from" | "to";
  latin: string;
  ka: string;
  en: string;
  acceptLatin?: string[];
}

export interface FlashcardCheckInput {
  typed: string;
  card: FlashcardCheckCard;
  /** Non-blank wrong Checks so far on this card. */
  misses: number;
  /** Blank Checks so far on this card. */
  blankMisses: number;
}

export interface FlashcardCheckResult {
  verdict: FlashcardCheckVerdict;
  misses: number;
  blankMisses: number;
  locked: boolean;
  /** User-facing feedback line (reveal copy is composed by the UI with ka). */
  feedback: string;
  playYes: boolean;
}

const COPY = {
  yesFrom: (en: string) => `Yes. ${en}`,
  yesTo: (latin: string, ka: string) => `Yes. ${latin} · ${ka}`,
  almost: "Almost — one letter is off. Try again.",
  retry1: "Not quite — try again.",
  retry2: "Still not it — try one more time.",
  blank: "Your answer is blank — try again.",
  revealFrom: (en: string) => `Meaning: ${en}. The line is ${en}.`,
  revealTo: (en: string, latin: string) => `Meaning: ${en}. The line is ${latin}.`,
} as const;

function isCorrect(typed: string, card: FlashcardCheckCard): boolean {
  if (card.direction === "from") return englishGlossMatch(typed, card.en);
  const spec: GeorgiaAnswerSpec = {
    latin: card.latin,
    ka: card.ka,
    acceptLatin: card.acceptLatin,
  };
  return georgiaAnswersMatch(typed, spec);
}

function isAlmost(typed: string, card: FlashcardCheckCard): boolean {
  if (card.direction !== "to") return false;
  return georgiaAnswerIsAlmost(typed, {
    latin: card.latin,
    acceptLatin: card.acceptLatin,
  });
}

function revealFeedback(card: FlashcardCheckCard): string {
  return card.direction === "from"
    ? COPY.revealFrom(card.en)
    : COPY.revealTo(card.en, card.latin);
}

/** Evaluate one Check press. Pure — GeorgiaPractice owns React state. */
export function evaluateFlashcardCheck(input: FlashcardCheckInput): FlashcardCheckResult {
  const { typed, card, misses, blankMisses } = input;
  const trimmed = typed.trim();

  if (!trimmed) {
    const nextBlank = blankMisses + 1;
    if (nextBlank < 2) {
      return {
        verdict: "blank",
        misses,
        blankMisses: nextBlank,
        locked: false,
        feedback: COPY.blank,
        playYes: false,
      };
    }
    return {
      verdict: "no",
      misses,
      blankMisses: nextBlank,
      locked: true,
      feedback: revealFeedback(card),
      playYes: false,
    };
  }

  if (isCorrect(typed, card)) {
    return {
      verdict: "yes",
      misses,
      blankMisses,
      locked: true,
      feedback:
        card.direction === "from" ? COPY.yesFrom(card.en) : COPY.yesTo(card.latin, card.ka),
      playYes: true,
    };
  }

  const nextMisses = misses + 1;

  if (nextMisses >= 3) {
    return {
      verdict: "no",
      misses: nextMisses,
      blankMisses,
      locked: true,
      feedback: revealFeedback(card),
      playYes: false,
    };
  }

  if (isAlmost(typed, card)) {
    return {
      verdict: "almost",
      misses: nextMisses,
      blankMisses,
      locked: false,
      feedback: COPY.almost,
      playYes: false,
    };
  }

  if (nextMisses === 1) {
    return {
      verdict: "retry",
      misses: nextMisses,
      blankMisses,
      locked: false,
      feedback: COPY.retry1,
      playYes: false,
    };
  }

  return {
    verdict: "retry2",
    misses: nextMisses,
    blankMisses,
    locked: false,
    feedback: COPY.retry2,
    playYes: false,
  };
}
