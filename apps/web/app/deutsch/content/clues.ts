import type { EvidenceId, PersonId, PresentRecipeId } from "../types";

export interface EvidenceItem {
  id: EvidenceId;
  titleDe: string;
  bodyDe: string;
  /** Days when this can first appear in the tray after finding. */
  findDayMin: number;
  findFlag: string;
}

export interface PresentRecipe {
  id: PresentRecipeId;
  labelDe: string;
  requiredEvidence: EvidenceId[];
  targets: PersonId[];
  successFlag: string;
  successNoteDe: string;
  /** Soft hint after 2 failures — where to look, never the answer. */
  softHintDe: string;
  dayMin: number;
  /** Extra flag required before this recipe can succeed. */
  requireFlag?: string;
}

/** Archive index lines — bury Boden + Mieterschutz among six. */
export const ARCHIVE_INDEX_LINES = [
  "1. Lageplan Hafenhalle Plagwitz (2019)",
  "2. Nutzungsvereinbarung Zwischennutzung Kultur",
  "3. Kurzvermerk Bodenbelastung",
  "4. Beschluss Umwidmung / Reklassifizierung",
  "5. Vermerk Mieterschutz",
  "6. Notarielle Beglaubigung (Steen)",
] as const;

/** Physical/digital file contents — only 4 pages present. */
export const ARCHIVE_FILE_PAGES = [
  "Lageplan Hafenhalle Plagwitz (2019)",
  "Nutzungsvereinbarung Zwischennutzung Kultur",
  "Beschluss Umwidmung / Reklassifizierung — Parzelle als gewerblich entwicklungsfähig",
  "Notarielle Beglaubigung — Dr. Holger Steen, Notar",
] as const;

export const MISSING_INDEX_TITLES = [
  "Kurzvermerk Bodenbelastung",
  "Vermerk Mieterschutz",
] as const;

export const EVIDENCE_CATALOG: EvidenceItem[] = [
  {
    id: "index_6",
    titleDe: "Bürgerarchiv-Index (6 Einträge)",
    bodyDe: ARCHIVE_INDEX_LINES.join("\n"),
    findDayMin: 1,
    findFlag: "found_index_6",
  },
  {
    id: "file_4",
    titleDe: "Akteninhalt (4 Seiten)",
    bodyDe: ARCHIVE_FILE_PAGES.join("\n\n"),
    findDayMin: 1,
    findFlag: "found_file_4",
  },
  {
    id: "reclass_sheet",
    titleDe: "Umwidmungsbeschluss (Gewerbe-Pfad)",
    bodyDe:
      "Die Parzelle Hafenhalle wird als entwicklungsfähig (Gewerbe) geführt. Wohnwidmung: nein. Beglaubigt: Dr. Holger Steen.",
    findDayMin: 1,
    findFlag: "found_reclass_sheet",
  },
  {
    id: "steen_sig",
    titleDe: "Notarblock Steen",
    bodyDe: "Unterschrift und Stempel: Dr. Holger Steen, Notar — Plagwitz.",
    findDayMin: 1,
    findFlag: "found_steen_sig",
  },
  {
    id: "hafenlicht_rueckzug",
    titleDe: "Stiftung Hafenlicht — Rückzug",
    bodyDe:
      "Mitteilung: Plagwitz-Engagement eingestellt. Projekt Hafenhalle eingestellt (März). Keine weiteren Mittel.",
    findDayMin: 2,
    findFlag: "found_hafenlicht_rueckzug",
  },
  {
    id: "rundbrief_wohn",
    titleDe: "WohnGen — Mitglieder-Rundbrief",
    bodyDe:
      "Die Genossenschaft verfolgt nur Parzellen mit Wohnwidmung. Hafenhalle nach Umwidmung für uns nicht tragfähig — Interesse pausiert.",
    findDayMin: 3,
    findFlag: "found_rundbrief_wohn",
  },
  {
    id: "elster_shortlist",
    titleDe: "Elster — Shortlist / Ablehnung",
    bodyDe:
      "Standort-Shortlist intern: Hafenhalle Plagwitz — nicht weiterverfolgt. Fokus Osthafen / anderes Aktenzeichen.",
    findDayMin: 4,
    findFlag: "found_elster_shortlist",
  },
  {
    id: "library_berger_rheinaue",
    titleDe: "Lokalteil: Rheinaue GF Claudia Berger",
    bodyDe:
      "Rheinaue Konzept GmbH benennt Claudia Berger als Geschäftsführung. Kein Steen im Firmennamen.",
    findDayMin: 5,
    findFlag: "found_library_berger",
  },
  {
    id: "library_sister_notice",
    titleDe: "Gesellschaftsanzeige: Schwester",
    bodyDe:
      "Notar Dr. Holger Steen gratuliert seiner Schwester Claudia Berger zum Firmenjubiläum.",
    findDayMin: 5,
    findFlag: "found_library_sister",
  },
  {
    id: "tenant_memo_notes",
    titleDe: "Mieter-Rekonstruktion (Mieterschutz)",
    bodyDe:
      "Ältere Mieter:innen erinnern: Kurzfristige Kündigungsdrohungen, fehlende Schutzhinweise, Druck auf Zwischennutzer — Inhalt des verschwundenen Vermerks Mieterschutz.",
    findDayMin: 4,
    findFlag: "found_tenant_memo",
  },
  {
    id: "soil_retest",
    titleDe: "Bodengutachten Retest (diese Parzelle)",
    bodyDe:
      "Retest Hafenhalle: erhöhte Belastungssprache bestätigt. Nur diese Parzelle — keine anderen Mandanten.",
    findDayMin: 4,
    findFlag: "found_soil_retest",
  },
];

