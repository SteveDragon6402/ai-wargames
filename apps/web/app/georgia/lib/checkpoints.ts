import { vocabById, vocabBeforeDay, vocabForDay, type GeorgiaVocabItem } from "../content/vocab";
import { normalizeLatin } from "./answers";

/**
 * Tourist checkpoint calendar days.
 * Labels CP3 / CP7 / CP10 / CP14 ↔ calendar D3 / D8 / D13 / D18.
 */
export const CHECKPOINT_DAYS = [3, 8, 13, 18] as const;

export type CheckpointDay = (typeof CHECKPOINT_DAYS)[number];

export function isCheckpointDay(day: number): day is CheckpointDay {
  return (CHECKPOINT_DAYS as readonly number[]).includes(day);
}

/** Legacy label for a calendar checkpoint day. */
export function checkpointLabel(day: number): string {
  const map: Record<number, string> = { 3: "CP3", 8: "CP7", 13: "CP10", 18: "CP14" };
  return map[day] ?? `CP${day}`;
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
 * ~6 production checks — ≥40% older-core; locked probes per restructure.
 */
export function buildCheckpoint(day: number): CheckpointItem[] {
  // CP3 @ calendar D3
  if (day === 3) {
    return itemsFromIds(
      ["gamarjoba", "madloba", "tsqali", "taksi", "sastumro", "gasaghebi", "gaacheret", "wifi"],
      3,
    );
  }
  // CP7 @ calendar D8 — pay taught on D5, reinforced here
  if (day === 8) {
    return itemsFromIds(
      [
        "erti_qava_d5",
        "gasaghebi",
        "angarishi",
        "nela",
        "baratit_sheidzleba",
        "ar_mesmis",
        "javshani_makvs",
        "madloba",
      ],
      8,
    );
  }
  // CP10 @ calendar D13 (rental) — repair mandatory
  if (day === 13) {
    return itemsFromIds(
      [
        "angarishi",
        "ar_mesmis",
        "nela",
        "sad_aris",
        "tualeti",
        "gudauri",
        "ori_komplekti",
        "sabagiro",
      ],
      13,
    );
  }
  // CP14 @ calendar D18 — pharmacy + dinner/bill + checkout/nakhvamdis mandatory
  if (day === 18) {
    return itemsFromIds(
      ["aptiaki", "tsqali_med", "angarishi", "khachapuri", "check_out", "nakhvamdis", "ar_mesmis"],
      18,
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
