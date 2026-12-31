/** Shared Deutsch Phase-1 types (Die Querschrift · Leipzig). */

export type DeutschPhase =
  | "tutorial"
  | "hub"
  | "explore"
  | "conversation"
  | "review"
  | "writing"
  | "eod_feedback"
  | "close";

export type SuspectStatus = "open" | "eliminated" | "confirmed" | "locked";

export type Textsorte =
  | "debate"
  | "agony"
  | "bookrec"
  | "investigativ_draft"
  | "investigativ_publish";

export type OpinionLabel =
  | "unknown"
  | "warm"
  | "ally"
  | "transactional"
  | "wary"
  | "hostile";

export type OpinionScore = -3 | -2 | -1 | 0 | 1 | 2 | 3;

export type OfficeRoomId =
  | "open_desk"
  | "konferenz"
  | "layout_bay"
  | "kitchenette"
  | "dog_bed"
  | "supply_closet"
  | "own_office"
  | "courtyard";

export type CityPlaceId =
  | "office"
  | "archive"
  | "cafe"
  | "amt_phone"
  | "library"
  | "interview_booth";

export type PersonId =
  | "mira"
  | "anke"
  | "jonas"
  | "tom"
  | "greta"
  | "leyla"
  | "steen"
  | "clerk"
  | "tenant_a"
  | "tenant_b"
  | "boden"
  | "elster_src"
  | "dorn"
  | "bibli"
  | "kalle";

export type SuspectId = "cand_kultur" | "cand_wohn" | "cand_logistik" | "cand_rheinaue";

export type EvidenceId =
  | "index_6"
  | "file_4"
  | "reclass_sheet"
  | "steen_sig"
  | "hafenlicht_rueckzug"
  | "rundbrief_wohn"
  | "elster_shortlist"
  | "library_berger_rheinaue"
  | "library_sister_notice"
  | "tenant_memo_notes"
  | "soil_retest";

export type PresentRecipeId =
  | "present_index_mismatch"
  | "present_hafenlicht_out"
  | "present_wohngen_mismatch"
  | "present_elster_own_doc"
  | "present_steen_family_link";

export interface NotebookLine {
  id: string;
  at: string;
  day: number;
  source: "talk" | "sms" | "clue" | "writing" | "leave_pass" | "system";
  textDe: string;
  flagIds?: string[];
  private?: boolean;
}

export interface CharacterNotebook {
  personId: PersonId;
  displayName: string | null;
  role: string | null;
  unlocked: boolean;
  regionTag: string;
  trust: 0 | 1 | 2 | 3;
  facts: NotebookLine[];
  knowledge: NotebookLine[];
  playerTells: NotebookLine[];
  observations: NotebookLine[];
  secrets: {
    id: string;
    titleDe: string;
    bodyDe: string;
    revealed: boolean;
    revealDayMin?: number;
  }[];
  opinion: {
    score: OpinionScore;
    label: OpinionLabel;
    notes: NotebookLine[];
    lastUpdatedDay: number;
    lastUpdatedAt?: string;
  };
  opinionOfCase: string | null;
  knownTopics: string[];
  relationshipFlags: string[];
}

export interface SuspectCandidate {
  id: SuspectId;
  displayName: string;
  blurbDe: string;
  status: SuspectStatus;
  eliminatedDay?: number;
  evidenceNoteDe?: string;
}

export interface SmsMessage {
  id: string;
  from: string;
  textDe: string;
  at: string;
  day: number;
  /** Player-sent bubble when true. */
  outbound?: boolean;
}

export interface PublishJudgement {
  sensationalist: boolean;
  claimsSupported: boolean;
  fairToSources: boolean;
  toneMeasured: boolean;
  summaryDe: string;
  consequenceLines: string[];
}

export interface AftermathBeat {
  id: string;
  kind: "praise" | "backlash" | "legal" | "trust" | "tip" | "correction" | "note";
  textDe: string;
  personId?: PersonId;
}

export interface SmsThread {
  id: string;
  titleDe: string;
  personId?: PersonId;
  unread: boolean;
  messages: SmsMessage[];
}

export interface WritingRecord {
  day: number;
  textsorte: Textsorte;
  submittedText: string;
  feedbackSummary?: string;
  /** Informational coach band only — never blocks publish. */
  scoreBand?: "publish" | "revise";
  judgement?: PublishJudgement;
}

export interface DeutschPhrase {
  de: string;
  en: string;
  register?: string;
  textsorte?: Textsorte;
  day: number;
}

export interface DeutschSavedTurn {
  who: "you" | "them";
  text: string;
}

/** Persisted leave-review so refresh / browser-back cannot skip the tutor. */
export interface DeutschPendingReview {
  storySummary: string;
  storyUnlocks: string[];
  analysis: string;
  tip: string;
  /** false = still loading tutor; Continue disabled. */
  ready: boolean;
}

export interface DeutschInProgress {
  day: number;
  phase: DeutschPhase;
  placeId: CityPlaceId;
  officeRoomId?: OfficeRoomId;
  personId?: PersonId;
  history: DeutschSavedTurn[];
  draftText?: string;
  secondaryDraftText?: string;
  /** Writing revise attempts for the current day's piece (1 = first submit). */
  writingPass?: number;
  /** Diegetic desk-review: editor who interrupted after a shortfall. */
  editorReview?: {
    personId: PersonId;
    briefDe: string;
    openingDe: string;
    returnToWriting: boolean;
  };
  /**
   * Mandatory post-conversation tutor. Survives reload while phase === "review".
   * Cleared only after the player dismisses Continue.
   */
  pendingReview?: DeutschPendingReview | null;
  /** True while the office mini-map is open; false in a room. Absent on older saves. */
  officePlan?: boolean;
  updatedAt: string;
}