export const PRESENT_RECIPES: PresentRecipe[] = [
  {
    id: "present_index_mismatch",
    labelDe: "Index 6 vs Akte 4",
    requiredEvidence: ["index_6", "file_4"],
    targets: ["clerk"],
    successFlag: "clerk_named_steen",
    successNoteDe: "Der/die Sachbearbeiter:in prüft nach: zwei Dokumente wurden von Herrn Steen in die interne Ablage genommen.",
    softHintDe: "Schau nochmal genau: wie viele Einträge stehen im Index — und wie viele Seiten liegen wirklich in der Akte?",
    dayMin: 1,
  },
  {
    id: "present_hafenlicht_out",
    labelDe: "Hafenlicht-Rückzug",
    requiredEvidence: ["hafenlicht_rueckzug"],
    targets: ["anke", "jonas"],
    successFlag: "elim_hafenlicht",
    successNoteDe: "Stiftung Hafenlicht ist raus — März-Rückzug belegt.",
    softHintDe: "Irgendwo im Schreibtischchaos liegt eine Mitteilung, die nach Kultur-Desk klingt…",
    dayMin: 2,
  },
  {
    id: "present_wohngen_mismatch",
    labelDe: "WohnGen vs Umwidmung",
    requiredEvidence: ["rundbrief_wohn", "reclass_sheet"],
    targets: ["anke"],
    successFlag: "elim_wohngen",
    successNoteDe: "WohnGen braucht Wohnwidmung — die Halle ist Gewerbe-Pfad. Genossenschaft streichen.",
    softHintDe: "Vergleich den Genossenschafts-Rundbrief mit dem Umwidmungsbeschluss aus der Akte.",
    dayMin: 3,
  },
  {
    id: "present_elster_own_doc",
    labelDe: "Elster eigene Ablehnung",
    requiredEvidence: ["elster_shortlist"],
    targets: ["anke", "jonas"],
    successFlag: "elim_elster",
    successNoteDe: "Elsters eigene Shortlist: Hafenhalle nicht weiterverfolgt. Letzter Köder weg.",
    softHintDe: "Frag Anke nach ihrer alten Elster-Quelle — die Firma hat eigene Papiere.",
    dayMin: 4,
  },
  {
    id: "present_steen_family_link",
    labelDe: "Bibliothek: Familie Steen–Berger",
    requiredEvidence: ["library_berger_rheinaue", "library_sister_notice"],
    targets: ["mira", "anke"],
    successFlag: "confirm_rheinaue",
    successNoteDe: "Claudia Berger führt Rheinaue — und ist Holger Steens Schwester. Käufer bestätigt.",
    softHintDe: "In der Stadtbibliothek: Lokalteil und Gesellschaftsanzeigen derselben Woche lohnen sich.",
    dayMin: 5,
  },
];

export function evidenceById(id: EvidenceId): EvidenceItem | undefined {
  return EVIDENCE_CATALOG.find((e) => e.id === id);
}

export function recipeById(id: PresentRecipeId): PresentRecipe | undefined {
  return PRESENT_RECIPES.find((r) => r.id === id);
}
