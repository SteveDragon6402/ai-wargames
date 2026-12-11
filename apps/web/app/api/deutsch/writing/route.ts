import { NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { anthropicClient, createMessage, toolUses, textOf } from "@/lib/anthropic";
import { DEUTSCH_SPEECH_RULE } from "@/app/deutsch/content/people";
import { hasFlag } from "@/app/deutsch/lib/mystery";

export const maxDuration = 60;

interface Body {
  day?: number;
  textsorte?: string;
  text?: string;
  secondaryText?: string;
  flags?: string[];
  promptDe?: string;
  /** 1-based attempt count for this day's piece. */
  pass?: number;
}

const GENERIC_FALLBACK =
  "Coach: Textsorte prüfen; Partikeln und K.I im Blick behalten.";

const MAX_FORCE_PUBLISH_PASS = 3;

const TOOL: Anthropic.Tool = {
  name: "score_writing",
  description:
    "C2 desk coach for Die Querschrift. Decide publish vs revise; pick which editor should talk if revise.",
  input_schema: {
    type: "object",
    properties: {
      scoreBand: {
        type: "string",
        enum: ["publish", "revise"],
        description: "publish = desk accepts; revise = editor comes to talk (no system reject banner).",
      },
      feedbackSummary: {
        type: "string",
        description:
          "REQUIRED long German tutor prose (8–14 sentences). Must include: Textsorte fit; Register; ≥1 Partikel note; K.I/II; Nominal↔Verbal; grammar only if meaning broke; and 2–4 «quoted» player snippets with concrete rewrites. Never a one-line generic tip.",
      },
      axes: {
        type: "object",
        properties: {
          A_textsorte: { type: "string" },
          B_register: { type: "string" },
          C_particles: { type: "string" },
          D_konjunktiv: { type: "string" },
          E_nominal_verbal: { type: "string" },
          F_grammar: { type: "string" },
        },
      },
      corrections: {
        type: "array",
        items: {
          type: "object",
          properties: {
            quote: { type: "string" },
            noteDe: { type: "string" },
          },
          required: ["quote", "noteDe"],
        },
      },
      editorId: {
        type: "string",
        enum: ["mira", "jonas", "tom"],
        description: "Who walks over if revise: mira (ethics/sources), jonas (craft), tom (layout/length).",
      },
      editorBriefDe: {
        type: "string",
        description: "Private brief for the editor NPC if revise.",
      },
      editorOpeningDe: {
        type: "string",
        description: "First spoken German line when the editor appears.",
      },
    },
    // Keep required minimal so open-weight fallbacks still fill the long summary first.
    required: ["scoreBand", "feedbackSummary"],
  },
};

function snippet(text: string, max = 72): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1)}…`;
}

function pickQuotes(text: string): string[] {
  const sentences = text
    .split(/(?<=[.!?…])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 24);
  if (sentences.length >= 2) return [sentences[0], sentences[Math.min(2, sentences.length - 1)]];
  if (sentences.length === 1) return [sentences[0]];
  return [snippet(text, 90)];
}

/** Deterministic full-ish coach so publish never ships the one-line GENERIC_FALLBACK. */
function localPublishCoach(text: string, textsorte: string, brief: string): string {
  const quotes = pickQuotes(text);
  const hasParticle = /\b(wohl|doch|halt|eben|immerhin|eigentlich|zugegeben|freilich)\b/i.test(text);
  const hasKI = /\b(sei|wäre|hätte|würde|könnte|müsse|solle)\b/i.test(text);
  const words = text.split(/\s+/).filter(Boolean).length;

  const axisA =
    textsorte === "debate"
      ? words >= 90
        ? "Debattenrahmen erkennbar (Streitfrage / Stimmen)."
        : "Debattenrahmen dünn — Streitfrage und Gegenstimme schärfen."
      : textsorte === "agony"
        ? "Kummerkasten-Register: Rat, nicht Reportage."
        : textsorte === "bookrec"
          ? "Bücher-Tipp: Empfehlung + Begründung prüfen."
          : "Investigativ: Belege und Quellen schützen.";

  const corr = quotes
    .slice(0, 3)
    .map((q, i) => {
      if (i === 0 && !hasKI && /sagt|meint|laut|kritiker|befürworter/i.test(q)) {
        return `«${snippet(q)}» — Position referieren im Konjunktiv I (z. B. »… sei …« / »… habe …«).`;
      }
      if (i === 1 && !hasParticle) {
        return `«${snippet(q)}» — eine Abtönung einbauen (wohl / immerhin / zugegeben), printgeeignet.`;
      }
      return `«${snippet(q)}» — Satzrhythmus prüfen: öffentlicher Verbalstil statt Notiztelegramm.`;
    })
    .join("\n");

  return `Desk-Coach (C2) zum veröffentlichten Stück — Textsorte ${textsorte}.
