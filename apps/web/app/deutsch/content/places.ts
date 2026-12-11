import type { CityPlaceId, OfficeRoomId, PersonId } from "../types";

export interface OfficeRoom {
  id: OfficeRoomId;
  nameDe: string;
  blurbDe: string;
  unlockFlag?: string;
  people: PersonId[];
  props?: string[];
}

export interface CityPlace {
  id: CityPlaceId;
  nameDe: string;
  blurbDe: string;
  unlockFlag?: string;
  dayMin?: number;
  people: PersonId[];
  sceneTone: string;
}

export const OFFICE_ROOMS: OfficeRoom[] = [
  {
    id: "open_desk",
    nameDe: "Offener Schreibtisch",
    blurbDe: "Offener Schreibtisch — Chaos, Kaffeebecher, Stimmen im Raum.",
    people: ["anke", "jonas", "greta"],
    props: ["desk_mappe", "tip_pdf"],
  },
  {
    id: "konferenz",
    nameDe: "Konferenz",
    blurbDe: "Chefredaktion — trockene Ironie und Deadlines.",
    people: ["mira"],
  },
  {
    id: "layout_bay",
    nameDe: "Layout-Bucht",
    blurbDe: "Paste-up-Tisch. Donnerstag riecht nach Toner.",
    unlockFlag: "unlock_layout_bay",
    people: ["tom"],
  },
  {
    id: "kitchenette",
    nameDe: "Teeküche",
    blurbDe: "Kaffeeautomat mit Einsteller-Humor.",
    people: [],
    props: ["coffee"],
  },
  {
    id: "dog_bed",
    nameDe: "Kalles Platz",
    blurbDe: "Bürohund. Tippen statt knuddeln.",
    people: ["kalle"],
  },
  {
    id: "supply_closet",
    nameDe: "Materialschrank",
    blurbDe: "Klebezettel-Gags und Papierstapel.",
    unlockFlag: "unlock_supply",
    people: [],
  },
  {
    id: "own_office",
    nameDe: "Dein Büro",
    blurbDe: "Eigenes Zimmer — Vertrauen der Chefredaktion vorausgesetzt.",
    unlockFlag: "unlock_own_office",
    people: [],
  },
  {
    id: "courtyard",
    nameDe: "Hof",
    blurbDe: "Raucher-Ecke und Hundelauf.",
    unlockFlag: "unlock_courtyard",
    people: ["jonas", "kalle"],
  },
];

export const CITY_PLACES: CityPlace[] = [
  {
    id: "office",
    nameDe: "Die Querschrift — Redaktion",
    blurbDe: "Plagwitz Erdgeschoss. Indie-Wochenblatt.",
    people: ["mira", "anke", "jonas", "tom", "greta", "kalle"],
    sceneTone: "newsroom",
  },
  {
    id: "archive",
    nameDe: "Bürgerarchiv — Lesesaal (UG)",
    blurbDe: "Untergeschoss. Treppe vom Eingang. Akten, Index, Amtsdeutsch.",
    unlockFlag: "unlock_archive",
    dayMin: 1,
    people: ["clerk"],
    sceneTone: "archive",
  },
  {
    id: "cafe",
    nameDe: "Café am Karl-Heine-Kanal",
    blurbDe: "Off-record Treffen möglich.",
    unlockFlag: "unlock_cafe",
    dayMin: 3,
    people: ["leyla"],
    sceneTone: "cafe",
  },
  {
    id: "amt_phone",
    nameDe: "Telefonzelle / Amt-Linie",
    blurbDe: "Anrufe: Boden, Firmenkontakte, Quellen.",
    unlockFlag: "unlock_amt_phone",
    dayMin: 4,
    people: ["boden", "elster_src", "tenant_a", "tenant_b"],
    sceneTone: "phone",
  },
  {
    id: "library",
    nameDe: "Stadtbibliothek",
    blurbDe: "Lokalteil, Anzeigen, gebundene Jahrgänge.",
    unlockFlag: "unlock_library",
    dayMin: 5,
    people: ["bibli"],
    sceneTone: "library",
  },
  {
    id: "interview_booth",
    nameDe: "Interview-Kabine",
    blurbDe: "Formelle Gespräche. Notare mögen Kabinen.",
    unlockFlag: "unlock_interview",
    dayMin: 2,
    people: ["steen", "dorn"],
    sceneTone: "formal",
  },
];

export function officeRoomById(id: OfficeRoomId): OfficeRoom | undefined {
  return OFFICE_ROOMS.find((r) => r.id === id);
}

export function cityPlaceById(id: CityPlaceId): CityPlace | undefined {
  return CITY_PLACES.find((p) => p.id === id);
}
