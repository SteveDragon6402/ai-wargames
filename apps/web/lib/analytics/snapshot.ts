import type { AnalyticsEvent, AnalyticsTrackId, ConversationTurn } from "./types";

function asTurns(raw: unknown): ConversationTurn[] {
  if (!Array.isArray(raw)) return [];
  const turns: ConversationTurn[] = [];
  for (const row of raw.slice(-40)) {
    if (!row || typeof row !== "object") continue;
    const item = row as { who?: unknown; text?: unknown; role?: unknown };
    const who = typeof item.who === "string" ? item.who : typeof item.role === "string" ? item.role : "";
    const text = typeof item.text === "string" ? item.text.trim() : "";
    if (!who || !text) continue;
    turns.push({ who, text: text.slice(0, 400) });
  }
  return turns;
}

/** Duck-type in-progress conversation on stay / Georgia / Die Querschrift saves. */
export function inProgressSnapshot(
  track: AnalyticsTrackId,
  save: unknown,
  at: string,
): AnalyticsEvent | null {
  if (!save || typeof save !== "object") return null;
  const value = save as {
    inProgress?: { history?: unknown; placeId?: unknown; personId?: unknown; phase?: unknown };
  };
  const history = asTurns(value.inProgress?.history);
  if (history.length < 2) return null;
  const scene =
    (typeof value.inProgress?.placeId === "string" && value.inProgress.placeId) ||
    (typeof value.inProgress?.personId === "string" && value.inProgress.personId) ||
    (typeof value.inProgress?.phase === "string" && value.inProgress.phase) ||
    "scene";
  const last = history[history.length - 1];
  return {
    id: `snap_${Date.parse(at) || Date.now()}`,
    at,
    kind: "conversation",
    track,
    scene,
    npc: scene,
    details: {
      turns: history,
      lastText: last?.text,
      source: "in_progress",
    },
  };
}

export function snapshotDuplicatesLast(existing: AnalyticsEvent[] | undefined, next: AnalyticsEvent): boolean {
  if (!existing?.length) return false;
  for (let i = existing.length - 1; i >= 0; i -= 1) {
    const row = existing[i];
    if (row.kind !== "conversation" || row.track !== next.track) continue;
    return row.details?.lastText === next.details?.lastText && row.scene === next.scene;
  }
  return false;
}
