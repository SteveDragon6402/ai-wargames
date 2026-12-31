import { getGameSave, saveGameState } from "@/lib/db";
import { stayPack } from "./packs";
import { emptyStaySave, mergeStaySaves, parseStaySave } from "./save";
import type { StaySave, StayTrackId } from "./types";

export function firstPlaceId(track: StayTrackId): string {
  return stayPack(track).places[0]?.id ?? "cafe";
}

export async function loadStaySave(track: StayTrackId, userId?: string): Promise<StaySave> {
  const rec = await getGameSave(track, userId);
  return parseStaySave(rec.save, track) ?? emptyStaySave(track, firstPlaceId(track));
}

export async function persistStaySave(
  track: StayTrackId,
  save: StaySave,
  event: string,
  details: Record<string, unknown> | undefined,
  userId?: string,
): Promise<{ updatedAt: string }> {
  const existing = await loadStaySave(track, userId);
  const next = event.endsWith("_reset") ? save : mergeStaySaves(existing, save);
  return saveGameState(track, next, event, details, userId);
}
