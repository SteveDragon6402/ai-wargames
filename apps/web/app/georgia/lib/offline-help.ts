import { glossEnForLatin } from "../content/vocab";

export interface GeorgiaOfflineHelp {
  diagnosis: string;
  advice: string;
  phrasesToTry: { latin: string; en: string; ka?: string }[];
  npcPromptInjection?: string;
}

/** Tier soft-help latin: count 1 = none; 2 = short starter; ≥3 = usable lines. */
export function offlineHelp(allowedLatin: string[] = [], helpCount = 1): GeorgiaOfflineHelp {
  const count = helpCount > 0 ? Math.min(6, helpCount) : 1;
  const capped = allowedLatin.filter(Boolean).slice(0, 4);
  const withGloss = (latin: string) => ({
    latin,
    en: glossEnForLatin(latin) ?? "today's word",
  });

  const hasGoodbyeMix =
    allowedLatin.some((w) => /nakhvamdis|naxvamdis/i.test(w)) &&
    allowedLatin.some((w) => /gagimarjos/i.test(w));
  const goodbyeSoftNote = hasGoodbyeMix
    ? " Prefer nakhvamdis for goodbye — gagimarjos is the hello reply to gamarjoba."
    : "";

  if (count <= 1) {
    return {
      diagnosis: "Help is offline for a moment.",
      advice: `Try today's hello or thank-you meaning first — don't paste a full line yet.${goodbyeSoftNote}`,
      phrasesToTry: [],
      npcPromptInjection: hasGoodbyeMix
        ? "Guest asked for soft help. Prefer nakhvamdis goodbye; gagimarjos is hello-reply only. Slow down, offer a choice, accept short broken Georgian."
        : "Guest asked for soft help. Slow down, offer a choice, accept short broken Georgian.",
    };
  }

  if (count === 2) {
    const starter = capped[0] ? [withGloss(capped[0].split(/\s+/)[0] ?? capped[0])] : [];
    return {
      diagnosis: "Help is offline for a moment.",
      advice: `Stronger nudge: start with one short word from today, then add please/thanks.${goodbyeSoftNote}`,
      phrasesToTry: starter,
      npcPromptInjection: hasGoodbyeMix
        ? "Guest needs a stronger hint. Prefer nakhvamdis goodbye; gagimarjos is hello-reply. Offer a clear choice and accept fragments."
        : "Guest needs a stronger hint. Offer a clear choice and accept fragments.",
    };
  }

  const phrases = (capped.length ? capped : ["gamarjoba", "madloba"]).slice(0, 2).map(withGloss);
  return {
    diagnosis: "Help is offline for a moment.",
    advice: `Here are short usable lines from today — say one, then listen.${goodbyeSoftNote}`,
    phrasesToTry: phrases,
    npcPromptInjection: hasGoodbyeMix
      ? "Guest had repeated help. Prefer nakhvamdis goodbye; gagimarjos is hello-reply. Accept short latin and keep replies gentle."
      : "Guest had repeated help. Accept short latin and keep replies gentle.",
  };
}
