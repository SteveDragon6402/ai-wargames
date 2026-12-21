/**
 * La Estancia — ElevenLabs multilingual library voices.
 * Disjoint from French Séjour and Georgian catalogs.
 */

export const ESPANOL_TTS_MODEL = "eleven_v3" as const;
export const ESPANOL_LANGUAGE_CODE = "es" as const;

export const ESPANOL_VOICE_CATALOG = {
  alice: { voiceId: "Xb7hH8MSUJpSbSDYk0k2", name: "Alice" },
  charlotte: { voiceId: "XB0fDUnXU5powFXDhCwa", name: "Charlotte" },
  daniel: { voiceId: "onwK4e9ZLuTAKqWW03F9", name: "Daniel" },
  charlie: { voiceId: "IKne3meq5aSn9XLyUdCD", name: "Charlie" },
  sarah: { voiceId: "EXAVITQu4vr4xnSDxMaL", name: "Sarah" },
  brian: { voiceId: "nPczCjzI2devNBz1zQrb", name: "Brian" },
  lily: { voiceId: "pFZP5JQG7iQjIQuC4Bku", name: "Lily" },
  jessica: { voiceId: "cgSgspJ2msm6clMCkdW9", name: "Jessica" },
} as const;

export const ESPANOL_CHARACTER_VOICES: Record<string, string> = {
  carmen: ESPANOL_VOICE_CATALOG.alice.voiceId,
  pepa: ESPANOL_VOICE_CATALOG.charlotte.voiceId,
  tomas: ESPANOL_VOICE_CATALOG.daniel.voiceId,
  diego: ESPANOL_VOICE_CATALOG.charlie.voiceId,
  lucia: ESPANOL_VOICE_CATALOG.sarah.voiceId,
  rafa: ESPANOL_VOICE_CATALOG.brian.voiceId,
  pilar: ESPANOL_VOICE_CATALOG.lily.voiceId,
  elena: ESPANOL_VOICE_CATALOG.jessica.voiceId,
  ines: ESPANOL_VOICE_CATALOG.jessica.voiceId,
  jorge: ESPANOL_VOICE_CATALOG.charlie.voiceId,
};

export function espanolVoiceIdFor(character: string): string {
  return ESPANOL_CHARACTER_VOICES[character] ?? ESPANOL_CHARACTER_VOICES.carmen;
}
