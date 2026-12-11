/** Kalle — typed German pet/command table. Zero mystery flags. */

export interface DogReact {
  emote: string;
  lineDe: string;
  bondDelta: number;
}

const REACTS: { test: RegExp; react: DogReact }[] = [
  { test: /\bkomm\b/i, react: { emote: "wag", lineDe: "Kalle trippelt herbei und schnüffelt an deinen Schuhen.", bondDelta: 1 } },
  { test: /\bplatz\b/i, react: { emote: "sit", lineDe: "Kalle lässt sich schwerfällig nieder. Brav.", bondDelta: 1 } },
  { test: /\bsitz\b/i, react: { emote: "sit", lineDe: "Kalle setzt sich — halbwegs.", bondDelta: 1 } },
  { test: /braver?\s+hund|guter\s+junge|süß/i, react: { emote: "happy", lineDe: "Schwanzwedeln. Tom ruft aus der Layout-Bucht: „Nicht zu viel Käse!“", bondDelta: 2 } },
  { test: /\bfass\b|\bjagd/i, react: { emote: "confused", lineDe: "Kalle schaut dich an, als wärst du der Praktikant.", bondDelta: 0 } },
  { test: /\bfutter|leckerli|käse|wurst/i, react: { emote: "hope", lineDe: "Kalle starrt die Teeküche an. Hoffnung stirbt zuletzt.", bondDelta: 1 } },
  { test: /\bbleib\b/i, react: { emote: "wait", lineDe: "Kalle wartet. Eine ganze Sekunde lang.", bondDelta: 1 } },
  { test: /\baus\b/i, react: { emote: "drop", lineDe: "Kalle lässt den Tennisball fallen. Nass.", bondDelta: 1 } },
];

const FALLBACK: DogReact = {
  emote: "tilt",
  lineDe: "Kalle neigt den Kopf. Probier’s mit „Komm.“ oder „Wer ist ein braver Hund?“",
  bondDelta: 0,
};

export function reactToDogCommand(text: string): DogReact {
  const trimmed = text.trim();
  if (!trimmed) return FALLBACK;
  for (const row of REACTS) {
    if (row.test.test(trimmed)) return row.react;
  }
  return FALLBACK;
}
