import { NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { anthropicClient, createMessage, toolUses, textOf } from "@/lib/anthropic";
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
          "Full German tutor prose (6–12 sentences) with axes A–F notes and «quoted» player snippets + rewrites.",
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
        required: [
          "A_textsorte",
          "B_register",
          "C_particles",
          "D_konjunktiv",
          "E_nominal_verbal",
          "F_grammar",
        ],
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
        description: "Who walks over if revise: mira (ethics/sources/publish), jonas (craft), tom (layout/length).",
      },
      editorBriefDe: {
        type: "string",
        description:
          "Private brief for the editor NPC: concrete problems to raise in German VN talk. Not shown as a reject banner.",
      },
      editorOpeningDe: {
        type: "string",
        description: "First spoken German line when the editor appears (in character).",
      },
    },
    required: ["scoreBand", "feedbackSummary", "axes", "corrections", "editorId", "editorBriefDe", "editorOpeningDe"],
  },
};

function formatCoach(input: {
  feedbackSummary?: string;
  axes?: Record<string, string>;
  corrections?: { quote?: string; noteDe?: string }[];
}): string | null {
  const summary = typeof input.feedbackSummary === "string" ? input.feedbackSummary.trim() : "";
  if (!summary) return null;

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

  const parts = [summary];
  if (axisLines.length) parts.push(`Achsen:\n${axisLines.join("\n")}`);
  if (corrLines.length) parts.push(`Korrekturen:\n${corrLines.join("\n")}`);
  return parts.join("\n\n");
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
    return {
      editorId: "jonas",
      reasonDe: "Zu kurz für die Textsorte.",
      openingDe:
        "Passt scho ned — das ist zu dünn für die Spalte. Schreib ordentlich aus, gell. Streitfrage, Stimmen, Schluss.",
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

  const hard = hardReviseReason(text, secondary, flags, day, textsorte);

  // Soft gate: diegetic revise via editor — never a "rejected" system banner.
  // On 3rd+ pass we still coach but force publish with remarks (avoid infinite loop).
  if (hard && !forcePublish) {
    const tutor = `Redaktionsschleife (Pass ${pass}): ${hard.reasonDe}

Achsen:
A Textsorte: Prüfen, ob die Spalte trägt.
B Register: Desk vs Öffentlichkeit.
D Konjunktiv: K.I bei Referaten.
F Grammatik: nur wo Sinn bricht.

Korrekturen:
«(gesamter Entwurf)» — ${hard.reasonDe}`;
    return NextResponse.json({
      scoreBand: "revise",
      feedbackSummary: tutor,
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
    if (forcePublish || !hard) {
      return NextResponse.json({
        scoreBand: "publish",
        feedbackSummary:
          "Offline-Coach: Stück geht raus mit Vorbehalt. Prüfe Textsorte (A), Register (B), Partikeln (C), K.I (D).",
        editorId: "mira",
        editorBriefDe: "",
        editorOpeningDe: "",
        pass,
        forcePublish,
        fallbackReason: "no_client",
      });
    }
  }

  try {
    if ("error" in client) throw new Error(String(client.error));

    const result = await createMessage(client, {
      max_tokens: 1600,
      system: `You are the C2 desk writing coach for Die Querschrift (B2→C2).
Always call score_writing.
Axes: A Textsorte 30%, B Register 20%, C Particles 15%, D Konjunktiv 15%, E Nominal↔Verbal 10%, F Grammar 10%.
Bands: publish (desk accepts) OR revise (an editor must talk in person — Mira ethics/sources, Jonas craft, Tom layout/length).
Never invent mystery facts. Prefer German metalanguage.
If pass>=${MAX_FORCE_PUBLISH_PASS}, prefer publish with remarks (deadline).
Current pass: ${pass}. forcePublish hint: ${forcePublish}.`,
      tools: [TOOL],
      tool_choice: { type: "tool", name: "score_writing" },
      messages: [
        {
          role: "user",
          content: `Day ${day}. Textsorte ${textsorte}. Pass ${pass}.
Brief: ${body.promptDe ?? ""}
Flags: ${flags.slice(0, 40).join(", ")}

Text:
${text}

Secondary:
${secondary || "(none)"}

Call score_writing with axes A–F, quoted corrections, and editor fields.`,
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
        feedbackSummary:
          "Coach unreachable — provisional desk note. Partikeln/K.I prüfen. (logged)",
        editorId: hard?.editorId ?? "jonas",
        editorBriefDe: hard?.reasonDe ?? "Craft nachschärfen.",
        editorOpeningDe:
          hard?.openingDe ??
          "Kurz: das muss nochmal. Textsorte und K.I, gell — dann reden wir über Publish.",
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
      return NextResponse.json({
        scoreBand: forcePublish ? "publish" : "revise",
        feedbackSummary: prose.length > 80 ? prose.slice(0, 4000) : GENERIC_FALLBACK,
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

    const formatted = formatCoach(input) ?? GENERIC_FALLBACK;
    if (!input.feedbackSummary) {
      console.warn("[deutsch/writing] empty feedbackSummary after tool", { day, textsorte, pass });
    }

    const editorId =
      input.editorId === "mira" || input.editorId === "jonas" || input.editorId === "tom"
        ? input.editorId
        : hard?.editorId ?? "mira";

    return NextResponse.json({
      scoreBand: band,
      feedbackSummary:
        forcePublish && hard
          ? `${formatted}\n\n(Dritter Pass — Mira lässt mit Vorbehalt drucken.)`
          : formatted,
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
      feedbackSummary:
        "Coach unreachable — provisional note. Revise particles/K.I if needed. (logged)",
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
