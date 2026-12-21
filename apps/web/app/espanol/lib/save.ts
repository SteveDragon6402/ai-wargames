import { emptyStaySave, parseStaySave, ESPANOL_SAVE_KEY } from "@/lib/stay/save";

export const SAVE_KEY = ESPANOL_SAVE_KEY;
export function emptyEspanolSave() {
  return emptyStaySave("espanol", "cafe");
}
export function parseEspanolSave(raw: unknown) {
  return parseStaySave(raw, "espanol");
}
