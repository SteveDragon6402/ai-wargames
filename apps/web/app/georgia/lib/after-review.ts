/** Where Review/Coach continue goes after a scene ends. */
export type GeorgiaAfterReview = "script" | "roleplayB" | "flashcards";

/** Pick destination after Roleplay ends (Séjour-style afterReview). */
export function afterReviewForSceneEnd(opts: {
  sceneIndex: number;
  sceneCount: number;
  hasScript: boolean;
}): GeorgiaAfterReview {
  const isLast = opts.sceneIndex + 1 >= opts.sceneCount;
  if (isLast) return "flashcards";
  if (opts.sceneIndex === 0 && opts.hasScript) return "script";
  return "roleplayB";
}

export function continueLabelForAfterReview(dest: GeorgiaAfterReview): string {
  if (dest === "script") return "Continue to signs";
  if (dest === "roleplayB") return "Continue to next conversation";
  return "Continue to flashcards";
}

/** Union review drill seeds so a second Review does not wipe the first. */
export function mergeReviewPhrases(
  prev: { latin: string; en: string; ka?: string }[],
  next: { latin: string; en: string; ka?: string }[],
): { latin: string; en: string; ka?: string }[] {
  const out = [...prev];
  for (const phrase of next) {
    const key = phrase.latin.trim().toLowerCase();
    if (!key) continue;
    if (out.some((p) => p.latin.trim().toLowerCase() === key)) continue;
    out.push(phrase);
  }
  return out;
}
