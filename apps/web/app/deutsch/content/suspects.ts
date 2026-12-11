import type { SuspectCandidate, SuspectId } from "../types";

export const SUSPECT_SEED: SuspectCandidate[] = [
  {
    id: "cand_kultur",
    displayName: "Stiftung Hafenlicht",
    blurbDe: "Kulturstiftung — angeblich will sie die Halle als Kulturort retten.",
    status: "locked",
  },
  {
    id: "cand_wohn",
    displayName: "Plagwitz WohnGenossenschaft eG",
    blurbDe: "Kiez-Genossenschaft — Wohnprojekt auf symbolischem Standort?",
    status: "locked",
  },
  {
    id: "cand_logistik",
    displayName: "Elsterlogistik AG",
    blurbDe: "Regionale Logistik — die lauten Lkw-Leute aus dem Flurgespräch.",
    status: "locked",
  },
  {
    id: "cand_rheinaue",
    displayName: "Rheinaue Konzept GmbH",
    blurbDe: "Langweiliger Beratungsname auf Ankes Projektliste.",
    status: "locked",
  },
];

export function unlockSuspectBoard(suspects: SuspectCandidate[]): SuspectCandidate[] {
  return suspects.map((s) => (s.status === "locked" ? { ...s, status: "open" as const } : s));
}

export function strikeSuspect(
  suspects: SuspectCandidate[],
  id: SuspectId,
  day: number,
  evidenceNoteDe: string,
): SuspectCandidate[] {
  return suspects.map((s) =>
    s.id === id
      ? {
          ...s,
          status: id === "cand_rheinaue" ? ("confirmed" as const) : ("eliminated" as const),
          eliminatedDay: day,
          evidenceNoteDe,
        }
      : s,
  );
}

export function suspectById(suspects: SuspectCandidate[], id: SuspectId): SuspectCandidate | undefined {
  return suspects.find((s) => s.id === id);
}
