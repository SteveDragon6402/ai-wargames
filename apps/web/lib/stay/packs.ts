import { AUFENTHALT_CATALOG } from "@/app/aufenthalt/content/catalog";
import { AUFENTHALT_CLIPS } from "@/app/aufenthalt/content/clips";
import { AUFENTHALT_EVENTS } from "@/app/aufenthalt/content/events";
import { AUFENTHALT_EXAM } from "@/app/aufenthalt/content/exam";
import { AUFENTHALT_GRAMMAR } from "@/app/aufenthalt/content/grammar";
import { AUFENTHALT_PEOPLE } from "@/app/aufenthalt/content/people";
import { AUFENTHALT_PLACES } from "@/app/aufenthalt/content/places";
import { AUFENTHALT_PLACEMENT } from "@/app/aufenthalt/content/placement";
import { AUFENTHALT_PLAN } from "@/app/aufenthalt/content/plan";
import { AUFENTHALT_RECIPES, AUFENTHALT_UTENSILS } from "@/app/aufenthalt/content/recipes";
import { AUFENTHALT_VOCAB } from "@/app/aufenthalt/content/vocab";
import { GERMAN_STEMS } from "@/app/aufenthalt/lib/german";
import { AUFENTHALT_CHARACTER_VOICES, AUFENTHALT_TTS_MODEL } from "@/app/aufenthalt/lib/voices";
import { ESPANOL_CATALOG } from "@/app/espanol/content/catalog";
import { ESPANOL_CLIPS } from "@/app/espanol/content/clips";
import { ESPANOL_EVENTS } from "@/app/espanol/content/events";
import { ESPANOL_EXAM } from "@/app/espanol/content/exam";
import { ESPANOL_GRAMMAR } from "@/app/espanol/content/grammar";
import { ESPANOL_PEOPLE } from "@/app/espanol/content/people";
import { ESPANOL_PLACES } from "@/app/espanol/content/places";
import { ESPANOL_PLACEMENT } from "@/app/espanol/content/placement";
import { ESPANOL_PLAN } from "@/app/espanol/content/plan";
import { ESPANOL_RECIPES, ESPANOL_UTENSILS } from "@/app/espanol/content/recipes";
import { ESPANOL_VOCAB } from "@/app/espanol/content/vocab";
import { SPANISH_STEMS } from "@/app/espanol/lib/spanish";
import { ESPANOL_CHARACTER_VOICES, ESPANOL_TTS_MODEL } from "@/app/espanol/lib/voices";
import { AUFENTHALT_SAVE_KEY, ESPANOL_SAVE_KEY } from "./save";
import type { StayChrome, StayPack, StayTrackId } from "./types";

