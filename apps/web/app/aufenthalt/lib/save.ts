import { emptyStaySave, parseStaySave, AUFENTHALT_SAVE_KEY } from "@/lib/stay/save";

export const SAVE_KEY = AUFENTHALT_SAVE_KEY;
export function emptyAufenthaltSave() {
  return emptyStaySave("aufenthalt", "baeckerei");
}
export function parseAufenthaltSave(raw: unknown) {
  return parseStaySave(raw, "aufenthalt");
}
