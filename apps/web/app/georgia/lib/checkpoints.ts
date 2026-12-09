import { vocabById, vocabBeforeDay, vocabForDay, type GeorgiaVocabItem } from "../content/vocab";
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

/** Prefer specific ids; fall back to day cores when missing. */
function itemsFromIds(ids: string[], fallbackDay: number): CheckpointItem[] {
  const items: CheckpointItem[] = [];
  for (const id of ids) {
    const v = vocabById(id);
    if (v && !items.some((p) => p.id === v.id)) items.push(toItem(v));
  }
  if (items.length >= 6) return items.slice(0, 6);
  const filler = vocabForDay(fallbackDay).filter((v) => v.core);
  for (const v of filler) {
    if (items.length >= 6) break;
    if (!items.some((p) => p.id === v.id)) items.push(toItem(v));
  }
  return items.slice(0, 6);
}

/**
 * ~6 production checks.
 * CP3: polite + drink pack + taxi/hotel · later CPs filled in curriculum packages.
 */
export function buildCheckpoint(day: number): CheckpointItem[] {
  if (day === 3) {
    return itemsFromIds(
      ["gamarjoba", "madloba", "tsqali", "qava", "taksi", "sastumro", "gaacheret", "ki"],
      3,
    );
  }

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