const SHARED_CHROME = {
  startDay: "Start the day",
  continueDay: "Back to the day",
  grammarCta: "Grammar lesson",
  villageCta: "Out to the town",
  hostCta: "Morning with the host",
  wordsCta: "Today's words",
  vocabCta: "Evening cards",
  examCta: "Sit the week exam",
  checkpointCta: "Sit the week paper",
  hear: "Hear",
  keep: "Keep",
  allGames: "All games",
  phrasebook: "Phrasebook",
  coach: "Coach",
  review: "Review",
  translate: "Translate",
  listening: "Listening mode",
  placement: "Placement",
  wallet: "Wallet",
  pay: "Pay",
  more: "More",
  lessons: "Lessons",
  startOver: "Start over",
  leave: "Leave",
} satisfies Partial<StayChrome>;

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
  wordsHref: "/espanol/words",
  examHref: "/espanol/exam",
  placementHref: "/espanol/placement",
  muteEnv: "NEXT_PUBLIC_ESPANOL_VOICE_MUTE",
  ttsModel: ESPANOL_TTS_MODEL,
  people: ESPANOL_PEOPLE,
  places: ESPANOL_PLACES,
  grammar: ESPANOL_GRAMMAR,
  vocab: ESPANOL_VOCAB,
  exam: ESPANOL_EXAM,
  placement: ESPANOL_PLACEMENT,
  plan: ESPANOL_PLAN,
  stems: SPANISH_STEMS,
  voices: ESPANOL_CHARACTER_VOICES,
  catalog: ESPANOL_CATALOG,
  recipes: ESPANOL_RECIPES,
  utensils: ESPANOL_UTENSILS,
  events: ESPANOL_EVENTS,
  clips: ESPANOL_CLIPS,
  friendIds: ["lucia", "rafa", "pilar"],
  familyId: "jorge",
  pharmacistId: "ines",
  morningPlaceId: "cafe",
  grocerPlaceId: "tienda",
  marketPlaceId: "supermercado",
  pharmacyPlaceId: "farmacia",
  friendsPlaceId: "intercambio",
  cashLabel: "euros",
  chrome: {
    ...SHARED_CHROME,
    loading: "Morning in Carmona…",
    morningLine: "Breakfast with Doña Carmen",
    composer: "Say something… in Spanish if you can",
    notLanguage: "That's not Spanish.",
    villageNeedSpeech: "Say something in Spanish in town before this day can count.",
  },
  npcLanguageRule:
    "Speak ONLY Spanish in the spoken line — everyday Andalusian-town Spanish. Never German, never French, never English in the bubble (Doña Carmen may offer one English gloss only if the guest is stuck after two Spanish tries). Affirmation is sí, vale, or ya — never German Ja. Never bitte, danke, Guten, Brötchen, or other German words. Food is tostada, tapas, gazpacho, jamón, aceite de oliva — never baguette, croissant, or French shop names. Use usted with the host and shopkeepers; tú only if the guest uses tú with a young friend. Prices in spoken euros, never digits.",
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
  wordsHref: "/aufenthalt/words",
  examHref: "/aufenthalt/exam",
  placementHref: "/aufenthalt/placement",
  muteEnv: "NEXT_PUBLIC_AUFENTHALT_VOICE_MUTE",
  ttsModel: AUFENTHALT_TTS_MODEL,
  people: AUFENTHALT_PEOPLE,
  places: AUFENTHALT_PLACES,
  grammar: AUFENTHALT_GRAMMAR,
  vocab: AUFENTHALT_VOCAB,
  exam: AUFENTHALT_EXAM,
  placement: AUFENTHALT_PLACEMENT,
  plan: AUFENTHALT_PLAN,
  stems: GERMAN_STEMS,
  voices: AUFENTHALT_CHARACTER_VOICES,
  catalog: AUFENTHALT_CATALOG,
  recipes: AUFENTHALT_RECIPES,
  utensils: AUFENTHALT_UTENSILS,
  events: AUFENTHALT_EVENTS,
  clips: AUFENTHALT_CLIPS,
  friendIds: ["lena", "max", "heinz"],
  familyId: "jakob",
  pharmacistId: "anke",
  morningPlaceId: "baeckerei",
  grocerPlaceId: "laden",
  marketPlaceId: "supermarkt",
  pharmacyPlaceId: "apotheke",
  friendsPlaceId: "stammtisch",
  cashLabel: "Euro",
  chrome: {
    ...SHARED_CHROME,
    loading: "Morgen in Bacharach…",
    morningLine: "Breakfast with Frau Keller",
    composer: "Say something… in German if you can",
    notLanguage: "That's not German.",
    villageNeedSpeech: "Say something in German in town before this day can count.",
  },
  npcLanguageRule:
    "Speak ONLY Standarddeutsch in the spoken line — everyday Rhine-village German. Never Spanish, never French, never English in the bubble (Frau Keller may offer one English gloss only if the guest is stuck after two German tries). Affirmation is ja or gut — never vale, hola, or gracias. Never tapas, gazpacho, jamón, or other Spanish words. Food is Brötchen, Wurst, Kartoffelsuppe, Abendbrot, Riesling — never baguette, tapas, gazpacho, or French shop names. No dialect word-forms. Use Sie with the host and shopkeepers; du only if the guest uses du with a young friend. Prices in spoken euros, never digits.",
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
