/**
 * Handed-object tray helpers (T3).
 * NPC "gives" the learner something → persistent On your table panel (not pointing).
 */

import { GEORGIA_OBJECTS, georgiaObjectById, type GeorgiaPointObject } from "../content/objects";
import { normalizeLatin } from "./answers";

/** Roles that can physically hand drinks/food/items. */
const HANDING_ROLES = new Set([
  "cabin_crew",
  "meal_crew",
  "cafe_server",
  "waiter",
  "hotel_desk",
  "shopkeeper",
  "rental_clerk",
  "pharmacist",
]);

export function canRoleHandObjects(role: string | undefined): boolean {
  return Boolean(role && HANDING_ROLES.has(role));
}

/** Accept only known GEORGIA_OBJECTS ids (optionally restricted to a scene list). */
export function sanitizeHandedObjectId(
  raw: unknown,
  allowIds?: readonly string[],
): string | undefined {
  if (typeof raw !== "string") return undefined;
  const id = raw.trim().slice(0, 40);
  if (!id || !GEORGIA_OBJECTS[id]) return undefined;
  if (allowIds && allowIds.length > 0 && !allowIds.includes(id)) return undefined;
  return id;
}

export function sanitizeHandedObjectIds(
  raw: unknown,
  allowIds?: readonly string[],
): string[] {
  const list = Array.isArray(raw) ? raw : typeof raw === "string" ? [raw] : [];
  const out: string[] = [];
  for (const item of list) {
    const id = sanitizeHandedObjectId(item, allowIds);
    if (id && !out.includes(id)) out.push(id);
  }
  return out;
}

/**
 * If the guest clearly asked for / pointed at a handable object and the model
 * forgot hand_object, credit the hand-off for serving roles so Day 1 demos.
 */
export function inferHandedFromRequest(opts: {
  role?: string;
  said?: string;
  pointedId?: string;
  sceneObjectIds?: readonly string[];
  alreadyHanded?: readonly string[];
}): string[] {
  if (!canRoleHandObjects(opts.role)) return [];
  const pool = opts.sceneObjectIds?.length
    ? opts.sceneObjectIds
    : Object.keys(GEORGIA_OBJECTS);
  const already = new Set(opts.alreadyHanded ?? []);
  const hits: string[] = [];

  const pointed = sanitizeHandedObjectId(opts.pointedId, pool);
  if (pointed && !already.has(pointed)) hits.push(pointed);

  const said = normalizeLatin(opts.said ?? "");
  if (said) {
    for (const id of pool) {
      if (already.has(id) || hits.includes(id)) continue;
      const obj = georgiaObjectById(id);
      if (!obj) continue;
      const cue = normalizeLatin(obj.latin);
      if (!cue || cue.length < 3) continue;
      if (said === cue || said.includes(cue) || cue.includes(said)) hits.push(id);
    }
  }

  return hits;
}

export function handedObjectsFromIds(ids: readonly string[]): GeorgiaPointObject[] {
  return ids
    .map((id) => georgiaObjectById(id))
    .filter((item): item is GeorgiaPointObject => Boolean(item));
}
