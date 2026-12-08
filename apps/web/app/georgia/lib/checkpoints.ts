import { vocabBeforeDay, vocabForDay, type GeorgiaVocabItem } from "../content/vocab";
import { normalizeLatin } from "./answers";

/** Tourist checkpoint days (French weeklies 7/14/21/28 → Georgia ~3/7/10/14). */
export const CHECKPOINT_DAYS = [3, 7, 10, 14] as const;

export type CheckpointDay = (typeof CHECKPOINT_DAYS)[number];

export function isCheckpointDay(day: number): day is CheckpointDay {
  return (CHECKPOINT_DAYS as readonly number[]).includes(day);
}

export interface CheckpointItem {
  id: string;
  promptEn: string;
  expectLatin: string;
  acceptLatin: string[];
  ka: string;
  en: string;
}

function toItem(v: GeorgiaVocabItem): CheckpointItem {
  return {
    id: v.id,
    promptEn: `Type the latin for: ${v.en}`,
    expectLatin: v.latin,
    acceptLatin: [v.latin, ...(v.acceptLatin ?? [])],
    ka: v.ka,
    en: v.en,
  };
}

/** ~6 production checks from today + prior core vocab. */
export function buildCheckpoint(day: number): CheckpointItem[] {
  const today = vocabForDay(day).filter((v) => v.core);
  const prior = vocabBeforeDay(day);
  const pool = [...today, ...prior.filter((v) => !today.some((t) => t.id === v.id))];
  const pick: GeorgiaVocabItem[] = [];
  for (let i = 0; i < pool.length && pick.length < 6; i++) {
    const item = pool[(i * 3 + day) % pool.length]!;
    if (!pick.some((p) => p.id === item.id)) pick.push(item);
  }
  return pick.map(toItem);
}

export function checkCheckpointAnswer(item: CheckpointItem, given: string): boolean {
  const got = normalizeLatin(given);
  if (!got) return false;
  return item.acceptLatin.some((form) => normalizeLatin(form) === got);
}
