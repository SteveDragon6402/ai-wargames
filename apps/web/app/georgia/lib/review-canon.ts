/**
 * Keep Review / flashcard latin inside the tourist curriculum.
 * The LLM sometimes invents polite forms (gtxovt, gmadlobt, inglisurad laparakobt)
 * that contradict the taught chunks.
 */

import { normalizeLatin } from "./answers";

/** Strip Mkhedruli and other non-latin junk from a "latin" field. */
export function sanitizeTouristLatin(raw: string): string {
  return String(raw ?? "")
    .replace(/[\u10A0-\u10FF]+/g, "")
    .replace(/[’']/g, "'")
    .replace(/\s+/g, " ")
    .replace(/,\s*,/g, ",")
    .trim();
}

function latinFromEnglishHint(en: string): string | undefined {
  const hint = en.toLowerCase();
  if (/\byes\b/.test(hint) && /thank/.test(hint)) return "ki, madloba";
  if (/thank you very/.test(hint)) return "madloba";
  if (/thank/.test(hint)) return "madloba";
  if (/bill/.test(hint) && /please/.test(hint)) return "angarishi, tu sheidzleba";
  if (/\bbill\b/.test(hint)) return "angarishi";
  if (/speak english|do you speak/.test(hint)) return "inglisuri itsit";
  if (/english/.test(hint) && /speak|do you/.test(hint)) return "inglisuri itsit";
  return undefined;
}

/** Map known non-curriculum inventions → taught tourist chunks. */
export function canonicalizeTouristLatin(raw: string, en?: string): string {
  const hadMkhedruli = /[\u10A0-\u10FF]/.test(raw);
  let text = sanitizeTouristLatin(raw);

  // Mixed-script LLM garble (e.g. ki, gმადloba) — prefer English meaning.
  if (hadMkhedruli && en) {
    const fromEn = latinFromEnglishHint(en);
    if (fromEn) return fromEn;
  }

  if (!text) {
    return en ? latinFromEnglishHint(en) ?? "" : "";
  }

  text = text.replace(/\binglisurad\s+laparakobt\??/gi, "inglisuri itsit");
  text = text.replace(/\binglisurad\b/gi, "inglisuri");
  text = text.replace(/\blaparakobt\??/gi, "");
  text = text.replace(/\bgtxovt\b/gi, "tu sheidzleba");
  text = text.replace(/\bgmadlobt\b/gi, "madloba");
  text = text.replace(/\bgmadloba\b/gi, "madloba");
  // Recover "ki, g…loba" after Mkhedruli strip left "ki, globa"
  text = text.replace(/\bki,?\s*g\s*loba\b/gi, "ki, madloba");
  text = text.replace(/\s+/g, " ").replace(/\s+,/g, ",").trim();
  text = text.replace(/\s+\?/g, "?").replace(/\?{2,}/g, "?").trim();

  if (en && (/^g?loba$/i.test(text) || /^ki,?\s*g?loba$/i.test(text))) {
    return latinFromEnglishHint(en) ?? text;
  }
  return text;
}

/** Extra accept forms so Review-seeded cards stay friend-fair. */
export function acceptLatinForTouristLine(latin: string): string[] {
  const base = canonicalizeTouristLatin(latin);
  const n = normalizeLatin(base);
  const out = new Set<string>();
  if (base) out.add(base);
  if (n) out.add(n);

  if (/\bangarishi\b/.test(n)) {
    out.add("angarishi");
    out.add("angarishi tu sheidzleba");
    out.add("angarishi, tu sheidzleba");
    out.add("angarishi gtxovt");
    out.add("angarishi, gtxovt");
  }
  if (/\bmadloba\b|\bgmadlobt\b|\bgmadloba\b/.test(n) || /\bmadloba\b/.test(base)) {
    out.add("madloba");
    out.add("madlobt");
    out.add("gmadlobt");
    out.add("gmadloba");
    out.add("ki madloba");
    out.add("ki, madloba");
    out.add("ki gmadlobt");
    out.add("ki, gmadlobt");
  }
  if (/\binglisuri\b/.test(n)) {
    out.add("inglisuri itsit");
    out.add("inglisuri itsit?");
    out.add("inglisuri");
  }

  return [...out].filter(Boolean);
}

export function sameTouristLatin(a: string, b: string): boolean {
  return normalizeLatin(canonicalizeTouristLatin(a)) === normalizeLatin(canonicalizeTouristLatin(b));
}

/** Drop practice drills that "correct" a line the student already said in curriculum form. */
export function canonicalizePracticeItem(item: {
  topic?: string;
  said: string;
  correct: string;
}): { topic: string; said: string; correct: string } | null {
  const said = sanitizeTouristLatin(item.said);
  const correct = canonicalizeTouristLatin(item.correct);
  if (!correct) return null;
  // Already on the taught form — no drill needed.
  if (said && sameTouristLatin(said, correct)) return null;
  // Invented "upgrade" when they used the taught chunk already (e.g. itsit → laparakobt).
  if (said && sameTouristLatin(said, canonicalizeTouristLatin(said)) && sameTouristLatin(said, correct)) {
    return null;
  }
  return {
    topic: (item.topic ?? "").slice(0, 60),
    said: said.slice(0, 200),
    correct: correct.slice(0, 200),
  };
}

export function canonicalizePhrase(p: {
  latin: string;
  en: string;
  ka?: string;
}): { latin: string; en: string; ka: string; acceptLatin: string[] } {
  const en = String(p.en ?? "").slice(0, 120);
  const latin = canonicalizeTouristLatin(p.latin, en);
  return {
    latin: latin.slice(0, 80),
    en,
    ka: typeof p.ka === "string" ? p.ka.slice(0, 80) : "",
    acceptLatin: acceptLatinForTouristLine(latin),
  };
}
