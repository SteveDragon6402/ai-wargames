/**
 * Georgia Tourist Mode — ElevenLabs voice registry.
 *
 * Rules:
 * - Native Georgian (language=ka / accent=ka-standard) library voices only.
 * - Do NOT reuse French Séjour voice IDs from `/api/sejour/voice`.
 * - TTS model must support Georgian: `eleven_v3` (+ `language_code: "ka"`).
 *   `eleven_multilingual_v2` does NOT support Georgian.
 *
 * Library note (2026-12-07): ElevenLabs Voice Library currently exposes five
 * Georgian-tagged professional voices; all are male / unmarked. NPCs below are
 * cast from that set so Listen/NPC lines keep a Georgian accent rather than
 * falling back to English default voices speaking Georgian.
 *
 * Source: ElevenLabs creative_list_voices languages=["ka"].
 */

export const GEORGIA_TTS_MODEL = "eleven_v3" as const;
export const GEORGIA_LANGUAGE_CODE = "ka" as const;

/** Catalog of chosen Georgian library voices (document IDs here). */
export const GEORGIA_VOICE_CATALOG = {
  giorgi: {
    voiceId: "Nv45676mL9ReG4hX7uGA",
    name: "Giorgi - Georgian & English Narrator",
    gender: "male",
    accent: "ka-standard / light Georgian accent in English",
    notes: "Top Georgian library voice; warm, calm; strong for lesson Listen + bilingual NPC English slips.",
  },
  luka_iveri: {
    voiceId: "92zC1TCpGMkJBJnVz5Mk",
    name: "Luka Iveri – Georgian Storyteller",
    gender: "male",
    accent: "ka-standard",
    notes: "Middle-aged, calm, clear native Georgian; taxi / shop warmth.",
  },
  levan: {
    voiceId: "rCGWvP23pRalhFaroDEW",
    name: "levan - calm and confident",
    gender: "male",
    accent: "ka-standard",
    notes: "Younger Georgian male; cabin crew / rental desk energy.",
  },
  luka_social: {
    voiceId: "NkleFxaKTmzKRWhuoRqb",
    name: "Luka - Social Media",
    gender: "male",
    accent: "ka-standard",
    notes: "Middle-aged Georgian male; hotel desk / lift attendant.",
  },
  georgie: {
    voiceId: "SzUJcRX7n0b8LvwkrFqC",
    name: "Georgie",
    gender: "unspecified",
    accent: "ka-standard",
    notes: "Georgian narration voice; café / restaurant / alternate NPC.",
  },
} as const;

export type GeorgiaVoiceKey = keyof typeof GEORGIA_VOICE_CATALOG;

/** Character keys used by `/api/georgia/voice` and `hear(character, …)`. */
export type GeorgiaHearCharacter =
  | "tutor"
  | "attendant"
  | "driver"
  | "desk"
  | "barista"
  | "shop"
  | "rental"
  | "lift"
  | "pharmacist"
  | "waiter";

/**
 * Map game characters → Georgian library voice IDs.
 * Intentionally disjoint from French Séjour VOICES map.
 */
export const GEORGIA_CHARACTER_VOICES: Record<GeorgiaHearCharacter, string> = {
  tutor: GEORGIA_VOICE_CATALOG.giorgi.voiceId,
  attendant: GEORGIA_VOICE_CATALOG.levan.voiceId,
  driver: GEORGIA_VOICE_CATALOG.luka_iveri.voiceId,
  desk: GEORGIA_VOICE_CATALOG.luka_social.voiceId,
  barista: GEORGIA_VOICE_CATALOG.georgie.voiceId,
  shop: GEORGIA_VOICE_CATALOG.luka_iveri.voiceId,
  rental: GEORGIA_VOICE_CATALOG.levan.voiceId,
  lift: GEORGIA_VOICE_CATALOG.luka_social.voiceId,
  pharmacist: GEORGIA_VOICE_CATALOG.giorgi.voiceId,
  waiter: GEORGIA_VOICE_CATALOG.georgie.voiceId,
};

export function georgiaVoiceIdFor(character: string): string {
  if (character in GEORGIA_CHARACTER_VOICES) {
    return GEORGIA_CHARACTER_VOICES[character as GeorgiaHearCharacter];
  }
  return GEORGIA_CHARACTER_VOICES.tutor;
}