${brief ? `Brief-Anker: ${snippet(brief, 140)}` : ""}

Das Stück ist raus. Länge ca. ${words} Wörter. ${
    hasParticle ? "Mindestens eine Partikel/Abtönung ist greifbar." : "Partikeln fehlen noch weitgehend."
  } ${
    hasKI ? "Konjunktiv-Spuren sind da — gut für vermittelte Stimmen." : "Konjunktiv I bei Referaten absichern."
  }

Achsen:
A Textsorte: ${axisA}
B Register: Öffentliche Spalte — kein Slack-Ton, kein Touristen-Höflichkeitswatt.
C Partikeln: ${hasParticle ? "vorhanden — bewusst halten." : "noch dünn — eine klare Abtönung setzen."}
D Konjunktiv: ${hasKI ? "Ansätze da — Referate konsequent im K.I." : "Referate nicht im Indikativ stehen lassen."}
E Nominal↔Verbal: Dichte Infos in lesbare Verbalzüge übersetzen.
F Grammatik: Nur wo Sinn oder Register bricht.

Korrekturen:
${corr}`;
}

function formatCoach(
  input: {
    feedbackSummary?: string;
    axes?: Record<string, string>;
    corrections?: { quote?: string; noteDe?: string }[];
    editorBriefDe?: string;
  },
  fallbackText: string,
  textsorte: string,
  brief: string,
): { text: string; source: "model" | "model_partial" | "local" } {
  const summary = typeof input.feedbackSummary === "string" ? input.feedbackSummary.trim() : "";
  const axisOrder = [
    ["A_textsorte", "A Textsorte"],
    ["B_register", "B Register"],
    ["C_particles", "C Partikeln"],
    ["D_konjunktiv", "D Konjunktiv"],
    ["E_nominal_verbal", "E Nominal↔Verbal"],
    ["F_grammar", "F Grammatik"],
  ] as const;

  const axes = input.axes ?? {};
  const axisLines = axisOrder
    .map(([key, label]) => {
      const v = typeof axes[key] === "string" ? axes[key].trim() : "";
      return v ? `${label}: ${v}` : null;
    })
    .filter(Boolean);

  const corrections = Array.isArray(input.corrections) ? input.corrections : [];
  const corrLines = corrections
    .slice(0, 6)
    .map((c) => {
      const q = typeof c.quote === "string" ? c.quote.trim() : "";
      const n = typeof c.noteDe === "string" ? c.noteDe.trim() : "";
      if (!q || !n) return null;
      return `«${q}» — ${n}`;
    })
    .filter(Boolean);

  const briefDe = typeof input.editorBriefDe === "string" ? input.editorBriefDe.trim() : "";

  if (summary && summary !== GENERIC_FALLBACK && summary.length >= 80) {
    const parts = [summary];
    if (axisLines.length) parts.push(`Achsen:\n${axisLines.join("\n")}`);
    if (corrLines.length) parts.push(`Korrekturen:\n${corrLines.join("\n")}`);
    return { text: parts.join("\n\n"), source: "model" };
  }

  if (axisLines.length >= 3 || corrLines.length >= 1 || (briefDe && briefDe.length > 40)) {
    const parts = [
      summary && summary !== GENERIC_FALLBACK
        ? summary
        : briefDe || "Desk-Nachbearbeitung aus Modell-Teilfeldern:",
    ];
    if (axisLines.length) parts.push(`Achsen:\n${axisLines.join("\n")}`);
    if (corrLines.length) parts.push(`Korrekturen:\n${corrLines.join("\n")}`);
    const joined = parts.join("\n\n");
    if (joined.length >= 80) return { text: joined, source: "model_partial" };
  }

  return { text: localPublishCoach(fallbackText, textsorte, brief), source: "local" };
}

function hardReviseReason(
  text: string,
  secondary: string,
  flags: string[],
  day: number,
  textsorte: string,
): { reasonDe: string; editorId: "mira" | "jonas" | "tom"; openingDe: string } | null {
  const combined = `${text}\n${secondary}`;
  if (
    (textsorte.includes("investigativ") || day >= 6) &&
    /leyla\s+haas/i.test(combined) &&
    !hasFlag(flags, "leyla_protect_ok") &&
    !hasFlag(flags, "mira_greenlight")
  ) {
    return {
      editorId: "mira",
      reasonDe:
        "Quelle Leyla Haas namentlich im Investigativstück — Schutz nicht freigegeben. Ethik/Publish-Stop von der Chefin.",
      openingDe:
        "Na super. Du verbrennst mir eine Quelle im Fließtext. Leyla Haas — schwarz auf weiß. Das geht so nicht in Druck. Überarbeiten. Jetzt.",
    };
  }
  if (/rheinaue/i.test(combined) && !hasFlag(flags, "confirm_rheinaue") && day <= 5) {
    return {
      editorId: "mira",
      reasonDe: "Käufer-Behauptung ohne verdienten Beleg (confirm_rheinaue fehlt).",
      openingDe:
        "Du behauptest einen Käufer, den du nicht belegt hast. Das ist kein Journalismus, das ist Wunschdenken. Nochmal — nur freigegebene Fakten.",
    };
  }
  if (text.length < 80) {
    const opening =
      textsorte === "agony"
        ? "Zu dünn für den Kummerkasten — anerkennen, einordnen, zwei Optionen, Grenzsatz."
        : textsorte === "bookrec"
          ? "Das ist kein Bücher-Tipp — Empfehlung und Begründung ausformulieren."
          : textsorte.includes("investigativ")
            ? "Zu dünn für Investigativ. Belege, Stimmen, Schluss — und keine Quelle verbrennen."
            : "Das ist zu dünn für die Spalte. Schreib ordentlich aus: Streitfrage, Stimmen, Schluss.";
    return {
      editorId: textsorte.includes("investigativ") ? "mira" : "jonas",
      reasonDe: "Zu kurz für die Textsorte.",
      openingDe: opening,
    };
  }
  return null;
}

export async function POST(req: NextRequest) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }

  const text = typeof body.text === "string" ? body.text.trim() : "";
  const secondary = typeof body.secondaryText === "string" ? body.secondaryText.trim() : "";
  const flags = Array.isArray(body.flags) ? body.flags : [];
  const day = body.day ?? 1;
  const textsorte = body.textsorte ?? "debate";
  const pass = typeof body.pass === "number" && body.pass > 0 ? Math.floor(body.pass) : 1;
  const forcePublish = pass >= MAX_FORCE_PUBLISH_PASS;
  const promptDe = body.promptDe ?? "";

  const hard = hardReviseReason(text, secondary, flags, day, textsorte);

  // Soft gate: diegetic revise via editor — never a "rejected" system banner.
  if (hard && !forcePublish) {
    const tutor = localPublishCoach(text || "(leer)", textsorte, promptDe);
    return NextResponse.json({
      scoreBand: "revise",
      feedbackSummary: `Redaktionsschleife (Pass ${pass}): ${hard.reasonDe}\n\n${tutor}`,
      editorId: hard.editorId,
      editorBriefDe: hard.reasonDe,
      editorOpeningDe: hard.openingDe,
      pass,
      forcePublish: false,
    });
  }

  const client = anthropicClient();
  if ("error" in client) {
    console.warn("[deutsch/writing] offline client — day", day, textsorte, client.error);
    return NextResponse.json({
      scoreBand: "publish",
      feedbackSummary: localPublishCoach(`${text}\n${secondary}`, textsorte, promptDe),
      editorId: "mira",
      editorBriefDe: "",
      editorOpeningDe: "",
      pass,
      forcePublish,
      fallbackReason: "no_client",
    });
  }

  try {
    const result = await createMessage(client, {
      max_tokens: 2200,
      system: `You are the C2 desk writing coach for Die Querschrift (B2→C2).
