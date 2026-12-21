/**
 * Der Aufenthalt — ElevenLabs multilingual library voices.
 * Disjoint from French Séjour, Georgian, and La Estancia catalogs.
 */

export const AUFENTHALT_TTS_MODEL = "eleven_v3" as const;
export const AUFENTHALT_LANGUAGE_CODE = "de" as const;

export const AUFENTHALT_VOICE_CATALOG = {
  matilda: { voiceId: "XrExE9yKIg1WjnnlVkGX", name: "Matilda" },
  george: { voiceId: "JBFqnCBsd6RMkjVDRZzb", name: "George" },
  aria: { voiceId: "9BWtsMINqrJLrRacOk9x", name: "Aria" },
  callum: { voiceId: "N2lVS1w4EtoT3dr4eOWO", name: "Callum" },
  river: { voiceId: "SAz9YHcvj6GT2YYXdXww", name: "River" },
  liam: { voiceId: "TX3LPaxmHKxFdv7VOQHJ", name: "Liam" },
  chris: { voiceId: "iP95p4xoKVk53GoZ742B", name: "Chris" },
  will: { voiceId: "bIHbv24MWmeRgasZH58o", name: "Will" },
} as const;

export const AUFENTHALT_CHARACTER_VOICES: Record<string, string> = {
  keller: AUFENTHALT_VOICE_CATALOG.matilda.voiceId,
  otto: AUFENTHALT_VOICE_CATALOG.george.voiceId,
  helga: AUFENTHALT_VOICE_CATALOG.aria.voiceId,
  nico: AUFENTHALT_VOICE_CATALOG.callum.voiceId,
  lena: AUFENTHALT_VOICE_CATALOG.river.voiceId,
  max: AUFENTHALT_VOICE_CATALOG.liam.voiceId,
  heinz: AUFENTHALT_VOICE_CATALOG.chris.voiceId,
  greta: AUFENTHALT_VOICE_CATALOG.will.voiceId,
  anke: AUFENTHALT_VOICE_CATALOG.aria.voiceId,
  jakob: AUFENTHALT_VOICE_CATALOG.callum.voiceId,
};

export function aufenthaltVoiceIdFor(character: string): string {
  return AUFENTHALT_CHARACTER_VOICES[character] ?? AUFENTHALT_CHARACTER_VOICES.keller;
}
