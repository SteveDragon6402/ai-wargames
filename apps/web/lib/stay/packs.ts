import { AUFENTHALT_EXAM } from "@/app/aufenthalt/content/exam";
import { AUFENTHALT_GRAMMAR } from "@/app/aufenthalt/content/grammar";
import { AUFENTHALT_PEOPLE } from "@/app/aufenthalt/content/people";
import { AUFENTHALT_PLACES } from "@/app/aufenthalt/content/places";
import { AUFENTHALT_PLAN } from "@/app/aufenthalt/content/plan";
import { AUFENTHALT_VOCAB } from "@/app/aufenthalt/content/vocab";
import { GERMAN_STEMS } from "@/app/aufenthalt/lib/german";
import { AUFENTHALT_CHARACTER_VOICES, AUFENTHALT_TTS_MODEL } from "@/app/aufenthalt/lib/voices";
import { ESPANOL_EXAM } from "@/app/espanol/content/exam";
import { ESPANOL_GRAMMAR } from "@/app/espanol/content/grammar";
import { ESPANOL_PEOPLE } from "@/app/espanol/content/people";
import { ESPANOL_PLACES } from "@/app/espanol/content/places";
import { ESPANOL_PLAN } from "@/app/espanol/content/plan";
import { ESPANOL_VOCAB } from "@/app/espanol/content/vocab";
import { SPANISH_STEMS } from "@/app/espanol/lib/spanish";
import { ESPANOL_CHARACTER_VOICES, ESPANOL_TTS_MODEL } from "@/app/espanol/lib/voices";
import { AUFENTHALT_SAVE_KEY, ESPANOL_SAVE_KEY } from "./save";
import type { StayPack, StayTrackId } from "./types";

const ESPANOL_PACK: StayPack = {
  id: "espanol",
  saveKey: ESPANOL_SAVE_KEY,
  label: "La Estancia",
  language: "Spanish",
  languageCode: "es",
  town: "Carmona",
  hostId: "carmen",
  href: "/espanol",
  villageHref: "/espanol/village",
  grammarHref: "/espanol/grammar",
  vocabHref: "/espanol/vocab",
  examHref: "/espanol/exam",
  muteEnv: "NEXT_PUBLIC_ESPANOL_VOICE_MUTE",
  ttsModel: ESPANOL_TTS_MODEL,
  people: ESPANOL_PEOPLE,
  places: ESPANOL_PLACES,
  grammar: ESPANOL_GRAMMAR,
  vocab: ESPANOL_VOCAB,
  exam: ESPANOL_EXAM,
  plan: ESPANOL_PLAN,
  stems: SPANISH_STEMS,
  voices: ESPANOL_CHARACTER_VOICES,
  chrome: {
    loading: "Morning in Carmona…",
    startDay: "Start the day",
    continueDay: "Back to the day",
    morningLine: "Breakfast with Doña Carmen",
    grammarCta: "Morning lesson",
    villageCta: "Out to the town",
    vocabCta: "Evening cards",
    examCta: "Sit the week exam",
    checkpointCta: "Sit the checkpoint",
    composer: "Say something… in Spanish if you can",
    hear: "Hear",
    notLanguage: "That's not Spanish.",
    villageNeedSpeech: "Say something in Spanish in town before this day can count.",
    allGames: "All games",
  },
  npcLanguageRule:
    "Speak only Spanish in the spoken line. Short everyday Andalusian-town Spanish. No English in the bubble except Doña Carmen may offer one English gloss if the guest is stuck after two Spanish tries. Use usted with the host and shopkeepers; tú only if the guest uses tú with a young friend.",
};

const AUFENTHALT_PACK: StayPack = {
  id: "aufenthalt",
  saveKey: AUFENTHALT_SAVE_KEY,
  label: "Der Aufenthalt",
  language: "German",
  languageCode: "de",
  town: "Bacharach",
  hostId: "keller",
  href: "/aufenthalt",
  villageHref: "/aufenthalt/village",
  grammarHref: "/aufenthalt/grammar",
  vocabHref: "/aufenthalt/vocab",
  examHref: "/aufenthalt/exam",
  muteEnv: "NEXT_PUBLIC_AUFENTHALT_VOICE_MUTE",
  ttsModel: AUFENTHALT_TTS_MODEL,
  people: AUFENTHALT_PEOPLE,
  places: AUFENTHALT_PLACES,
  grammar: AUFENTHALT_GRAMMAR,
  vocab: AUFENTHALT_VOCAB,
  exam: AUFENTHALT_EXAM,
  plan: AUFENTHALT_PLAN,
  stems: GERMAN_STEMS,
  voices: AUFENTHALT_CHARACTER_VOICES,
  chrome: {
    loading: "Morgen in Bacharach…",
    startDay: "Start the day",
    continueDay: "Back to the day",
    morningLine: "Breakfast with Frau Keller",
    grammarCta: "Morning lesson",
    villageCta: "Out to the town",
    vocabCta: "Evening cards",
    examCta: "Sit the week exam",
    checkpointCta: "Sit the checkpoint",
    composer: "Say something… in German if you can",
    hear: "Hear",
    notLanguage: "That's not German.",
    villageNeedSpeech: "Say something in German in town before this day can count.",
    allGames: "All games",
  },
  npcLanguageRule:
    "Speak only Standarddeutsch in the spoken line. Short everyday Rhine-village German. No dialect word-forms. No English in the bubble except Frau Keller may offer one English gloss if the guest is stuck after two German tries. Use Sie with the host and shopkeepers; du only if the guest uses du with a young friend.",
};

const PACKS: Record<StayTrackId, StayPack> = {
  espanol: ESPANOL_PACK,
  aufenthalt: AUFENTHALT_PACK,
};

export function stayPack(track: StayTrackId): StayPack {
  return PACKS[track];
}

export function allStayPacks(): StayPack[] {
  return [ESPANOL_PACK, AUFENTHALT_PACK];
}