Always call score_writing.
feedbackSummary MUST be long German tutor prose with «quoted» player lines — never a one-liner.
Axes weights: A 30% B 20% C 15% D 15% E 10% F 10%.
Bands: publish OR revise (editor talk: Mira ethics/sources, Jonas craft, Tom layout).
If pass>=${MAX_FORCE_PUBLISH_PASS}, prefer publish with remarks.
Current pass: ${pass}. forcePublish: ${forcePublish}.
Never invent mystery facts.
editorOpeningDe / editorBriefDe / feedbackSummary German: ${DEUTSCH_SPEECH_RULE}`,
      tools: [TOOL],
      tool_choice: { type: "tool", name: "score_writing" },
      messages: [
        {
          role: "user",
          content: `Day ${day}. Textsorte ${textsorte}. Pass ${pass}.
Brief: ${promptDe}
Flags: ${flags.slice(0, 40).join(", ")}

Text:
${text}

Secondary:
${secondary || "(none)"}

Call score_writing. feedbackSummary must quote the player.`,
        },
      ],
    });
    if ("error" in result) {
      console.warn("[deutsch/writing] createMessage error", {
        day,
        textsorte,
        pass,
        error: result.error,
      });
      return NextResponse.json({
        scoreBand: forcePublish || !hard ? "publish" : "revise",
        feedbackSummary: localPublishCoach(`${text}\n${secondary}`, textsorte, promptDe),
        editorId: hard?.editorId ?? "jonas",
        editorBriefDe: hard?.reasonDe ?? "Craft nachschärfen.",
        editorOpeningDe:
          hard?.openingDe ??
          "Kurz: das muss nochmal. Textsorte und K.I — dann reden wir über Publish.",
        pass,
        forcePublish,
        fallbackReason: "create_error",
      });
    }

    const use = toolUses(result).find((u) => u.name === "score_writing");
    if (!use) {
      const prose = textOf(result).trim();
      console.warn("[deutsch/writing] missing tool_use", {
        day,
        textsorte,
        pass,
        stop: result.stop_reason,
        proseLen: prose.length,
      });
      const feedback =
        prose.length > 80
          ? prose.slice(0, 4000)
          : localPublishCoach(`${text}\n${secondary}`, textsorte, promptDe);
      return NextResponse.json({
        scoreBand: forcePublish ? "publish" : "revise",
        feedbackSummary: feedback,
        editorId: "jonas",
        editorBriefDe: "Coach-Parse fehlgeschlagen — Craft-Check.",
        editorOpeningDe: "Ich schau mir das nochmal mit dir an. Schreib denselben Winkel schärfer.",
        pass,
        forcePublish,
        fallbackReason: prose.length > 80 ? "text_without_tool" : "missing_tool",
      });
    }

    const input = (use.input ?? {}) as {
      scoreBand?: string;
      feedbackSummary?: string;
      axes?: Record<string, string>;
      corrections?: { quote?: string; noteDe?: string }[];
      editorId?: string;
      editorBriefDe?: string;
      editorOpeningDe?: string;
    };

    let band: "publish" | "revise" =
      input.scoreBand === "revise" || input.scoreBand === "publish" ? input.scoreBand : "publish";
    if (forcePublish) band = "publish";
    if (hard && !forcePublish) band = "revise";

    const { text: formatted, source } = formatCoach(
      input,
      `${text}\n${secondary}`,
      textsorte,
      promptDe,
    );
    if (source !== "model") {
      console.warn("[deutsch/writing] coach source", { day, textsorte, pass, source, band });
    }

    // Never return the bare GENERIC_FALLBACK on a publish path.
    const safeFeedback =
      formatted.trim() === GENERIC_FALLBACK
        ? localPublishCoach(`${text}\n${secondary}`, textsorte, promptDe)
        : formatted;

    const editorId =
      input.editorId === "mira" || input.editorId === "jonas" || input.editorId === "tom"
        ? input.editorId
        : hard?.editorId ?? "mira";

    return NextResponse.json({
      scoreBand: band,
      feedbackSummary:
        forcePublish && hard
          ? `${safeFeedback}\n\n(Dritter Pass — Mira lässt mit Vorbehalt drucken.)`
          : safeFeedback,
      editorId,
      editorBriefDe:
        typeof input.editorBriefDe === "string" && input.editorBriefDe.trim()
          ? input.editorBriefDe.trim()
          : hard?.reasonDe ?? "",
      editorOpeningDe:
        typeof input.editorOpeningDe === "string" && input.editorOpeningDe.trim()
          ? input.editorOpeningDe.trim()
          : hard?.openingDe ??
            "Komm kurz rüber. Das Stück ist noch nicht druckreif — ich sag dir warum.",
      pass,
      forcePublish,
      coachSource: source,
    });
  } catch (err) {
    console.warn("[deutsch/writing] exception", {
      day,
      textsorte,
      pass,
      error: err instanceof Error ? err.message : String(err),
    });
    return NextResponse.json({
      scoreBand: forcePublish ? "publish" : "revise",
      feedbackSummary: localPublishCoach(`${text}\n${secondary}`, textsorte, promptDe),
      editorId: hard?.editorId ?? "mira",
      editorBriefDe: hard?.reasonDe ?? "Nacharbeit.",
      editorOpeningDe:
        hard?.openingDe ?? "Wir sprechen kurz über den Entwurf — dann schreibst du nach.",
      pass,
      forcePublish,
      fallbackReason: "exception",
    });
  }
}
