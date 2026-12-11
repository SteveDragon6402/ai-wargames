import { NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { anthropicClient, createMessage, toolUses } from "@/lib/anthropic";
import { hasFlag } from "@/app/deutsch/lib/mystery";

export const maxDuration = 60;

interface Body {
  day?: number;
  textsorte?: string;
  text?: string;
  secondaryText?: string;
  flags?: string[];
  promptDe?: string;
}

const TOOL: Anthropic.Tool = {
  name: "score_writing",
  description: "Score Querschrift desk writing vs Textsorte brief.",
  input_schema: {
    type: "object",
    properties: {
      scoreBand: {
        type: "string",
        enum: ["publish", "revise", "hold"],
      },
      feedbackSummary: {
        type: "string",
        description: "German coach notes: Textsorte, Register, K.I/II, particles. No English-first lecture.",
      },
    },
    required: ["scoreBand", "feedbackSummary"],
  },
};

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

  // Hard hold: inventing Rheinaue/kinship without flags, or burning Leyla by name in investigativ
  const combined = `${text}\n${secondary}`;
  if (
    (textsorte.includes("investigativ") || day >= 6) &&
    /leyla\s+haas/i.test(combined) &&
    !hasFlag(flags, "leyla_protect_ok")
  ) {
    // naming Leyla in print is hold unless protect flag (we don't auto-set — Mira greenlight path)
    if (!hasFlag(flags, "mira_greenlight") && day >= 6) {
      return NextResponse.json({
        scoreBand: "hold",
        feedbackSummary:
          "Hold: Quelle nicht verbrennen — Leyla nicht namentlich im Investigativstück, solange Schutz nicht freigegeben.",
      });
    }
  }
  if (/rheinaue/i.test(combined) && !hasFlag(flags, "confirm_rheinaue") && day <= 5) {
    return NextResponse.json({
      scoreBand: "hold",
      feedbackSummary: "Hold: Du behauptest den Käufer, ohne ihn verdient zu haben. Nur freigegebene Belege.",
    });
  }

  if (text.length < 80) {
    return NextResponse.json({
      scoreBand: "revise",
      feedbackSummary: "Zu kurz für die Textsorte — bitte erweitern.",
    });
  }

  const client = anthropicClient();
  if ("error" in client) {
    return NextResponse.json({
      scoreBand: "publish",
      feedbackSummary: "Offline-Coach: Länge okay. Prüfe Textsorte, K.I bei Referaten, mindestens eine Partikel.",
    });
  }

  try {
    const result = await createMessage(client, {
      max_tokens: 700,
      system: `Score German desk writing for Die Querschrift (B2→C2).
Axes: A Textsorte 30%, B Register 20%, C Particles 15%, D Konjunktiv 15%, E Nominal↔Verbal 10%, F Grammar 10%.
Bands: publish / revise / hold.
Never invent mystery facts. Prefer German metalanguage.`,
      tools: [TOOL],
      messages: [
        {
          role: "user",
          content: `Day ${day}. Textsorte ${textsorte}.\nBrief: ${body.promptDe ?? ""}\nFlags: ${flags.slice(0, 40).join(", ")}\n\nText:\n${text}\n\nSecondary:\n${secondary || "(none)"}\nCall score_writing.`,
        },
      ],
    });
    if ("error" in result) {
      return NextResponse.json({
        scoreBand: "publish",
        feedbackSummary: "Coach unreachable — provisional publish. Revise particles/K.I if needed.",
      });
    }
    const use = toolUses(result).find((u) => u.name === "score_writing");
    const input = (use?.input ?? {}) as { scoreBand?: string; feedbackSummary?: string };
    const band =
      input.scoreBand === "hold" || input.scoreBand === "revise" || input.scoreBand === "publish"
        ? input.scoreBand
        : "publish";
    return NextResponse.json({
      scoreBand: band,
      feedbackSummary:
        typeof input.feedbackSummary === "string"
          ? input.feedbackSummary
          : "Coach: Textsorte prüfen; Partikeln und K.I im Blick behalten.",
    });
  } catch {
    return NextResponse.json({
      scoreBand: "publish",
      feedbackSummary: "Coach unreachable — provisional publish. Revise particles/K.I if needed.",
    });
  }
}
