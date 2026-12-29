import { looksGerman } from "@/app/aufenthalt/lib/german";
import { looksSpanish } from "@/app/espanol/lib/spanish";
import type { StayPack } from "./types";

const GERMAN_IN_SPANISH = /\b(bitte|danke|guten|morgen|abend|br[oö]tchen|b[äa]ckerei|entschuldigung|ich\s+möchte|nicht\s+genug)\b/i;
const SPANISH_IN_GERMAN = /\b(hola|gracias|vale|tapas|gazpacho|jam[oó]n|tostada|usted|buenos\s+d[ií]as|por\s+favor)\b/i;

export function guardStayNpcLine(pack: StayPack, line: string): { line: string; ok: boolean } {
  let text = line.trim();
  if (!text) return { line: text, ok: false };

  if (pack.id === "espanol") {
    text = text.replace(/\bJa\b/g, "Ya").replace(/\bja\b/g, "ya");
    if (GERMAN_IN_SPANISH.test(text)) return { line: text, ok: false };
    if (looksGerman(text) && !looksSpanish(text)) return { line: text, ok: false };
    return { line: text, ok: looksSpanish(text) };
  }

  if (SPANISH_IN_GERMAN.test(text)) return { line: text, ok: false };
  if (looksSpanish(text) && !looksGerman(text)) return { line: text, ok: false };
  return { line: text, ok: looksGerman(text) };
}

export function npcRetryHint(pack: StayPack): string {
  if (pack.id === "espanol") {
    return "Reject: that mixed in German or English. Speak again in only everyday Andalusian Spanish. Affirmation is sí, vale, or ya — never German Ja. No bitte, danke, Guten Morgen, Brötchen.";
  }
  return "Reject: that mixed in Spanish or English. Speak again in only Standarddeutsch (Rhine-village German). Affirmation is ja — never vale or hola. No tapas, gazpacho, jamón.";
}
