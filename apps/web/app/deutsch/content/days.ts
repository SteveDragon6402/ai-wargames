import type { CityPlaceId, Textsorte } from "../types";

export interface WritingBrief {
  textsorte: Textsorte;
  titleDe: string;
  promptDe: string;
  minChars: number;
  secondaryBrief?: {
    textsorte: Textsorte;
    titleDe: string;
    promptDe: string;
    minChars: number;
  };
}

export interface DayPlan {
  day: number;
  titleDe: string;
  mysteryBrief: string;
  writingBrief: WritingBrief;
  requiredFlags: string[];
  optionalFlags: string[];
  optionalThreshold: number;
  starterPlaceId: CityPlaceId;
  tutorial?: boolean;
  /** Max eliminations allowed this day (Rheinaue confirm counts separately). */
  elimFocus?: string;
}

export const DEUTSCH_MAX_DAY = 7;

export const DAY_PLANS: DayPlan[] = [
  {
    day: 1,
    titleDe: "Übernahme ohne Namen",
    mysteryBrief:
      "Tipp: Die Querschrift droht eine Übernahme — Käufer unbekannt. Bürgerarchiv: Index vs Akte. Kalle begrüßen. Debatte #1.",
    writingBrief: {
      textsorte: "debate",
      titleDe: "Debatte #1 — Zwischennutzung",
      promptDe:
        "Lokaltema (fiktiv): Soll die Stadt Zwischennutzungen in alten Hallen verlängern — oder schneller „entwickeln“? Kurzes Debattenstück (~120–160 Wörter): Streitfrage → zwei Positionen → offener Schluss. K.I bei referierten Positionen.",
      minChars: 280,
    },
    requiredFlags: ["tip_read", "clerk_named_steen", "wrote_day_1"],
    optionalFlags: ["pet_kalle", "met_mira", "met_anke", "met_jonas"],
    optionalThreshold: 2,
    starterPlaceId: "office",
    tutorial: true,
  },
  {
    day: 2,
    titleDe: "Vier Namen, einer weniger",
    mysteryBrief:
      "Steen abweisend. Vier Kandidaten auf die Tafel. Finde den Hafenlicht-Rückzug und lege ihn Anke oder Jonas vor.",
    writingBrief: {
      textsorte: "agony",
      titleDe: "Kummerkasten #1",
      promptDe:
        "Leser:in: Mitbewohner „borgt“ Essen und nennt das Sharing Economy. Antwort der Redaktion (~150–180 Wörter): anerkennen → einordnen → 2 Optionen → Grenzsatz. Warm-trocken. K.II für Hypothetisches.",
      minChars: 320,
    },
    requiredFlags: ["steen_interviewed", "suspect_board_open", "elim_hafenlicht", "wrote_day_2"],
    optionalFlags: ["anke_catchup", "met_greta"],
    optionalThreshold: 1,
    starterPlaceId: "office",
    elimFocus: "cand_kultur",
  },
  {
    day: 3,
    titleDe: "Richtig fragen",
    mysteryBrief:
      "Index nochmal lesen — fehlende Titel bemerken. Leyla nur bei korrekter Frage. WohnGen-Rundbrief + Umwidmung Anke vorlegen.",
    writingBrief: {
      textsorte: "bookrec",
      titleDe: "Bücher-Tipps #1",
      promptDe:
        "„Ich will wieder lesen, nichts Schwermütiges. Krimi okay, kein Folterkeller.“ Bücher-Tipps (~80–100 Wörter): 1–2 Titel, Begründung, höfliche Absage.",
      minChars: 180,
    },
    requiredFlags: [
      "missing_titles_noticed",
      "leyla_memos_path",
      "elim_wohngen",
      "wrote_day_3",
    ],
    optionalFlags: ["cafe_with_leyla"],
    optionalThreshold: 0,
    starterPlaceId: "office",
    elimFocus: "cand_wohn",
  },
  {
    day: 4,
    titleDe: "Stimme und Probe",
    mysteryBrief:
      "Keine Begehungen. Mieter + Boden-Retest (nur diese Parzelle). Ankes Elster-Kontakt + deren Shortlist vorlegen.",
    writingBrief: {
      textsorte: "debate",
      titleDe: "Debatte #2 — Bericht",
      promptDe:
        "Podium Zwischennutzung vs Entwicklung (~180–220 Wörter): Setting → Kernargumente → Moment → nüchterner Schluss. K.I. Kein Mystery-Buyer.",
      minChars: 380,
    },
    requiredFlags: [
      "found_tenant_memo",
      "found_soil_retest",
      "elim_elster",
      "wrote_day_4",
    ],
    optionalFlags: ["talked_boden", "talked_elster_src"],
    optionalThreshold: 1,
    starterPlaceId: "office",
    elimFocus: "cand_logistik",
  },
  {
    day: 5,
    titleDe: "Lokalteil",
    mysteryBrief:
      "Stadtbibliothek: Claudia Berger = Rheinaue-GF; Anzeige: Schwester von Steen. Beides vorlegen (Mira/Anke).",
    writingBrief: {
      textsorte: "agony",
      titleDe: "Kummerkasten #2",
      promptDe:
        "Nachbar übt nachts Trompete „für die Kunst.“ Darf beißen — Sarkasmus auf Verhalten, nicht Person. ~150 Wörter; ≥1 Understatement.",
      minChars: 300,
    },
    requiredFlags: ["confirm_rheinaue", "wrote_day_5"],
    optionalFlags: ["mira_ethics", "unlock_own_office"],
    optionalThreshold: 1,
    starterPlaceId: "office",
    elimFocus: "cand_rheinaue",
  },
  {
    day: 6,
    titleDe: "Schreiben",
    mysteryBrief:
      "Nur verdiente Flags in den Draft. Leyla schützen. Kurzer Bücher-Tipp + Investigativ-Draft. Die Chefredaktion spricht nach, wenn es nicht trägt.",
    writingBrief: {
      textsorte: "bookrec",
      titleDe: "Bücher-Tipps #2",
      promptDe: "Neue Leserfrage (~80 Wörter). Gleiche Hausstimme wie #1.",
      minChars: 140,
      secondaryBrief: {
        textsorte: "investigativ_draft",
        titleDe: "Investigativ — Draft",
        promptDe:
          "Artikel aus bereits gefundenen Belegen: Index 6 vs 4; off-record Memo-Inhalt ohne Leyla zu verbrennen; Mieter; Retest; Käufer nach Elimination + Steen-Verwandtschaft nur wenn freigegeben. ~250–350 Wörter. K.I. Keine erfundenen Smoking Guns.",
        minChars: 500,
      },
    },
    // mira_greenlight is a writing/talk outcome — not a pre-writing gate
    requiredFlags: ["confirm_rheinaue", "wrote_day_6_book", "wrote_day_6_draft"],
    optionalFlags: ["desk_polish", "mira_greenlight"],
    optionalThreshold: 0,
    starterPlaceId: "office",
  },
  {
    day: 7,
    titleDe: "Druck & Nachspiel",
    mysteryBrief:
      "Investigativ finalisieren und publishen. Die Redaktion reagiert auf das, was wirklich gedruckt wurde — Fakten bleiben, Konsequenzen variieren.",
    writingBrief: {
      textsorte: "investigativ_publish",
      titleDe: "Investigativ — Publish",
      promptDe:
        "Finalisiere den investigativen Text aus bereits verdienten Belegen. Fair-play-genaue Copy; Quelle(n) schützen. Optional 40-Wort-Notiz „was wir noch prüfen“. Tag endet erst mit Publish.",
      minChars: 500,
    },
    // published_story is set on publish — not a pre-writing gate
    requiredFlags: ["confirm_rheinaue", "wrote_day_7"],
    optionalFlags: ["aftermath_mira", "aftermath_anke", "published_story"],
    optionalThreshold: 1,
    starterPlaceId: "office",
  },
];

export function getDayPlan(day: number): DayPlan {
  const plan = DAY_PLANS.find((d) => d.day === day);
  if (!plan) throw new Error(`No day plan for day ${day}`);
  return plan;
}
