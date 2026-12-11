import { NextRequest, NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { anthropicClient, createMessage, toolUses } from "@/lib/anthropic";

export const maxDuration = 60;

interface Body {
  lines?: { role?: string; text?: string }[];
  personId?: string;
  day?: number;
  flags?: string[];
}

const TOOL: Anthropic.Tool = {
  name: "debrief",
  description: "C2 transcript commentary + story unlocks for Die Querschrift.",
  input_schema: {
    type: "object",
    properties: {
      analysis: {
        type: "string",
        description:
          "German metalanguage preferred: Register, Abtönung, Indirektheit, Textsorte. 3–5 sentences. Grammar ≤10% unless meaning broke.",
      },
      tip: { type: "string", description: "One concrete next-time tip (German or short EN)." },
      storyUnlocks: {
        type: "array",
        items: { type: "string" },
        description: "Player-facing unlock notes (pins, visitor book, suspect crumbs) — never dump the mystery solution.",
      },
      axes: {
        type: "object",
        properties: {
          register: { type: "string" },
          particles: { type: "string" },
          mediation: { type: "string" },
        },
      },
    },
    required: ["analysis", "tip", "storyUnlocks"],
  },
};

export async function POST(req: NextRequest) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }

  const lines = Array.isArray(body.lines) ? body.lines.slice(0, 40) : [];
  const personId = body.personId ?? "?";
  const day = body.day ?? 1;

  const fallback = {
    analysis:
      "Gespräch beendet. Achte auf Sie/du, Partikeln (doch, halt, wohl) und ob du Belege vorgelegt oder präzise gefragt hast — nicht nach der Lösung gebettelt.",
    tip: "Nächstes Mal: Evidence-Tray nutzen und gezielt vorlegen.",
    storyUnlocks: [] as string[],
  };

  const client = anthropicClient();
  if ("error" in client) {
    return NextResponse.json(fallback);
  }

  try {
    const result = await createMessage(client, {
      max_tokens: 900,
      system: `You review advanced German (B2→C2) newsroom conversations for Die Querschrift.
Axes: register/Textsorte, particles/Abtönung, Konjunktiv/mediation, Nominal↔Verbal, grammar only if meaning broke.
Never reveal the mystery buyer or kinship. Never invent unlocks the player did not earn.
Prefer German metalanguage in analysis.`,
      tools: [TOOL],
      messages: [
        {
          role: "user",
          content: `Day ${day}. NPC ${personId}. Flags: ${(body.flags ?? []).slice(0, 30).join(", ")}\nTranscript:\n${lines
            .map((l, i) => `${i}. ${l.role}: ${l.text}`)
            .join("\n")}\nCall debrief.`,
        },
      ],
    });
    if ("error" in result) {
      return NextResponse.json(fallback);
    }

    const use = toolUses(result).find((u) => u.name === "debrief");
    const input = (use?.input ?? {}) as {
      analysis?: string;
      tip?: string;
      storyUnlocks?: string[];
    };
    const clean = (raw: string) =>
      raw
        .replace(/<\/?[a-zA-Z][^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    return NextResponse.json({
      analysis: clean(typeof input.analysis === "string" ? input.analysis : fallback.analysis),
      tip: clean(typeof input.tip === "string" ? input.tip : fallback.tip),
      storyUnlocks: Array.isArray(input.storyUnlocks)
        ? input.storyUnlocks.slice(0, 8).map((s) => clean(String(s)))
        : [],
    });
  } catch {
    return NextResponse.json(fallback);
  }
}
