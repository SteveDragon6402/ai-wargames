/**
 * Deterministic C2 leave-review synthesizer — never ship a one-line generic tip.
 * Mirrors writing-coach #32 pattern for post-conversation tutor.
 */

import { personById } from "../content/people";
import { cityPlaceById } from "../content/places";
import type { CityPlaceId, PersonId } from "../types";

export const GENERIC_REVIEW_FALLBACK =
  "Gespräch beendet. Achte auf Sie/du, Partikeln (doch, halt, wohl) und ob du Belege vorgelegt oder präzise gefragt hast — nicht nach der Lösung gebettelt.";

export interface ReviewLine {
  role: string;
  text: string;
}

export interface ReviewCorrection {
  quote: string;
  noteDe: string;
}

export interface LocalReview {
  storySummary: string;
  analysis: string;
  tip: string;
  corrections: ReviewCorrection[];
  axes: {
    register: string;
    particles: string;
    mediation: string;
    konjunktiv: string;
    grammar: string;
  };
}

function snippet(text: string, max = 72): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1)}…`;
}

function playerLines(lines: ReviewLine[]): string[] {
  return lines
    .filter((l) => l.role === "you" || l.role === "player")
    .map((l) => l.text.trim())
    .filter((t) => t.length > 0);
}

function themLines(lines: ReviewLine[]): string[] {
  return lines
    .filter((l) => l.role !== "you" && l.role !== "player")
    .map((l) => l.text.trim())
    .filter((t) => t.length > 0);
}

/** Build story summary + C2 axes that quote the player. */
export function localConversationReview(
  lines: ReviewLine[],
  personId: string | undefined,
  day: number,
): LocalReview {
  const person = personId ? personById(personId as PersonId) : undefined;
  const name = person?.nameDe ?? "Gesprächspartner:in";
  const yours = playerLines(lines);
  const theirs = themLines(lines);
  const joinedYou = yours.join(" ");
  const hasParticle = /\b(wohl|doch|halt|eben|mal|ja|schon|eigentlich|immerhin)\b/i.test(joinedYou);
  const hasKI = /\b(sei|wäre|hätte|würde|könnte|müsse|solle)\b/i.test(joinedYou);
  const hasSie = /\b(Sie|Ihnen|Ihr)\b/.test(joinedYou);
  const hasDu = /\b(du|dir|dich|dein)\b/i.test(joinedYou);
  const askish = /\?|ob |wie |was |wer |warum |weshalb /i.test(joinedYou);
  const presentish = /vorlegen|hier|beleg|index|akte|memo|shortlist|clip/i.test(joinedYou);

  const storySummary =
    yours.length === 0 && theirs.length === 0
      ? `Kurzer Kontakt mit ${name} (Tag ${day}) — kaum gesprochen.`
      : theirs.length === 0
        ? `Du hast ${name} angesprochen; die Gegenseite blieb knapp.`
        : `Gespräch mit ${name} (Tag ${day}): ${snippet(theirs[0], 110)}${
            yours[0] ? ` — deine Linie: «${snippet(yours[0], 80)}»` : ""
          }`;

  const quotes = (yours.length ? yours : theirs).slice(0, 3);
  const corrections: ReviewCorrection[] = quotes.map((q, i) => {
    if (i === 0 && hasDu && person && !person.coworker) {
      return {
        quote: snippet(q),
        noteDe: "Außenkontakt → formelles Sie halten, bis du angeboten wird.",
      };
    }
    if (i === 0 && !hasParticle) {
      return {
        quote: snippet(q),
        noteDe: "Eine Abtönung setzen (doch / halt / wohl), ohne Touristen-Höflichkeitswatt.",
      };
    }
    if (i === 1 && askish && !presentish) {
      return {
        quote: snippet(q),
        noteDe: "Frage an Beleg koppeln («Laut Index…») statt vager Neugier.",
      };
    }
    if (!hasKI && /sagt|meint|laut|angeblich/i.test(q)) {
      return {
        quote: snippet(q),
        noteDe: "Referat im Konjunktiv I markieren (sei / habe), sonst wirkt es wie deine Behauptung.",
      };
    }
    return {
      quote: snippet(q),
      noteDe: "Satzrhythmus: redaktionstauglich, eine präzise Bitte statt Lösung erbetteln.",
    };
  });

  const axes = {
    register: hasSie
      ? "Sie-Spuren da — Register halten."
      : hasDu && person && !person.coworker
        ? "Du bei Außenkontakt riskant — formell nachjustieren."
        : person?.coworker
          ? "Redaktionsregister: Partikeln und Ironie mitdenken."
          : "Register unklar — Sie als Default bei Quellen/Amt.",
    particles: hasParticle
      ? "Partikel/Abtönung erkennbar — bewusst halten."
      : "Partikeln dünn — eine klare Abtönung (doch/halt/wohl).",
    mediation: presentish
      ? "Beleg-Sprache greifbar — gut für Vorlegen/Fragen."
      : askish
        ? "Fragen da, aber Beleg-Anker noch dünn."
        : "Wenig Vermittlung — Beleg nennen, dann fragen.",
    konjunktiv: hasKI
      ? "Konjunktiv-Spuren da — bei Referaten konsequent."
      : "Referate nicht im Indikativ stehen lassen.",
    grammar: "Nur wo Sinn oder Register bricht — Grammatik ≤10%.",
  };

  const corrBlock = corrections.map((c) => `«${c.quote}» — ${c.noteDe}`).join("\n");
  const analysis = `Tutor-Review nach dem Gespräch mit ${name}.
${storySummary}

Achsen:
Register: ${axes.register}
Partikeln: ${axes.particles}
Vermittlung: ${axes.mediation}
Konjunktiv: ${axes.konjunktiv}
Grammatik: ${axes.grammar}

Korrekturen:
${corrBlock || "«…» — Nächstes Mal mindestens einen klaren Zug (Frage oder Beleg) setzen."}`;

  const tip = presentish
    ? "Nächstes Mal: Evidence-Tray nutzen und den Beleg beim Namen nennen."
    : askish
      ? "Nächstes Mal: erst Index/Akte zeigen, dann die gezielte Frage."
      : "Nächstes Mal: eine konkrete Frage + eine Partikel — keine Käufer-Rate.";

  return { storySummary, analysis, tip, corrections, axes };
}

export function formatReviewAnalysis(
  analysis: string,
  axes?: Partial<LocalReview["axes"]>,
  corrections?: ReviewCorrection[],
): string {
  const parts = [analysis.trim()];
  if (axes) {
    const lines = [
      axes.register ? `Register: ${axes.register}` : null,
      axes.particles ? `Partikeln: ${axes.particles}` : null,
      axes.mediation ? `Vermittlung: ${axes.mediation}` : null,
      axes.konjunktiv ? `Konjunktiv: ${axes.konjunktiv}` : null,
      axes.grammar ? `Grammatik: ${axes.grammar}` : null,
    ].filter(Boolean);
    if (lines.length && !/Achsen:|Register:/i.test(analysis)) {
      parts.push(`Achsen:\n${lines.join("\n")}`);
    }
  }
  if (corrections?.length && !/Korrekturen:/i.test(analysis)) {
    parts.push(
      `Korrekturen:\n${corrections
        .slice(0, 6)
        .map((c) => `«${c.quote}» — ${c.noteDe}`)
        .join("\n")}`,
    );
  }
  return parts.join("\n\n");
}

/** Deterministic unlock notes from save deltas during a talk. */
export function computeStoryUnlocks(opts: {
  beforeFlags: string[];
  afterFlags: string[];
  beforePeople: string[];
  afterPeople: string[];
  beforePlaces: string[];
  afterPlaces: string[];
  personId?: string | null;
  notebooksUnlocked?: string[];
}): string[] {
  const unlocks: string[] = [];
  const newFlags = opts.afterFlags.filter((f) => !opts.beforeFlags.includes(f));
  const newPeople = opts.afterPeople.filter((p) => !opts.beforePeople.includes(p));
  const newPlaces = opts.afterPlaces.filter((p) => !opts.beforePlaces.includes(p));

  for (const place of newPlaces) {
    const def = cityPlaceById(place as CityPlaceId);
    unlocks.push(
      place === "archive"
        ? "Ort: Bürgerarchiv (UG / Lesesaal) — Karte → Treppe → Archiv"
        : `Ort freigeschaltet: ${def?.nameDe ?? place}`,
    );
  }
  for (const pid of newPeople) {
    const p = personById(pid as PersonId);
    unlocks.push(`Person im Besucherbuch: ${p?.nameDe ?? pid}`);
  }
  for (const name of opts.notebooksUnlocked ?? []) {
    if (!unlocks.some((u) => u.includes(name))) {
      unlocks.push(`Name notiert: ${name}`);
    }
  }
  for (const f of newFlags) {
    if (f === "suspect_board_open") unlocks.push("Verdachtstafel: Kandidaten freigeschaltet");
    else if (f === "clerk_named_steen") unlocks.push("Hinweis: Steen nahm Aktenseiten in die interne Ablage");
    else if (f === "met_mira" || f === "met_anke" || f === "met_jonas" || f === "met_greta") continue;
    else if (f.startsWith("unlock_")) continue;
    else if (f.startsWith("found_") || f.startsWith("elim_") || f.startsWith("confirm_") || f.startsWith("leyla_")) {
      unlocks.push(`Spur: ${f.replace(/_/g, " ")}`);
    }
  }

  if (opts.personId === "steen" && opts.afterFlags.includes("suspect_board_open")) {
    if (!unlocks.some((u) => /Verdachtstafel/.test(u))) {
      unlocks.push("Verdachtstafel: vier Kandidaten freigeschaltet");
    }
  }

  return [...new Set(unlocks)].slice(0, 8);
}

/** Canonical map directions for NPC/SMS prompts — must match CityMapPanel floors. */
export const MAP_DIRECTION_CANON = `
MAP ROUTES (canonical — never invent other floors/buildings):
- Redaktion = Stadtkarte Pin „Büro“ (EG, Plagwitz).
- Bürgerarchiv Lesesaal = Stadtkarte → Treppe/UG → Pin „Archiv“. Es gibt eine Treppe zwischen EG (Eingang/Stadt) und UG (Archiv-Lesesaal). Kein separates „Keller ohne Karte“.
- Café = Pin „Café“; Amt-Linie = Pin „Amt“; Bibliothek = Pin „Biblio“; Interview = Pin „Interview“.
When giving directions, say exactly: Karte öffnen → ggf. Treppe ins UG → Ziel-Pin antippen. Never invent elevators, side alleys, or undocumented rooms.
`;
